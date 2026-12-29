/**
 * Inscrições nas sessões de debate do Clube de Leitura do #MUSEUdeMEMES.
 * Projeto próprio em script.google.com (não mexe nos outros programas da planilha).
 * Passo a passo: docs/clube-inscricoes.md
 */
var PLANILHA_ID = '1YBVyShWdkpYJ_YCHlJXgkY-jjDtHydx3W5z_Am4k87Q'; // coLAB Mailing
var LIVES_URL = 'https://colab.meme/museudememes/clube/lives.json';
var ABA_MAILING = 'Página1';           // colunas: Nome, Instituição, Email, Data
var ABA_CLUBE = 'Clube de Leitura';
var CABECALHO = ['Email', 'Leitura', 'Título', 'Início da live', 'Inscrito em', 'Confirmação', 'Lembrete 24h', 'Lembrete 1h'];
var NOME_REMETENTE = '#MUSEUdeMEMES';
var MAX_POR_HORA = 60;                 // freio contra robôs

/** Rode UMA vez: cria a aba, o relógio dos lembretes e pede as autorizações. */
function instalar() {
  abaClube_();
  ScriptApp.getProjectTriggers().forEach(function (t) { ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('processarPendentes').timeBased().everyMinutes(15).create();
  lerLives_();
  Logger.log('Pronto. E-mails ainda disponíveis hoje: ' + MailApp.getRemainingDailyQuota());
}

/** Recebe o formulário do site. */
function doPost(e) {
  var p = (e && e.parameter) || {};
  if (p.site) return resposta_(true, 'Inscrição recebida.');            // campo-armadilha
  var email = String(p.email || '').trim().toLowerCase();
  if (email.length > 120 || !/^[a-z0-9][a-z0-9._%+-]*@[a-z0-9.-]+\.[a-z]{2,}$/.test(email)) {
    return resposta_(false, 'Confira o e-mail digitado.');
  }
  var slug = String(p.leitura || '');
  var live = lerLives_()[slug];
  if (!live || encerrada_(live)) return resposta_(false, 'As inscrições para esta sessão estão encerradas.');

  var trava = LockService.getScriptLock();
  trava.waitLock(20000);
  try {
    var cache = CacheService.getScriptCache();
    var total = Number(cache.get('total') || 0);
    if (total >= MAX_POR_HORA) return resposta_(false, 'Muitas inscrições agora. Tente de novo daqui a pouco.');

    var aba = abaClube_();
    var linhas = aba.getDataRange().getValues();
    var ja = linhas.some(function (l) { return l[0] === email && l[1] === slug; });
    if (!ja) {
      cache.put('total', String(total + 1), 3600);
      incluirNoMailing_(email);
      aba.appendRow([email, slug, live.titulo, live.inicio, new Date(), '', '', '']);
      if (MailApp.getRemainingDailyQuota() > 0) {
        enviar_(email, live, 'confirmacao');
        aba.getRange(aba.getLastRow(), 6).setValue(new Date());
      }
    }
    // A mesma resposta para e-mail novo ou repetido: não revela quem já se inscreveu.
    return resposta_(true, 'Pronto! Sua participação está confirmada. Enviamos os detalhes por e-mail (confira também o spam).');
  } finally {
    trava.releaseLock();
  }
}

/** Roda a cada 15 minutos: confirmações que ficaram na fila e lembretes. */
function processarPendentes() {
  var trava = LockService.getScriptLock();
  if (!trava.tryLock(20000)) return;
  try {
    var lives = lerLives_();
    var aba = abaClube_();
    var linhas = aba.getDataRange().getValues();
    var agora = Date.now();
    for (var i = 1; i < linhas.length; i++) {
      var l = linhas[i], live = lives[l[1]], n = i + 1;
      if (!live || encerrada_(live)) continue;
      var inicio = Date.parse(live.inicio);
      if (l[3] !== live.inicio) {                                        // live remarcada
        aba.getRange(n, 4).setValue(live.inicio);
        aba.getRange(n, 7, 1, 2).setValues([['', '']]);
        l[6] = l[7] = '';
      }
      var falta = (inicio - agora) / 3600000;
      var inscrito = new Date(l[4]).getTime();
      var tipo = null, coluna = null;
      if (!l[5]) { tipo = 'confirmacao'; coluna = 6; }
      else if (falta > 0 && falta <= 1 && !l[7] && inscrito < inicio - 3600000) { tipo = 'lembrete1'; coluna = 8; }
      else if (falta > 1 && falta <= 24 && !l[6] && inscrito < inicio - 86400000) { tipo = 'lembrete24'; coluna = 7; }
      if (!tipo) continue;
      if (MailApp.getRemainingDailyQuota() < 1) break;
      enviar_(l[0], live, tipo);
      aba.getRange(n, coluna).setValue(new Date());
      SpreadsheetApp.flush();
    }
  } finally {
    trava.releaseLock();
  }
}

/** Link "sair da lista": mostra um botão (assim antivírus que abrem links não cancelam ninguém). */
function doGet(e) {
  var p = (e && e.parameter) || {};
  if (!p.e || p.t !== assinatura_(p.e)) return HtmlService.createHtmlOutput('Link inválido.');
  var args = JSON.stringify([p.e, p.t]).replace(/</g, '\\u003c').slice(1, -1);
  return HtmlService.createHtmlOutput(
    '<p style="font-family:sans-serif">Deseja sair da lista de e-mails do #MUSEUdeMEMES e do coLAB?</p>' +
    '<button onclick=\'this.disabled=true;google.script.run.withSuccessHandler(function(){document.body.textContent="Pronto, seu e-mail foi removido."}).sair(' +
    args.replace(/'/g, '\\u0027') + ')\'>Sim, quero sair</button>');
}

function sair(email, token) {
  if (token !== assinatura_(email)) return;
  var trava = LockService.getScriptLock();
  trava.waitLock(20000);
  try {
    [[abaClube_(), 0], [planilha_().getSheetByName(ABA_MAILING), 2]].forEach(function (par) {
      var v = par[0].getDataRange().getValues();
      for (var i = v.length - 1; i >= 1; i--) {
        if (String(v[i][par[1]]).trim().toLowerCase() === email) par[0].deleteRow(i + 1);
      }
    });
  } finally {
    trava.releaseLock();
  }
}

/* ---------- apoio ---------- */

function resposta_(ok, mensagem) {
  return ContentService.createTextOutput(JSON.stringify({ ok: ok, mensagem: mensagem }))
    .setMimeType(ContentService.MimeType.JSON);
}

function lerLives_() {
  var r = UrlFetchApp.fetch(LIVES_URL + '?t=' + Math.floor(Date.now() / 60000));
  return JSON.parse(r.getContentText());
}

function encerrada_(live) {
  return !(Date.now() <= Date.parse(live.inicio) + 7200000);
}

function planilha_() {
  return SpreadsheetApp.openById(PLANILHA_ID);
}

function abaClube_() {
  var planilha = planilha_();
  var aba = planilha.getSheetByName(ABA_CLUBE);
  if (!aba) {
    aba = planilha.insertSheet(ABA_CLUBE, planilha.getSheets().length);
    aba.appendRow(CABECALHO);
    aba.getRange('D:D').setNumberFormat('@');
  }
  return aba;
}

function incluirNoMailing_(email) {
  var aba = planilha_().getSheetByName(ABA_MAILING);
  var existe = aba.getDataRange().getValues().some(function (l) {
    return String(l[2]).trim().toLowerCase() === email;
  });
  if (!existe) aba.appendRow(['', '', email, new Date()]);
}

function assinatura_(email) {
  var props = PropertiesService.getScriptProperties();
  var segredo = props.getProperty('SEGREDO');
  if (!segredo) { segredo = Utilities.getUuid(); props.setProperty('SEGREDO', segredo); }
  return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(email, segredo));
}

function escapar_(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

function utc_(ms) {
  return Utilities.formatDate(new Date(ms), 'UTC', "yyyyMMdd'T'HHmmss'Z'");
}

function enviar_(email, live, tipo) {
  var inicio = Date.parse(live.inicio);
  var quando = Utilities.formatDate(new Date(inicio), 'America/Sao_Paulo', "dd/MM/yyyy 'às' HH:mm") + ' (horário de Brasília)';
  var onde = live.plataforma === 'instagram' ? 'Instagram' : 'Google Meet';
  var nome = 'Clube de Leitura: ' + live.titulo;
  var assunto = {
    confirmacao: 'Inscrição confirmada — ',
    lembrete24: 'É amanhã — ',
    lembrete1: 'Começa em breve — '
  }[tipo] + nome;
  var agenda = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(nome) +
    '&dates=' + utc_(inicio) + '/' + utc_(inicio + 3600000) +
    '&details=' + encodeURIComponent('Acesse: ' + live.url) + '&location=' + encodeURIComponent(live.url);
  var sairUrl = ScriptApp.getService().getUrl() + '?e=' + encodeURIComponent(email) + '&t=' + assinatura_(email);
  var texto = 'Olá!\n\n' + nome + '\n' + quando + ', no ' + onde + '.\n\nAcessar: ' + live.url +
    '\nAdicionar à agenda: ' + agenda + '\nSobre a leitura: ' + live.pagina +
    '\n\nAté lá!\nEquipe #MUSEUdeMEMES\n\nSair da lista: ' + sairUrl;
  var html = '<div style="font-family:Arial,sans-serif;max-width:520px;color:#2a2740">' +
    '<h2 style="color:#433f62">' + escapar_(nome) + '</h2>' +
    '<p>' + quando + ', no ' + onde + '.</p>' +
    '<p><a href="' + escapar_(live.url) + '" style="background:#433f62;color:#fff;padding:12px 20px;border-radius:30px;text-decoration:none">Acessar a sessão</a></p>' +
    '<p><a href="' + escapar_(agenda) + '">Adicionar ao Google Agenda</a> · <a href="' + escapar_(live.pagina) + '">Sobre a leitura</a></p>' +
    '<p>Até lá!<br>Equipe #MUSEUdeMEMES</p>' +
    '<p style="font-size:12px;color:#888"><a href="' + escapar_(sairUrl) + '">Sair da lista de e-mails</a></p></div>';
  MailApp.sendEmail({ to: email, subject: assunto, body: texto, htmlBody: html, name: NOME_REMETENTE });
}
