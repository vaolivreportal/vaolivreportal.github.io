# Vão Livre (nome provisório): guia de publicação

## Estrutura
    .github/workflows/update-feed.yml   automação 2x/dia
    scripts/fetch-feeds.mjs             leitor de RSS
    public/admin/                       Decap CMS (index.html, config.yml)
    public/uploads/                     imagens enviadas
    src/content.config.ts               campos dos artigos
    src/content/artigos/                artigos em Markdown
    src/data/feeds.json, feed.json      fontes e itens coletados
    src/layouts, src/pages, src/styles  interface
    netlify.toml, package.json, astro.config.mjs

## Atenção ao plano gratuito do Netlify
Em contas novas: 300 créditos/mês e 15 por deploy de produção (cerca de 20 deploys, menos o que o tráfego consumir). Ao esgotar, o site é pausado.
Dois deploys diários estourariam isso. Por isso o robô faz commit com `[skip netlify]` e o navegador lê o `feed.json` direto do GitHub (passo 3).
Cada publicação de artigo ou mudança de fontes gera um deploy. Confira os valores atuais em netlify.com/pricing.

## 1. Subir no GitHub
1. Crie uma conta em github.com e clique em **New repository**. Marque **Public** (necessário para o passo 3) e não adicione README.
2. Descompacte o projeto. Em `public/admin/config.yml`, troque `SEU-USUARIO/SEU-REPOSITORIO`.
3. No terminal, dentro da pasta (com Git instalado):

       git init -b main
       git add .
       git commit -m "primeira versão"
       git remote add origin https://github.com/SEU-USUARIO/SEU-REPOSITORIO.git
       git push -u origin main

   Sem terminal: use o GitHub Desktop (File > Add local repository > criar repositório > Publish, desmarcando "Keep this code private"). Confirme que a pasta oculta `.github` foi enviada.

## 2. Liberar o GitHub Actions
1. No repositório: **Settings > Actions > General > Workflow permissions**.
2. Marque **Read and write permissions** e salve.
3. Aba **Actions > Atualizar curadoria > Run workflow**. No log, cada fonte aparece como OK ou ERRO.

## 3. Conectar ao Netlify
1. Entre em app.netlify.com com o GitHub.
2. **Add new project > Import an existing project > GitHub**, autorize e escolha o repositório.
3. O `netlify.toml` já define o build. Clique em **Deploy**.
4. Em **Project configuration > Environment variables**, crie `PUBLIC_FEED_URL` com o valor
   `https://raw.githubusercontent.com/SEU-USUARIO/SEU-REPOSITORIO/main/src/data/feed.json`
5. Em **Deploys**, use **Trigger deploy > Deploy project**.

Se sua conta for antiga (plano por minutos de build) e você quiser um deploy a cada atualização: no GitHub, **Settings > Secrets and variables > Actions > Variables**, crie `DEPLOY_A_CADA_ATUALIZACAO` = `true`.

## 4. Ativar o login em /admin (OAuth do GitHub)
1. No GitHub: foto do perfil > **Settings > Developer settings > OAuth Apps > New OAuth App**.
   - Application name: Painel do portal
   - Homepage URL: `https://SEU-SITE.netlify.app`
   - Authorization callback URL: `https://api.netlify.com/auth/done`
2. Clique em **Register application**, copie o **Client ID** e gere um **Client secret**.
3. No Netlify: **Project configuration > Access & security > OAuth > Install provider > GitHub**. Cole os dois valores.
4. Abra `https://SEU-SITE.netlify.app/admin/` e entre com o GitHub. Só quem tem permissão de escrita no repositório consegue editar.

## Uso diário
- **Artigo:** Novo artigo > Salvar > mova para "Pronto" no Fluxo editorial > Publicar.
- **Apagar:** abra o artigo publicado e use "Excluir publicação".
- **Fontes:** Configurações > Fontes RSS. Após publicar, o robô roda sozinho.
- **Nome do portal:** troque "Vão Livre" em `src/layouts/Base.astro`.

## Rodar no computador (opcional)
Com Node 22.12 ou superior: `npm install`, `npm run feeds`, `npm run dev`.
