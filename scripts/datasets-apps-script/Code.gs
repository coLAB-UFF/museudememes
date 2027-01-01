/**
 * Solicitações de datasets da Reserva Técnica do #MUSEUdeMEMES.
 * Projeto próprio em script.google.com, criado com a conta do museu.
 * Passo a passo: docs/datasets-solicitacoes.md
 */
var PLANILHA_ID = '10ypGHrM6i-VV5MSihsportd94JRy4Ba0HyWJfPR9v4Q';
var AVISAR = 'museudememes@midia.uff.br';
var CABECALHO = ['ID', 'IP Usuário', 'Dataset', 'Data', 'Nome', 'Instituição', 'Cidade', 'País', 'Telefone', 'Email', 'Ética', 'Detalhes', 'Autorizado(a)'];
var COL_AUTORIZADO = 13;
var MAX_POR_HORA = 30; // freio contra robôs

/** Rode UMA vez: completa as colunas, cria as caixas de marcação e liga os avisos. */
function instalar() {
  var aba = aba_();
  aba.getRange(1, 12, 1, 2).setValues([['Detalhes', 'Autorizado(a)']]);
  var ultima = aba.getLastRow();
  if (ultima > 1) aba.getRange(2, COL_AUTORIZADO, ultima - 1, 1).insertCheckboxes();

  ScriptApp.getProjectTriggers().forEach(function (t) { ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('avisarEdicao').forSpreadsheet(PLANILHA_ID).onEdit().create();
  ScriptApp.newTrigger('avisarEstrutura').forSpreadsheet(PLANILHA_ID).onChange().create();
  avisar_('Avisos ligados', 'A partir de agora, novas solicitações e alterações na planilha chegam neste e-mail.');
}

/** Recebe o formulário do site. */
function doPost(e) {
  var p = (e && e.parameter) || {};
  if (p.site) return json_({ ok: true }); // campo-armadilha

  var d = {};
  ['dataset_title', 'ip', 'nome', 'instituicao', 'cidade', 'pais', 'telefone', 'email', 'detalhes'].forEach(function (k) {
    d[k] = String(p[k] || '').trim().slice(0, k === 'detalhes' ? 3000 : 200);
  });
  var faltando = ['dataset_title', 'nome', 'instituicao', 'cidade', 'pais', 'telefone', 'email', 'detalhes'].some(function (k) { return !d[k]; });
  if (faltando || p.etica !== '1' || !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(d.email)) {
    return json_({ ok: false, mensagem: 'Confira os campos do formulário.' });
  }
  if (!captchaValido_(p.captcha)) {
    return json_({ ok: false, mensagem: 'Não foi possível validar o reCAPTCHA. Marque-o novamente.' });
  }

  var trava = LockService.getScriptLock();
  trava.waitLock(20000);
  var linha, id;
  try {
    var cache = CacheService.getScriptCache();
    var total = Number(cache.get('total') || 0);
    if (total >= MAX_POR_HORA) return json_({ ok: false, mensagem: 'Muitas solicitações agora. Tente de novo daqui a pouco.' });
    cache.put('total', String(total + 1), 3600);

    var aba = aba_();
    var ids = aba.getRange('A:A').getValues().map(function (l) { return Number(l[0]) || 0; });
    id = Math.max.apply(null, ids.concat(0)) + 1;
    aba.appendRow([id, texto_(d.ip), texto_(d.dataset_title), new Date(), texto_(d.nome), texto_(d.instituicao),
      texto_(d.cidade), texto_(d.pais), texto_(d.telefone), texto_(d.email), 'Sim', texto_(d.detalhes)]);
    linha = aba.getLastRow();
    aba.getRange(linha, COL_AUTORIZADO).insertCheckboxes();
  } finally {
    trava.releaseLock();
  }

  // O pedido já está salvo: uma falha no e-mail não pode virar erro para quem preencheu.
  try {
    avisar_('Nova solicitação de dataset nº ' + id + ': ' + d.dataset_title,
      'Dataset: ' + d.dataset_title + '\nNome: ' + d.nome + '\nInstituição: ' + d.instituicao +
      '\nCidade/País: ' + d.cidade + ' / ' + d.pais + '\nTelefone: ' + d.telefone + '\nE-mail: ' + d.email +
      '\n\nDetalhes:\n' + d.detalhes, d.email);
  } catch (err) {
    console.error(err);
  }
  return json_({ ok: true });
}

/** Números para o painel do museu. Não expõe nenhum dado pessoal e não grava nada. */
function doGet() {
  var linhas = aba_().getDataRange().getValues().slice(1).filter(function (l) { return l[0] !== ''; });
  var autorizadas = linhas.filter(function (l) { return l[COL_AUTORIZADO - 1] === true; }).length;
  return json_({ ok: true, total: linhas.length, autorizadas: autorizadas });
}

/** Edições feitas à mão (por exemplo, marcar Autorizado(a)). */
function avisarEdicao(e) {
  var r = e.range;
  if (r.getSheet().getSheetId() !== aba_().getSheetId()) return;
  var nome = r.getSheet().getRange(r.getRow(), 5).getValue();
  var coluna = r.getSheet().getRange(1, r.getColumn()).getValue();
  avisar_('Planilha de datasets alterada (linha ' + r.getRow() + ')',
    'Célula ' + r.getA1Notation() + (coluna ? ' (' + coluna + ')' : '') + (nome ? '\nSolicitação de: ' + nome : '') +
    (r.getNumRows() === 1 && r.getNumColumns() === 1 ? '\nNovo valor: ' + r.getDisplayValue() : ''));
}

/** Linhas ou colunas inseridas ou removidas (edições de célula já passam por avisarEdicao). */
function avisarEstrutura(e) {
  if (e.changeType === 'EDIT' || e.changeType === 'FORMAT') return;
  avisar_('Planilha de datasets alterada', 'Tipo de alteração: ' + e.changeType);
}

/* ---------- apoio ---------- */

function aba_() {
  var aba = SpreadsheetApp.openById(PLANILHA_ID).getSheets()[0];
  if (aba.getLastRow() === 0) aba.appendRow(CABECALHO);
  return aba;
}

/** Impede que o que a pessoa digitou vire fórmula na planilha. */
function texto_(v) {
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

/** Confere o reCAPTCHA quando a chave secreta estiver nas Propriedades do script. */
function captchaValido_(token) {
  var segredo = PropertiesService.getScriptProperties().getProperty('RECAPTCHA_SECRET');
  if (!segredo) return true;
  if (!token) return false;
  var r = UrlFetchApp.fetch('https://www.google.com/recaptcha/api/siteverify', {
    method: 'post', payload: { secret: segredo, response: token }
  });
  return JSON.parse(r.getContentText()).success === true;
}

function avisar_(assunto, corpo, responderPara) {
  var msg = {
    to: AVISAR, name: '#MUSEUdeMEMES', subject: '[#MUSEUdeMEMES] ' + assunto,
    body: corpo + '\n\nPlanilha: https://docs.google.com/spreadsheets/d/' + PLANILHA_ID + '/edit'
  };
  if (responderPara) msg.replyTo = responderPara;
  MailApp.sendEmail(msg);
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
