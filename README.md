# Cruza Sabedorias — Landing Page Angular

Landing page Angular autónoma, em português de Portugal, construída de raiz a partir dos serviços publicados no site antigo da Cruza Sabedorias. **Não pertence à Desafio Único e não deve ser publicada nesse domínio.**

## Arranque

Requisitos: Node.js `22.22.3+`, `24.15.0+` ou `26+`, npm.

Na primeira atualização para SSG, executar `npm install` para instalar `@angular/platform-server` e `@angular/ssr` e atualizar o `package-lock.json`. Guardar o lockfile atualizado no Git. Nas instalações seguintes, usar `npm ci`.

```bash
npm install
npm start
```

O servidor de desenvolvimento ficará disponível no endereço indicado pela CLI (habitualmente `http://localhost:4200`).

### Verificações

```bash
npm run check
npm run check:server
npm test
npm run build
```

A build de produção é gerada em `dist/cruza-sabedorias/browser/`. A homepage é pré-renderizada pelo Angular durante a build (SSG), com hidratação no browser; o servidor de desenvolvimento continua a utilizar CSR. A Netlify serve apenas os ficheiros estáticos. O script `scripts/verify-prerender.mjs` impede a publicação de HTML vazio/incompleto e remove o shell CSR alternativo.

## Estrutura

- `src/app/data/content.ts`: **fonte central** dos serviços, públicos-alvo, perguntas frequentes e dados profissionais.
- `src/app/app.component.html`: homepage e navegação; ficheiro visual/editorial principal.
- `src/styles.css`: sistema de estilos, hero e estados responsivos.
- `src/app/features/contact.*`: formulário reativo com validações.
- `src/app/features/contact-form.ts`: serialização e submissão para Netlify Forms.
- `public/netlify-forms.html`: formulário estático para a deteção automática da Netlify.
- `public/_redirects` e `public/404.html`: resposta 404 para caminhos inexistentes (a navegação da homepage utiliza âncoras).
- `netlify.toml`: build e cabeçalhos de segurança.

## Netlify

1. Criar um **novo** site Netlify para a Cruza Sabedorias.
2. Configurar domínio correto da Cruza Sabedorias **apenas quando confirmado pelo cliente**.
3. Importar o repositório. A configuração em `netlify.toml` usa `npm run build` e `dist/cruza-sabedorias/browser`.
4. Em *Forms*, ativar *Form detection* e fazer um novo deploy, caso seja necessário.
5. Verificar que o formulário `cruza-contactos` foi reconhecido e realizar um teste sem dados pessoais reais.
6. Configurar as *Submission notifications* no painel da Netlify, usando apenas um email validado pelo cliente.

Em localhost o envio é **intencionalmente bloqueado** com mensagem clara no envio; no deploy o POST funciona através da Netlify. O resultado de um POST HTTP 200 não deve ser interpretado como envio de email pela Netlify sem confirmação das notificações.

## Conteúdo recuperado e limites

A versão atual do projeto apresenta os seguintes serviços, com base no conteúdo editorial já integrado:

1. Contabilidade e Fiscalidade
2. IRS, IRC e Apoio a Recibos Verdes
3. Processamento Salarial
4. Abertura e Estruturação de Empresas
5. Consultoria Financeira e de Gestão
6. Relatórios Financeiros

Dados profissionais no site original indexado: **Fernando Manuel de Lima Oliveira e Silva, Contabilista Certificado, n.º CC 80496**. Confirmar com o cliente antes de publicação final.

A página apresenta os emails profissionais da equipa. Não foram confirmados email geral, telefone, morada, antiguidade, número de clientes, avaliações ou preços; esses dados não foram adicionados. O formulário permite pedir contacto.


## Antes de publicar em produção

- Confirmar o **domínio oficial** e os dados legais, fiscais, contacto e marca com a Cruza Sabedorias.
- Disponibilizar uma **política de privacidade validada**, com identidade do responsável e finalidade/prazo de conservação, antes de recolher dados pessoais reais. O consentimento visível no protótipo não substitui a política de privacidade.
- Validar âmbito e descrições de todos os serviços.
- Configurar e testar notificações Netlify.
- Rever `npm audit` após instalação; caso existam advisories transitivos, atualizar dependências dentro de versões compatíveis, **evitando `npm audit fix --force` sem revisão**.
- Rever cabeçalhos de segurança, banner/consentimento caso sejam adicionados cookies não essenciais e os recursos tipográficos externos.

## Design e acessibilidade

Layout editorial responsivo, sem bibliotecas de animação externas, animação de entrada progressiva, `prefers-reduced-motion`, navegação por teclado, FAQ com `details`, menu móvel, estados de validação do formulário e `aria-live` na resposta ao envio.


## V7 — Conversão e preparação de publicação

- Os cartões de serviço permitem expandir uma explicação adicional e continuar para o formulário com o serviço pré-selecionado.
- O footer apresenta os emails profissionais verificados de Joana Rodrigues e Rosa Queirós. Não existe email geral, telefone ou morada publicados sem confirmação.
- Em mobile existe um atalho fixo de contacto.
- Existe um resumo de privacidade no rodapé da landing page; **não substitui a política de privacidade integral**. O responsável legal, prazos de conservação, bases legais e procedimentos devem ser confirmados antes de tratar dados reais em produção.

### SEO e domínio correto

O `netlify.toml` executa `npm run build`, que já inclui a verificação do formulário Netlify e a finalização SEO. Por defeito, o site permanece `noindex` (ideal para apresentação do protótipo) e publica `robots.txt` com `Disallow: /`.

Quando o cliente confirmar o **domínio oficial** (não utilizar o domínio anterior de outra empresa), define a variável de ambiente `PUBLIC_SITE_URL` em Netlify como `https://dominio-oficial.pt` e faz novo deploy. O script irá então:

- publicar a tag canonical, URL Open Graph e imagem social absoluta;
- criar `sitemap.xml` e `robots.txt` que permitem a indexação;
- acrescentar dados estruturados `AccountingService` sem números, moradas ou contactos inventados.

O PNG Open Graph está em `public/brand-social.png`. A configuração `PUBLIC_SITE_URL` só deve ser ativada em produção após confirmação do domínio e revisão dos dados.

Para validar os cenários SEO sem build Angular: `npm run test:seo`. O processo de finalização também pode ser repetido com `node scripts/finalize-seo.mjs` sem duplicar metadados gerados.

**Nota:** antes do deploy, rever os emails, informação legal e privacidade com o cliente. Em Netlify Forms, configurar as notificações de submissão no painel, separadamente do envio dos dados.


## Ligação ao domínio e Google Search Console

1. Confirmar o domínio e a URL do projeto Netlify com o cliente. Os emails da equipa usam `cruzasabedorias.pt`, mas a propriedade e o domínio público devem ser confirmados.
2. Guardar os registos da zona DNS atual, confirmar os nameservers autoritativos e verificar se existem serviços de email, webmail, cPanel, calendários ou contactos dependentes do domínio principal. Confirmar os endereços alternativos antes de mudar o DNS do website.
3. Adicionar o domínio em Domain management / Production domains na Netlify. Manter o DNS externo e os nameservers atuais. Não ativar Netlify DNS sem uma migração planeada da zona completa.
4. Usar os valores indicados pelo painel Netlify. Para a rede standard, se não houver ALIAS/ANAME, o registo A do domínio principal aponta para `75.2.60.5` e o CNAME de `www` aponta para o subdomínio `.netlify.app` real do projeto. Não alterar os registos MX, DKIM, DMARC e os subdomínios de email. Rever dependências SPF (+a), SRV e configurações dos clientes de email com o fornecedor.
5. Definir `PUBLIC_SITE_URL` com a origem HTTPS exata do domínio principal escolhido na Netlify (com ou sem `www`), e publicar novamente. Esperar pela emissão do certificado e verificar HTTPS nos dois endereços.
6. Verificar a resposta HTTP 200 da homepage, `robots.txt`, `sitemap.xml`, favicon e imagem social. Testar um caminho inexistente (404) e uma submissão fictícia do formulário, incluindo a receção da notificação. Validar também entrada e saída do webmail.
7. Criar propriedade de domínio no Google Search Console, adicionar apenas o TXT de verificação fornecido pelo Google, submeter o sitemap e testar/solicitar a indexação da homepage. As secções por âncora não são páginas independentes e não entram no sitemap.
8. Rever a informação de privacidade antes da recolha real de dados. A criação do perfil LinkedIn e Google Business Profile, se elegível, depende dos dados e acessos confirmados pelo cliente.

Referências: https://docs.netlify.com/manage/domains/configure-domains/configure-external-dns/ e https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap.


## Confirmação de envio

O formulário apresenta um cartão de confirmação persistente após uma resposta HTTP de sucesso, com próximos passos, foco/scroll e botão para iniciar novo pedido. Em caso de erro, conserva os dados. O nome `cruza-contactos`, os campos e a integração Netlify mantêm-se. Validar o fluxo e as notificações com uma submissão fictícia no deployment.

## Validação desta atualização

Os testes de formulários, SEO e do verificador SSG (16 no total), o TypeScript browser e a compilação dos templates passaram. A compilação real SSG, o lockfile atualizado, a hidratação e o teste interativo ficam por confirmar localmente: o ambiente de edição utiliza Node 22.16.0 e não consegue aceder ao registo npm. Executar `npm install` antes dos restantes comandos; não publicar sem validar a build.
