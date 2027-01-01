# Solicitações de datasets

O formulário da Reserva Técnica grava o pedido na planilha de solicitações e avisa museudememes@midia.uff.br.
A autorização é manual. Feito uma única vez:

## 0. Preparar
- Compartilhe a planilha de solicitações com museudememes@midia.uff.br como **Editor**.
- Entre no navegador com a conta museudememes@midia.uff.br (uma janela anônima evita misturar contas).

## 1. Criar o programa
1. Em <https://script.google.com>, **Novo projeto**. Nome: **Solicitações de datasets**.
2. Apague o conteúdo de `Code.gs` e cole todo o `scripts/datasets-apps-script/Code.gs`.
3. **Salvar**.

## 2. Chave secreta do reCAPTCHA (recomendado)
Em **Configurações do projeto → Propriedades do script**, crie `RECAPTCHA_SECRET` com a chave **secreta**
do reCAPTCHA (no painel do reCAPTCHA). Ela nunca vai para o repositório. Sem ela, o captcha não é conferido.

## 3. Autorizar e ligar os avisos
Escolha a função **instalar**, clique em **Executar** e autorize. Deve chegar o e-mail "Avisos ligados".

## 4. Publicar
**Implantar → Nova implantação → App da Web**. Executar como: **Eu**. Quem pode acessar: **Qualquer pessoa**.
Copie o URL (termina em `/exec`).

## 5. Ligar o site
Cole o URL em `_config.yml`, na linha `datasets_script_url`.

## 6. Arquivar o programa antigo
No programa antigo, use **Implantar → Gerenciar implantações → Arquivar**.

## Se mudar o programa depois
**Implantar → Gerenciar implantações → Editar → Nova versão**, para o URL continuar o mesmo.
