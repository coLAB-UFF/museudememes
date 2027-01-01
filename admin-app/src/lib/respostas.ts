// Modelos da ferramenta Respostas Rápidas. Para mudar um texto, edite aqui.
// Marcadores {assim} viram campos do formulário; linhas em branco separam parágrafos.

export interface Campo {
  id: string
  label: string
  tipo?: 'texto' | 'longo' | 'dataset'
  exemplo?: string
}

export interface Modelo {
  id: string
  label: string
  assunto: string
  corpo: string
}

export interface Categoria {
  id: string
  label: string
  modelos: Modelo[]
}

export const CAMPOS: Record<string, Campo> = {
  nome: { id: 'nome', label: 'Nome de quem vai receber' },
  conteudo: { id: 'conteudo', label: 'Conteúdo solicitado', exemplo: 'o verbete "Nazaré confusa"' },
  evento: { id: 'evento', label: 'Evento ou atividade', exemplo: 'a Semana de Comunicação da sua instituição' },
  dataset: { id: 'dataset', label: 'Dataset', tipo: 'dataset' },
  link: { id: 'link', label: 'Link de download', exemplo: 'https://…' },
  motivo: { id: 'motivo', label: 'Razões', tipo: 'longo' },
  detalhes: { id: 'detalhes', label: 'O que precisamos saber', tipo: 'longo' },
  trabalho: { id: 'trabalho', label: 'Título do texto ou da proposta' },
  material: { id: 'material', label: 'Material ou doação', exemplo: 'o acervo de memes enviado' },
  indicacoes: { id: 'indicacoes', label: 'Indicações', tipo: 'longo' },
}

const ola = 'Olá, {nome}! Tudo bem?\n\n'

export const CATEGORIAS: Categoria[] = [
  {
    id: 'reproducao', label: 'Reprodução de conteúdo', modelos: [
      { id: 'sim', label: 'Autoriza', assunto: 'Autorização de reprodução de conteúdo', corpo: ola + 'Obrigado pelo interesse no acervo do #MUSEUdeMEMES. Você está autorizado(a) a reproduzir {conteudo}.\n\nPedimos apenas que o crédito apareça junto ao material, no formato "Fonte: #MUSEUdeMEMES (colab.meme/museudememes)", com o link sempre que possível. Se sair publicação, conta pra gente: adoramos ver por onde o museu anda.' },
      { id: 'nao', label: 'Não autoriza', assunto: 'Sobre sua solicitação de reprodução', corpo: ola + 'Obrigado por escrever ao #MUSEUdeMEMES. Analisamos o pedido para reproduzir {conteudo} e, desta vez, não vamos poder autorizar.\n\n{motivo}\n\nSe o seu projeto mudar ou surgir outra ideia, é só chamar. Nosso acervo continua aberto para consulta.' },
      { id: 'terceiros', label: 'Não detemos os direitos', assunto: 'Sobre os direitos do conteúdo solicitado', corpo: ola + 'Obrigado pela mensagem! Sobre {conteudo}: o #MUSEUdeMEMES não detém os direitos desse material, então não temos como autorizar a reprodução.\n\nNosso trabalho é documentar e pesquisar a circulação dos memes. Recomendamos procurar quem criou ou detém os direitos da peça. Quando o verbete trouxer a indicação de origem, ela pode ser um bom ponto de partida. Textos produzidos pela nossa equipe podem ser citados com o devido crédito.' },
    ],
  },
  {
    id: 'oficina', label: 'Oficinas', modelos: [
      { id: 'sim', label: 'Podemos ofertar', assunto: 'Oficina do #MUSEUdeMEMES', corpo: ola + 'Que bom receber seu convite! Podemos, sim, ofertar uma oficina do #MUSEUdeMEMES para {evento}.\n\nPara organizar tudo, conta pra gente: datas possíveis, formato (presencial ou on-line), público esperado, duração e a estrutura ou apoio disponíveis.' },
      { id: 'nao', label: 'Não podemos ofertar', assunto: 'Sobre o convite para oficina', corpo: ola + 'Obrigado por lembrar do #MUSEUdeMEMES para {evento}! Desta vez não vamos conseguir ofertar a oficina.\n\n{motivo}\n\nEsperamos que apareça outra oportunidade. Boa sorte com a programação!' },
      { id: 'conversar', label: 'Vamos conversar', assunto: 'Oficina do #MUSEUdeMEMES: vamos conversar?', corpo: ola + 'Gostamos muito da proposta para {evento} e queremos entender melhor como o #MUSEUdeMEMES pode participar.\n\nAntes de confirmar, precisamos saber:\n\n{detalhes}\n\nSe preferir, podemos marcar uma conversa rápida on-line. Quais dias e horários funcionam para você?' },
    ],
  },
  {
    id: 'dataset', label: 'Datasets', modelos: [
      { id: 'sim', label: 'Autorizado (com link)', assunto: 'Acesso autorizado ao dataset {dataset}', corpo: ola + 'Boa notícia: sua solicitação do dataset "{dataset}", da Reserva Técnica do #MUSEUdeMEMES, foi autorizada. O download está neste link:\n\n{link}\n\nLembramos que o uso deve seguir os protocolos éticos de pesquisa que você aceitou no formulário, sem repassar o link ou a base a terceiros e citando o #MUSEUdeMEMES como fonte. Quando a pesquisa render frutos, manda pra gente!' },
      { id: 'nao', label: 'Não autorizado', assunto: 'Sobre sua solicitação do dataset {dataset}', corpo: ola + 'Obrigado pelo interesse na Reserva Técnica do #MUSEUdeMEMES. Analisamos sua solicitação do dataset "{dataset}" e não vamos poder autorizar o acesso neste momento, pelas seguintes razões:\n\n{motivo}\n\nSe a situação mudar, você pode enviar uma nova solicitação pelo site.' },
      { id: 'detalhes', label: 'Precisamos de mais detalhes', assunto: 'Falta um detalhe na sua solicitação do dataset {dataset}', corpo: ola + 'Recebemos sua solicitação do dataset "{dataset}", da Reserva Técnica do #MUSEUdeMEMES. Para seguir com a análise, precisamos saber um pouco mais:\n\n{detalhes}\n\nÉ só responder a este e-mail. Assim que recebermos, voltamos a olhar o pedido com carinho.' },
    ],
  },
  {
    id: 'doacao', label: 'Doações', modelos: [
      { id: 'recebida', label: 'Recebemos e agradecemos', assunto: 'Recebemos sua doação. Obrigado!', corpo: ola + 'Recebemos {material} e queremos agradecer de verdade. É com gestos assim que o #MUSEUdeMEMES segue vivo, pesquisando e guardando a memória da internet brasileira.\n\nConte com a gente e continue por perto!' },
      { id: 'avaliar', label: 'Vamos avaliar', assunto: 'Sua proposta de doação ao #MUSEUdeMEMES', corpo: ola + 'Obrigado por pensar no #MUSEUdeMEMES! Sua proposta sobre {material} vai passar pela avaliação da equipe, considerando a política de acervo do museu.\n\nPara ajudar nessa análise, conta pra gente:\n\n{detalhes}' },
    ],
  },
  {
    id: 'entrevista', label: 'Entrevistas', modelos: [
      { id: 'sim', label: 'Podemos conceder', assunto: 'Pedido de entrevista', corpo: ola + 'Obrigado pelo interesse no #MUSEUdeMEMES! Podemos conceder a entrevista e vamos repassar seu pedido a quem é responsável pelo tema na equipe, que entrará em contato.\n\nPara agilizar, informe o veículo, o assunto, o formato (texto, áudio ou vídeo) e o seu prazo.' },
      { id: 'nao', label: 'Não podemos conceder', assunto: 'Sobre o pedido de entrevista', corpo: ola + 'Obrigado por procurar o #MUSEUdeMEMES. Infelizmente não vamos conseguir conceder a entrevista desta vez.\n\n{motivo}\n\nNossas publicações estão disponíveis no site e podem ajudar na sua apuração. Bom trabalho!' },
    ],
  },
  {
    id: 'convite', label: 'Palestras, mesas e bancas', modelos: [
      { id: 'sim', label: 'Aceitamos', assunto: 'Convite aceito', corpo: ola + 'Aceitamos com alegria o convite para {evento}! Vamos indicar alguém da equipe do #MUSEUdeMEMES.\n\nPode nos enviar data, horário, formato e demais informações práticas?' },
      { id: 'nao', label: 'Não podemos aceitar', assunto: 'Sobre o convite', corpo: ola + 'Agradecemos muito o convite para {evento}. Desta vez, o #MUSEUdeMEMES não vai poder participar.\n\n{motivo}\n\nDesejamos ótimo evento!' },
    ],
  },
  {
    id: 'remocao', label: 'Pedido de remoção de conteúdo', modelos: [
      { id: 'analise', label: 'Em análise', assunto: 'Recebemos seu pedido de remoção', corpo: ola + 'Recebemos seu pedido sobre {conteudo}. O #MUSEUdeMEMES leva esse tipo de solicitação a sério, e a equipe já vai analisá-la.\n\nSe puder, complemente com:\n\n{detalhes}' },
      { id: 'removido', label: 'Conteúdo retirado', assunto: 'Pedido de remoção atendido', corpo: ola + 'Analisamos seu pedido e retiramos {conteudo} do site do #MUSEUdeMEMES. Pode levar algumas horas para a mudança aparecer para todo mundo.\n\nObrigado por avisar.' },
      { id: 'mantido', label: 'Conteúdo mantido', assunto: 'Sobre seu pedido de remoção', corpo: ola + 'Analisamos com atenção o seu pedido sobre {conteudo} e decidimos manter o material no acervo do #MUSEUdeMEMES, pelas seguintes razões:\n\n{motivo}\n\nSeguimos à disposição para conversar sobre o assunto.' },
    ],
  },
  {
    id: 'submissao', label: 'Textos e colaborações', modelos: [
      { id: 'recebido', label: 'Recebemos o texto', assunto: 'Recebemos seu texto', corpo: ola + 'Recebemos "{trabalho}". Obrigado por querer publicar com o #MUSEUdeMEMES! A equipe vai ler e retorna assim que possível.' },
      { id: 'aceito', label: 'Texto aceito', assunto: 'Seu texto foi aceito', corpo: ola + 'Temos boas notícias: "{trabalho}" foi aceito para publicação no #MUSEUdeMEMES!\n\nEm breve combinamos os ajustes e a data de publicação.' },
      { id: 'recusado', label: 'Texto não aceito', assunto: 'Sobre o texto enviado', corpo: ola + 'Obrigado por enviar "{trabalho}" ao #MUSEUdeMEMES. Desta vez não vamos publicá-lo.\n\n{motivo}\n\nEsperamos receber outras propostas suas.' },
      { id: 'equipe', label: 'Quer colaborar com o museu', assunto: 'Colaborar com o #MUSEUdeMEMES', corpo: ola + 'Que bom saber que você quer colaborar com o #MUSEUdeMEMES!\n\nPara entender como isso pode funcionar, conta pra gente:\n\n{detalhes}' },
    ],
  },
  {
    id: 'pesquisa', label: 'Ajuda com pesquisa', modelos: [
      { id: 'indicacoes', label: 'Enviar indicações', assunto: 'Indicações para sua pesquisa', corpo: ola + 'Legal saber da sua pesquisa! Separamos algumas indicações que podem ajudar:\n\n{indicacoes}\n\nVale também passear pelo acervo e pelas produções do #MUSEUdeMEMES no site.' },
      { id: 'nao', label: 'Não conseguimos orientar', assunto: 'Sobre sua pesquisa', corpo: ola + 'Obrigado por escrever! A equipe do #MUSEUdeMEMES não consegue oferecer orientação individual no momento, mas nosso acervo, as leituras e as produções científicas estão abertos no site e podem ser um bom ponto de partida.\n\nBoa pesquisa!' },
    ],
  },
]

export const ASSINATURA = [
  'Um abraço,',
  'Equipe #MUSEUdeMEMES',
  'coLAB · Universidade Federal Fluminense (UFF)',
  'colab.meme/museudememes · museudememes@midia.uff.br',
]
