# Inscrições nas sessões do Clube de Leitura

Feito uma única vez, por quem tem acesso de edição à planilha **coLAB Mailing**.
Os e-mails sairão da conta Google que fizer estes passos. Use a conta institucional (Workspace) do museu,
que envia a até 1.500 destinatários por dia.

Antes de começar:
- entre no navegador com a conta do museu (uma janela anônima evita misturar contas);
- compartilhe a planilha **coLAB Mailing** com essa conta, como **Editor**.

## 1. Criar o programa
Crie um projeto **novo e separado**. Se a planilha já tiver um programa em Extensões → Apps Script, não mexa nele.

1. Abra <https://script.google.com> com a conta do museu e clique em **Novo projeto**.
2. Dê o nome **Clube de Leitura**.
3. Apague o que estiver no arquivo `Code.gs` e cole todo o conteúdo de `scripts/clube-apps-script/Code.gs`.
4. Clique em **Salvar** (ícone de disquete).

## 2. Autorizar
1. No alto, escolha a função **instalar** e clique em **Executar**.
2. O Google pedirá autorização. Escolha a sua conta.
3. Se aparecer "O Google não verificou este app": **Avançado → Acessar (nome do projeto)**. É o seu próprio programa.
4. Clique em **Permitir**.

## 3. Publicar
1. **Implantar → Nova implantação**.
2. Na engrenagem, escolha **App da Web**.
3. **Executar como:** Eu. **Quem pode acessar:** Qualquer pessoa.
   - Se a opção **Qualquer pessoa** não aparecer (só "qualquer pessoa da organização"), pare aqui:
     o administrador do Google Workspace da instituição bloqueia o acesso público e precisa liberá-lo.
4. Clique em **Implantar** e copie o **URL do app da Web** (termina em `/exec`).

## 4. Ligar o site
Cole o URL em `_data/clube.yml`, na linha `script_url`.

## 5. Testar
1. Na Área Interna, abra uma leitura, preencha **Live da sessão de debate** e salve.
2. Aguarde alguns minutos, abra a página da leitura e clique em **Participe da Sessão de Debate**.
3. Inscreva um e-mail seu. Confira o e-mail recebido e as abas da planilha.

## Se mudar o programa depois
Cole o novo código, salve e use **Implantar → Gerenciar implantações → Editar → Nova versão**. Assim o URL continua o mesmo.
