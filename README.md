<div align="center">
  <img src="public/brand/logo.png" alt="ALITAS — Las Mejores Alitas Picantes" width="280" />
  <br />
  <img src="docs/readme/heat-banner.svg" alt="ALITAS MZ — Digital Experience · Maputo / Matola" width="100%" />
  <h1>ALITAS MZ · DIGITAL EXPERIENCE</h1>
  <p><strong>LAS MEJORES ALITAS PICANTES. DELIVERY ON.</strong></p>
  <p>Experiência digital de restauração, catálogo interactivo e preparação de pedidos por WhatsApp.</p>
  <p>
    <a href="https://alitas-mz.vercel.app/"><strong>VISITAR O WEBSITE ↗</strong></a> ·
    <a href="https://vercel.com/kutuzov1/alitas-mz">Produção</a> ·
    <a href="https://github.com/edmundokutuzov333/alitas-mz/actions">Quality Gates</a>
  </p>
  <p>
    <img src="https://img.shields.io/badge/REACT-19-0d0c0c?logo=react&logoColor=FFD400" alt="React 19" />
    <img src="https://img.shields.io/badge/TANSTACK-START-E6261F" alt="TanStack Start" />
    <img src="https://img.shields.io/badge/VITE-8-FFD400?logo=vite&logoColor=0d0c0c" alt="Vite 8" />
    <img src="https://img.shields.io/badge/TYPESCRIPT-5-0d0c0c?logo=typescript&logoColor=FFD400" alt="TypeScript 5" />
    <img src="https://img.shields.io/badge/VERCEL-PRODUCTION-E6261F?logo=vercel" alt="Vercel production" />
  </p>
  <p>
    <img src="https://github.com/edmundokutuzov333/alitas-mz/actions/workflows/quality.yml/badge.svg?branch=main" alt="Quality gates" />
    <img src="https://github.com/edmundokutuzov333/alitas-mz/actions/workflows/production-quality.yml/badge.svg?branch=main" alt="Production quality" />
  </p>
  <sub>Idealizado e desenvolvido pela <strong>Oryon Mozambique™</strong></sub>
</div>

---

## 00 · Índice

[01 Produto](#01--produto-e-âmbito) · [02 Mapa](#02--mapa-completo-do-site) · [03 Arquitectura](#03--arquitectura-de-sistema) · [04 Estrutura](#04--estrutura-do-repositório) · [05 Frontend](#05--frontend-e-direcção-visual) · [06 Estado](#06--estado-e-interacção) · [07 Dados](#07--modelo-de-dados) · [08 Checkout](#08--backend-e-contrato-http) · [09 Segurança](#09--segurança-privacidade-e-integridade) · [10 Performance](#10--performance-seo-e-acessibilidade) · [11 Desenvolvimento](#11--desenvolvimento-local) · [12 Deploy](#12--build-deploy-e-ci-cd) · [13 Testes](#13--testes-e-evidência) · [14 Operação](#14--operação-e-manutenção) · [15 Roadmap](#15--limites-actuais-e-evolução) · [16 Créditos](#16--créditos-e-referências)

## 01 · Produto e âmbito

Alitas MZ é uma experiência digital de restauração para Maputo e Matola. A interface foi construída como uma landing page comercial imersiva, com uma abertura interactiva de ignição, tipografia condensada, movimento, fotografia de produto, cartazes de campanhas e um percurso directo até ao pedido.

O propósito não é simular uma loja online completa: o cliente explora o menu, monta o carrinho, escolhe uma loja e prepara uma mensagem validada pelo servidor. A loja recebe a mensagem apenas se o cliente a enviar no WhatsApp e é responsável pela confirmação comercial.

<table>
  <tr>
    <td width="50%"><img src="public/assets/chef-bags.jpg" alt="Chef Alitas com sacos Delivery ON" width="100%" /></td>
    <td width="50%"><img src="public/assets/poster-mexican.jpg" alt="Cartaz Mexican Combo" width="100%" /></td>
  </tr>
  <tr><td><strong>DELIVERY ON</strong><br />Direcção visual da experiência.</td><td><strong>MEXICAN COMBO</strong><br />Campanha de produto presente no menu.</td></tr>
</table>

| Dimensão | Implementação actual |
|---|---|
| Presença digital | Uma rota pública, catálogo SSR e experiência React interactiva |
| Descoberta | 13 produtos, 7 categorias comerciais + Tudo, 2 combos em destaque |
| Lojas | 4 pontos comerciais, contactos e encaminhamento para mapas |
| Conversão | Carrinho persistente no browser, cotação validada no servidor, WhatsApp |
| Moeda / localização | MZN (apresentado como MT), português de Moçambique, UTC+2 |
| Infraestrutura | GitHub main, Vercel, Nitro; compatibilidade com o editor Lovable |
| Limite comercial | Sem pagamento, gestão de stock, conta de cliente ou encomenda persistida |

> [!IMPORTANT]
> Esta documentação descreve o software existente. Não existe uma base de dados Supabase/PostgreSQL activa neste repositório, nem um painel de administração, sistema de pagamentos ou API de confirmação de encomendas. Uma resposta HTTP 200 do checkout significa que a mensagem foi preparada, não que a encomenda foi aceite.

## 02 · Mapa completo do site

### 02.1 · Rotas, recursos e pontos de entrada

| Caminho | Método / tipo | Implementação | Responsabilidade |
|---|---|---|---|
| `/` | GET, página | [index.tsx](src/routes/index.tsx) | Documento SSR, metadados, hidratação e experiência interactiva |
| `/api/order/prepare` | POST, JSON | [server.ts](src/server.ts) → [order-http.js](src/lib/order-http.js) | Validar dados e preparar mensagem WhatsApp |
| `/robots.txt` | GET, texto | [public/robots.txt](public/robots.txt) | Directivas de rastreio |
| `/sitemap.xml` | GET, XML | [public/sitemap.xml](public/sitemap.xml) | URL canónica da página pública |
| `/release.json` | GET, JSON gerado | [write-release.mjs](scripts/write-release.mjs) | Identificar revisão publicada |
| `/favicon.png` | GET, imagem | [public/favicon.png](public/favicon.png) | Identidade do separador |
| `/assets/*`, `/site-assets/*` | GET, ficheiros | [public/](public/) | Imagens e fontes locais |
| Rota desconhecida | GET, 404 | [__root.tsx](src/routes/__root.tsx) | Estado de página não encontrada |

O site não possui rotas independentes para produtos, lojas ou checkout. Os identificadores abaixo são âncoras DOM dentro de `/`, não páginas adicionais do router. Os botões de navegação deslocam o scroll e não dependem de alterar o fragmento da URL.

### 02.2 · Percurso visual

```mermaid
flowchart TD
  A["/ · SSR: menu + lojas"] --> B["Ignition · abertura interactiva"]
  B --> C["#top · Hero / Delivery ON"]
  C --> D["Marquee · identidade em movimento"]
  D --> E["#combos · campanhas"]
  E --> F["#menu · pesquisa, filtros e produtos"]
  F --> G["#lojas · contactos e mapa"]
  G --> H["#delivery · como pedir"]
  H --> I["#halal · certificação"]
  I --> J["#social · galeria e redes"]
  J --> K["#contactos · rodapé / Oryon"]
  E --> L["Carrinho · overlay"]
  F --> L
  L --> M["Validar pedido"]
  M --> N["WhatsApp · envio pelo cliente"]
  K --> B
  classDef heat fill:#E6261F,color:#fff,stroke:#FFD400
  classDef action fill:#FFD400,color:#0D0C0C,stroke:#E6261F
  classDef asphalt fill:#171515,color:#fff,stroke:#888
  class B,C heat
  class L,M,N action
  class A,D,E,F,G,H,I,J,K asphalt
```

| Secção / estado | Componente | Interacção |
|---|---|---|
| Abertura | `intro/Ignition.jsx` | Pressionar para carregar calor; saltar, repetir ou versão reduzida |
| `#top` | `hero/Hero.jsx` | Parallax, cartão do chef, CTA de menu/pedido, estado das lojas |
| Faixa intermédia | `sections/Marquee.jsx` | Texto da marca em movimento |
| `#combos` | `combos/Combos.jsx` | Scroll horizontal fixo em desktop, sequência vertical mobile, adição ao carrinho |
| `#menu` | `menu/Menu.jsx` | Pesquisa por palavras, categorias, preço, intensidade e ordenação |
| `#lojas` | `stores/Stores.jsx` | Mapa ilustrativo, cartões, chamada, WhatsApp e Google Maps |
| `#delivery` | `delivery/Delivery.jsx` | Apresentação animada do processo de pedido |
| `#halal` | `sections/Halal.jsx` | Apresentação do selo Halal |
| `#social` | `sections/SocialWall.jsx` | Galeria de imagens, redes e avaliação externa |
| `#contactos` | `layout/Footer.jsx` | Contactos, redes, repetir ignição, som, topo e crédito Oryon |
| Menu mobile | `layout/MobileMenu.jsx` | Diálogo de navegação |
| Navegação inferior | `layout/MobileDock.jsx` | Acesso rápido a menu e pedido durante scroll mobile |
| Carrinho | `cart/CartDrawer.jsx` | Produtos, quantidades, loja, modalidade, dados e validação |
| `#main-content` | `AlitasApp.jsx` | Destino do link de salto para navegação acessível |

Sem JavaScript, o documento inicial oferece `#menu-inicial`, catálogo e ligações directas de WhatsApp. A ignição, os filtros e a interface do carrinho são funcionalidades do cliente.

## 03 · Arquitectura de sistema

```mermaid
flowchart LR
  U["Browser · cliente"] --> CDN["Vercel · CDN / HTTPS"]
  CDN --> AS["Assets estáticos"]
  CDN --> FN["Nitro · função de servidor"]
  FN --> S["src/server.ts"]
  S --> R["TanStack Start · SSR"]
  S --> H["order-http.js"]
  H --> O["order-contract.js"]
  O --> D["brand.js · catálogo / lojas"]
  O --> C["catalog.js · regras"]
  O --> T["hours.js · Maputo"]
  O --> W["whatsapp.js · mensagem"]
  R --> D
  R --> U
  H --> U
  U --> LS["localStorage · IDs + quantidades"]
  U --> WA["WhatsApp · cliente envia"]
  WA --> STORE["Loja confirma"]
  classDef core fill:#E6261F,color:#fff,stroke:#FFD400
  classDef action fill:#FFD400,color:#0D0C0C,stroke:#E6261F
  class S,H,O core
  class U,WA,STORE action
```

### 03.1 · Divisão de responsabilidades

| Camada | Tecnologia / módulo | Função |
|---|---|---|
| Documento e rotas | TanStack Start + Router | SSR, erros, metadados, árvore de rotas |
| Interface | React 19 + JSX/TSX | Componentes, contextos, ciclo de vida |
| Estado | React Context e hooks | Carrinho, modal, som, pesquisa e formulário |
| Infraestrutura de dados React | TanStack Query 5 | QueryClient por instância do router; não é uma base de dados nem motor do catálogo |
| Estilos | Tailwind CSS 4 + CSS capturado + CSS de experiência | Tokens, layout e fidelidade ao original |
| Movimento | Framer Motion 14, Lenis 1, Canvas 2D, CSS | Abertura, scroll, parallax, partículas, transições |
| Som | Web Audio API | Síntese de efeitos locais, activação voluntária |
| Domínio | JavaScript ESM | Catálogo, filtragem, horários, mensagens, cotação |
| Transporte | Fetch API, Request/Response | Contrato JSON stateless |
| Build / runtime | Vite 8, Nitro, Bun | Compilação, funções e ficheiros estáticos |
| QA | Vitest, Node Test Runner, Playwright, Lighthouse | Contratos, integração, browser, desempenho |
| Entrega | GitHub Actions + Vercel | Build, publicação e auditoria exacta da revisão |

### 03.2 · Inicialização

1. `src/router.tsx` cria um QueryClient por instância e o router com restauro de scroll.
2. `src/routes/__root.tsx` estabelece o documento, CSS base, provider e Outlet.
3. `src/routes/index.tsx` apresenta o fallback SSR, JSON-LD e folhas CSS externas.
4. `ClientOnly` e `Suspense` carregam `AlitasApp.jsx` no cliente, onde Canvas, Web Audio e armazenamento são seguros de usar.
5. `MotionConfig` respeita a preferência de movimento reduzido; `SoundProvider` e `CartProvider` envolvem `Site`.
6. O fluxo de ignição liberta a experiência; a API opera independentemente do estado de animação.

## 04 · Estrutura do repositório

```text
alitas-mz/
├── .github/workflows/
│   ├── quality.yml                  # build, contratos e Chromium local
│   └── production-quality.yml       # revisão, CDN, Chromium e Lighthouse
├── .lovable/                        # ligação ao editor
├── .site-import/                    # captura e observações históricas
├── docs/
│   ├── architecture.md              # notas de arquitectura e regressões
│   └── readme/heat-banner.svg        # identidade visual da documentação
├── public/
│   ├── assets/
│   │   ├── menu/                    # imagens de produtos
│   │   ├── logo.png                 # logótipo
│   │   ├── halal.png                # selo
│   │   ├── chef-*.jpg               # fotografia de campanha
│   │   └── poster-*.jpg             # cartazes
│   ├── site-assets/                 # media e fontes capturados
│   ├── favicon.png
│   ├── robots.txt
│   └── sitemap.xml
├── scripts/
│   ├── write-release.mjs            # release.json (gerado, não versionado)
│   ├── check-bundle.mjs             # orçamento de JavaScript
│   ├── verify-production.mjs        # revisão e hashes públicos
│   └── report-lighthouse.mjs         # relatório e limites de qualidade
├── src/
│   ├── components/
│   │   ├── AlitasApp.jsx             # composição da experiência
│   │   ├── intro/                   # ignição, emblema, hold, canvas
│   │   ├── hero/                    # título, chef, decoração, horários
│   │   ├── combos/                  # campanhas e camadas 3D
│   │   ├── menu/                    # pesquisa, cards, níveis de picante
│   │   ├── stores/                  # mapa, cartões e contactos
│   │   ├── delivery/                # processo de entrega
│   │   ├── sections/                # marquee, Halal e social
│   │   ├── cart/                    # checkout e animação de adição
│   │   ├── layout/                  # navegação, dock, rodapé, som
│   │   ├── fx/                      # efeitos reutilizáveis
│   │   ├── ui/                      # componentes base Radix/shadcn
│   │   └── icons.jsx                # iconografia
│   ├── context/                     # CartContext, SoundContext
│   ├── data/brand.js                # fonte de dados comercial
│   ├── hooks/                       # foco, hora local e mobile
│   ├── lib/                         # domínio, HTTP, segurança, scroll e som
│   ├── routes/                      # __root.tsx e index.tsx
│   ├── styles/                      # site.css e experience.css
│   ├── styles.css                   # Tailwind v4 e tokens base
│   ├── test/                        # Vitest e setup
│   ├── routeTree.gen.ts              # árvore gerada automaticamente
│   ├── router.tsx
│   ├── server.ts
│   └── start.ts
├── tests/                           # Node e Chromium
├── AGENTS.md                        # regras de manutenção e sincronização
├── roadmap.md                       # histórico da importação
├── bun.lock / bunfig.toml
├── package.json
├── tsconfig.json / eslint.config.js
├── vite.config.ts / vitest.config.ts
├── vercel.json
└── README.md
```

### 04.1 · Módulos de domínio e infraestrutura

| Ficheiro | Contrato / responsabilidade |
|---|---|
| [catalog.js](src/lib/catalog.js) | `normalizeCart`, `changeCart`, `summarizeCart`; preços canónicos, limites |
| [menu-filter.js](src/lib/menu-filter.js) | `filterMenu`; busca normalizada, categorias, preço e picante |
| [hours.js](src/lib/hours.js) | `maputoNow`, `storeStatus`; horários e estados |
| [format.js](src/lib/format.js) | `formatMT`; formatação monetária |
| [whatsapp.js](src/lib/whatsapp.js) | `telLink`, `waLink`, `buildOrderMessage` |
| [order-contract.js](src/lib/order-contract.js) | `prepareOrder`, `OrderInputError`; regras de negócio no servidor |
| [order-http.js](src/lib/order-http.js) | `handleOrderRequest`; método, origem, corpo, respostas HTTP |
| [security-headers.js](src/lib/security-headers.js) | `secureResponse`; cabeçalhos defensivos |
| [scroll.js](src/lib/scroll.js) | `scroller`, `scrollToId`; Lenis ou scroll nativo |
| [sfx.js](src/lib/sfx.js) | Síntese de efeitos sonoros |
| [error-capture.ts](src/lib/error-capture.ts), [error-page.ts](src/lib/error-page.ts) | Captura e página de erro de servidor |
| [lovable-error-reporting.ts](src/lib/lovable-error-reporting.ts), [utils.ts](src/lib/utils.ts) | Infraestrutura auxiliar e utilitários |

Os componentes em `ui/` incluem primitivas reutilizáveis; a sua presença não significa que todas sejam utilizadas pela experiência Alitas. A interface de negócio está nos módulos específicos acima.

## 05 · Frontend e direcção visual

<img src="docs/readme/palette.svg" alt="Paleta Alitas: asfalto, vermelho, amarelo e creme" width="100%" />

| Token | Hex | Aplicação |
|---|---|---|
| Asphalt | `#0D0C0C` | Fundo principal |
| Asphalt 2 | `#171515` | Superfícies e cartões |
| Alitas Red | `#E6261F` | Energia, chamadas e acentos |
| Alitas Yellow | `#FFD400` | Preço, destaque e acção |
| Alitas Cream | `#FFF4DC` | Contraste editorial |

Tipografia: **Barlow Condensed** para títulos condensados e itálicos; **Plus Jakarta Sans** para leitura; **JetBrains Mono** para informação técnica, etiquetas e indicadores. As fontes são fornecidas localmente pelos assets capturados.

### 05.1 · Linguagem de movimento

| Sistema | Implementação |
|---|---|
| Ignition | Hold, progresso térmico, faíscas Canvas, feedback sonoro e transição |
| Hero | Parallax, inclinação do cartão e reflexo, camadas CSS 3D |
| Combos | Scroll progress, spring, track horizontal desktop e cartões verticais mobile |
| Menu | Transições de pesquisa, layout de posição, reflexo de produto e feedback de adição |
| Ambiente | Partículas, barra de progresso, luz de cursor, revelação de secções |
| Delivery | Rotação e iluminação controladas pelo scroll |
| Social | Galeria e faixas animadas |
| Checkout | Drawer animado, foco, confirmação e remoção segura dos efeitos de fundo |

A experiência não depende de um motor 3D WebGL/Three.js: a profundidade visual decorre sobretudo de CSS 3D e Framer Motion. Canvas 2D é utilizado para partículas. Lenis é usado em dispositivos de ponteiro fino sem movimento reduzido; em touch, mantém-se scroll nativo para evitar conflitos com navegação fixa.

### 05.2 · Estilos e conservação da identidade

- `src/styles.css` contém Tailwind v4, tokens e estilos base.
- `src/styles/site.css` conserva regras e fontes do site importado, incluindo utilitários antigos sem camada; a cascata deve ser analisada antes de introduzir classes novas.
- `src/styles/experience.css` concentra ajustes de motion, acessibilidade, navegação e checkout.
- A rota importa as duas folhas específicas via `?url`, evitando serializar o CSS capturado no JavaScript e no HTML.
- As imagens ilustrativas do menu são identificadas como tal. Não as tratar como fotografia oficial de um produto sem confirmação.

## 06 · Estado e interacção

### 06.1 · Estado por responsabilidade

| Proprietário | Estado | Persistência |
|---|---|---|
| `Site` | intro, ready, menuOpen, overlayActive | React; ignição vista em sessionStorage |
| `CartContext` | items, count, subtotal, pending, open, cartActive, bump, flights | IDs + quantidades em localStorage |
| `SoundContext` | enabled | React; começa desligado |
| `Menu` | cat, query, price, spice, sort | React |
| `CartDrawer` | storeId, mode, form, preview, quote, sending, error | React; dados pessoais não persistidos pela aplicação |
| `useMaputoNow` | dia e minutos locais | React; actualização a cada 30 segundos |

Chaves de armazenamento:

```json
{
  "localStorage": {
    "alitas_cart_v1": [{"id": "mexican-burger", "qty": 2}]
  },
  "sessionStorage": {
    "alitas_ignited": "1"
  }
}
```

O preço, nome e imagem armazenados anteriormente não são fontes de verdade: a normalização reconstrói cada linha a partir do catálogo actual. Em caso de armazenamento indisponível ou inválido, o carrinho começa vazio.

### 06.2 · Ciclo de vida do pedido

```mermaid
stateDiagram-v2
  [*] --> Exploracao
  Exploracao --> Carrinho: abrir pedido
  Carrinho --> Edicao: alterar produtos ou dados
  Edicao --> Validacao: confirmar pedido
  Validacao --> Edicao: erro / timeout / alteração
  Validacao --> Preparado: resposta válida
  Preparado --> Edicao: alterar dados ou quantidades
  Preparado --> WhatsApp: abrir ligação
  WhatsApp --> Preparado: regressar ao site
  Carrinho --> Exploracao: fechar
  Edicao --> Exploracao: fechar
  Preparado --> Exploracao: fechar
```

`open` indica a intenção de apresentar o carrinho; `cartActive` continua verdadeiro durante a animação de saída. Enquanto existe overlay, o conteúdo de fundo fica inerte, o scroll é bloqueado e as notificações/voos de produto deixam de interferir. O foco é restaurado ao botão que abriu o pedido ou ao botão do cabeçalho.

### 06.3 · Hierarquia de camadas

| Elemento | z-index de referência |
|---|---:|
| Partículas ambientais | 5 |
| Textura decorativa | 30 |
| Voo de produto | 35 |
| Dock mobile | 40 |
| Notificação Sonner | 45 |
| Cabeçalho | 50 |
| Barra de progresso | 60 |
| Scrim do carrinho | 70 |
| Carrinho | 80 |
| Ignição | 100 |

O menu mobile encontra-se no contexto de empilhamento do cabeçalho. Os valores isolados não substituem a análise dos stacking contexts. O checkout usa visualViewport, scroll independente do corpo, safe areas, foco e geometria responsiva. A regressão conhecida de intercepção de cliques pelo cabeçalho/dock foi reproduzida e corrigida; os testes verificam o elemento efectivamente atingido pelo clique.

## 07 · Modelo de dados

### 07.1 · Fonte de verdade

[`src/data/brand.js`](src/data/brand.js) é um módulo versionado e partilhado pelo SSR, frontend e backend. Não é uma tabela SQL. Os dados são carregados em memória a partir do código publicado; alterações comerciais requerem um novo commit e deploy.

```mermaid
flowchart TD
  B["brand.js"] --> M["MENU · Product[]"]
  B --> C["CATEGORIES"]
  B --> S["STORES · Store[]"]
  B --> P["COMBOS · Campaign[]"]
  B --> G["SOCIALS / GALLERY"]
  C --> M
  M --> CART["CartLine · id + qty"]
  P --> M
  CART --> Q["OrderInput"]
  S --> Q
  Q --> R["PreparedOrder · cotação"]
  R --> WA["WhatsApp"]
  classDef data fill:#171515,color:#fff,stroke:#FFD400
  class B,M,C,S,P,G,CART,Q,R data
```

O diagrama representa relações lógicas em JavaScript, não chaves estrangeiras ou tabelas implementadas.

### 07.2 · Entidades e contratos de dados

Os tipos abaixo são uma descrição documental das estruturas JavaScript existentes; não são interfaces TypeScript exportadas pelo projecto.

```ts
type Product = {
  id: string; cat: string; name: string; desc: string;
  price: number | null; spice: number; img: string; alt: string;
  poster?: boolean; illustrative?: boolean; badge?: string;
};
type Category = { id: string; label: string };
type Store = {
  id: string; name: string; short: string; sub: string;
  address: string; hoursLabel: string; week: [number, number][] | null;
  call: string; whatsapp: string; instagram: string; maps: string;
  pin: { x: number; y: number }; note?: string;
};
type CartLine = { id: string; qty: number };
type CanonicalCartLine = CartLine & {
  name: string; price: number | null; img: string;
};
type OrderInput = {
  items: CartLine[]; storeId: string;
  mode: "delivery" | "pickup"; name: string;
  bairro?: string; address?: string; notes?: string;
};
type PreparedOrder = {
  count: number; subtotal: number; pending: number;
  message: string; url: string;
  storeStatus: "open" | "closed" | "unknown"; storeLabel: string;
};
```

| Exportação | Conteúdo |
|---|---|
| `MENU` | Produtos com ID estável e preço conhecido ou null |
| `CATEGORIES` / `CAT_LABEL` | Categorias e respectivas etiquetas |
| `SPICE_LABEL` | Níveis 0–5, de sem picante a máximo |
| `STORES` | Contactos, horários, localização e pin ilustrativo |
| `COMBOS` | ID associado a MENU, título, preço, poster, tema, ingredientes e camadas |
| `IG` / `SOCIALS` / `GOOGLE_URL` | Ligações externas da marca |
| `GALLERY_TOP` / `GALLERY_BOTTOM` | Imagem e texto alternativo das galerias |

### 07.3 · Catálogo comercial actual

| ID | Produto | Categoria | Preço (MT) | Picante |
|---|---|---|---:|---:|
| mexican-combo | Mexican Combo | combos | 990 | 3 |
| txonados-mini | Txonado$ mini | combos | 700 | 1 |
| picanha-burger | Picanha Burger | burgers | 450 | 2 |
| mexican-burger | Mexican Burger | burgers | 450 | 3 |
| cheese-burger | Cheese Burger | burgers | A confirmar | 1 |
| alitas-picantes | Alitas Picantes | alitas | A confirmar | 5 |
| mexican-burrito | Mexican Burrito | burritos | A confirmar | 3 |
| tacos | Tacos | burritos | A confirmar | 3 |
| twister | Twister | twister | A confirmar | 2 |
| alitas-desserts | Sobremesas Alitas Desserts | sobremesas | A confirmar | 0 |
| coca-cola-bombinha | Coca-Cola bombinha | bebidas | A confirmar | 0 |
| coca-cola-sem-acucar | Coca-Cola sem açúcar | bebidas | A confirmar | 0 |
| dose-batata | Dose de batata | bebidas | A confirmar | 0 |

`null` significa preço pendente, nunca gratuito. A ordenação por preço mantém os produtos pendentes no fim. As quatro entradas com preço conhecido são as que constam da revisão de referência, não uma promessa de disponibilidade ou preço comercial permanente.

### 07.4 · Lojas e horários

| ID | Loja | Horário registado |
|---|---|---|
| alitas-1 | Alitas 1 / Ronil | A confirmar |
| alitas-delivery | Alitas Delivery | A confirmar |
| alitas-matola | Alitas Matola | Seg–Qua 11h–21h; Qui–Dom 11h–22h |
| alitas-jardim | Alitas Jardim | Todos os dias 10h–22h |

`week` utiliza índice 0 para domingo, até 6 para sábado; cada par representa hora de abertura e fecho. `maputoNow` calcula UTC+2 sem horário de verão. Os horários podem estar desconhecidos; não inventar horários para preencher a interface. O mapa interno é ilustrativo, enquanto os links externos encaminham para a localização ou pesquisa da loja. Feriados, disponibilidade extraordinária e stock não são sincronizados em tempo real.

### 07.5 · Invariantes do carrinho

- IDs existentes no catálogo; quantidade inteira positiva, até 20 por produto e até 100 unidades no carrinho.
- O browser agrega entradas duplicadas, limita quantidades e descarta dados inválidos. O servidor rejeita duplicados e pedidos inválidos em vez de aceitar silenciosamente uma cotação diferente.
- `count` soma unidades; `subtotal` soma somente preços confirmados × quantidades; `pending` soma unidades com preço pendente.
- O preço enviado pelo browser nunca é autoridade.
- Alterar o catálogo exige manter coerência com `COMBOS`, imagens, testes e metadados.

## 08 · Backend e contrato HTTP

### 08.1 · Preparação de pedidos

```mermaid
sequenceDiagram
  actor Cliente
  participant UI as CartDrawer
  participant HTTP as POST /api/order/prepare
  participant Rules as order-contract
  participant Data as brand/catalog/hours
  participant WA as WhatsApp
  Cliente->>UI: Adicionar produtos e escolher loja
  Cliente->>UI: Confirmar pedido
  UI->>HTTP: IDs, quantidades, loja, modalidade e dados
  HTTP->>HTTP: Método, origem, JSON, UTF-8 e limite de corpo
  HTTP->>Rules: prepareOrder(input)
  Rules->>Data: Validar e recalcular
  Data-->>Rules: Dados canónicos e horário
  Rules-->>HTTP: Subtotal, pendências, mensagem e URL
  HTTP-->>UI: 200 JSON sem cache ou erro
  Cliente->>UI: Abrir WhatsApp
  UI->>WA: URL com mensagem codificada
  Cliente->>WA: Enviar manualmente
```

O handler é interceptado pelo `src/server.ts` antes de encaminhar as restantes rotas para TanStack Start. Não chama serviço externo, não envia mensagem e não escreve em base de dados. A preparação é repetível sem criar encomendas; a resposta pode mudar com a hora ou revisão do catálogo.

### 08.2 · Pedido

**POST** `/api/order/prepare` · `Content-Type: application/json`

```json
{
  "items": [
    {"id": "mexican-burger", "qty": 2}
  ],
  "storeId": "alitas-jardim",
  "mode": "pickup",
  "name": "Cliente de teste"
}
```

| Campo | Obrigatoriedade / validação |
|---|---|
| items | Array não vazio, IDs conhecidos e únicos; 1–20 unidades por linha, 100 no total |
| storeId | ID de uma das lojas do catálogo |
| mode | `delivery` ou `pickup` |
| name | Obrigatório, máximo 100 caracteres |
| bairro | Obrigatório para delivery, máximo 100 caracteres |
| address | Obrigatório para delivery, máximo 250 caracteres |
| notes | Opcional, máximo 300 caracteres |

As strings são aparadas e quebras de linha/tab são normalizadas. Para pickup, bairro e morada são ignorados na mensagem. O corpo é limitado a 16 KiB e lido por streaming com UTF-8 estrito.

### 08.3 · Resposta

| Campo | Tipo | Semântica |
|---|---|---|
| count | number | Unidades |
| subtotal | number | Subtotal confirmado em MZN |
| pending | number | Unidades ainda sem preço |
| message | string | Texto completo para a loja |
| url | string | `https://wa.me/<número>?text=<mensagem codificada>` |
| storeStatus | string | open / closed / unknown |
| storeLabel | string | Texto do estado comercial |

No exemplo anterior, `count = 2`, `subtotal = 900` e `pending = 0`. A mensagem, o URL codificado e o estado da loja são calculados no momento do pedido. Não são devolvidos ID de encomenda, comprovativo de pagamento ou garantia de entrega.

```bash
curl -fsS https://alitas-mz.vercel.app/api/order/prepare \
  -H 'Content-Type: application/json' \
  --data '{"items":[{"id":"mexican-burger","qty":2}],"storeId":"alitas-jardim","mode":"pickup","name":"Cliente de teste"}'
```

Este comando testa apenas a cotação; não abre nem envia WhatsApp. Não utilizar dados pessoais reais em testes.

### 08.4 · Erros e estados

| HTTP | Significado |
|---:|---|
| 200 | Mensagem preparada, sem aceitação comercial |
| 400 | JSON, UTF-8 ou corpo inválido |
| 403 | Origem não permitida / cross-site |
| 405 | Método não suportado; `Allow: POST` |
| 413 | Corpo superior a 16 KiB |
| 415 | Content-Type ou Content-Encoding não suportado |
| 422 | Violação das regras de negócio |
| 500 | Erro interno durante preparação |

Os erros JSON devolvem `{"error":"mensagem"}`; 405 devolve corpo vazio. O frontend limita a espera a 12 segundos, cancela requisições desactualizadas e invalida a cotação quando o formulário ou carrinho muda. A confirmação não abre WhatsApp automaticamente: há uma segunda acção explícita.

## 09 · Segurança, privacidade e integridade

### 09.1 · Controlos implementados

| Controlo | Localização |
|---|---|
| Validação de preço, quantidade e IDs no servidor | `order-contract.js` / `catalog.js` |
| Validação de método, origem e Sec-Fetch-Site | `order-http.js` |
| Limites de corpo, JSON e UTF-8 | `order-http.js` |
| No-store no checkout | `order-http.js` |
| X-Content-Type-Options: nosniff | `security-headers.js` |
| X-Frame-Options: DENY e frame-ancestors 'none' na produção | `security-headers.js` / `server.ts` |
| CSP base-uri 'self'; object-src 'none' | `security-headers.js` |
| Referrer-Policy strict-origin-when-cross-origin | `security-headers.js` |
| Permissions-Policy: camera, microphone, geolocation, payment desactivados | `security-headers.js` |
| CSRF para server functions do TanStack | `start.ts` |
| Página de erro defensiva para falhas SSR | `server.ts` / `start.ts` |
| QueryClient por instância do router | `router.tsx` |

A excepção de framing aplica-se aos domínios Lovable reconhecidos, para preservar o editor. O endpoint comercial tem validação de origem própria, separada do middleware de server functions. O servidor não exige autenticação porque a operação não cria registos nem executa pagamentos.

### 09.2 · Dados e fronteiras

O site guarda no browser apenas os IDs e quantidades do carrinho e a indicação de ignição vista. O nome, bairro, morada e observações são mantidos no estado do formulário, enviados à API para produzir a mensagem e incluídos no URL WhatsApp. A aplicação não implementa armazenamento desses dados no servidor; o envio ao WhatsApp está sujeito ao serviço externo e à loja.

Não confundir ausência de persistência da aplicação com garantia sobre logs de infraestrutura, browser, plataforma ou serviço de destino. A política CSP é parcial; não há auditoria de intrusão, autenticação, rate limiting distribuído ou WAF específico implementado no código comercial. Não introduzir segredos no repositório nem no bundle público. Não registar payloads pessoais em logs.

## 10 · Performance, SEO e acessibilidade

| Área | Estratégia |
|---|---|
| Carregamento | Fallback SSR útil, experiência client-only e lazy loading |
| CSS | Folhas externas cacheáveis, separadas do módulo JS |
| Media | Imagem principal prioritária; posters e cartões diferidos quando aplicável |
| Movimento | Partículas limitadas, suspensão em separador oculto, redução de efeitos durante overlays |
| Scroll | Lenis desktop; nativo em touch e movimento reduzido |
| Acessibilidade | Semântica, foco visível, Escape, focus trap, inert, aria-pressed, labels e skip link |
| Mobile | Safe areas, scroll-padding, visualViewport e separação das zonas do checkout |
| SEO | pt-MZ, título, descrição, canonical, Open Graph, Twitter Card, JSON-LD Organization/ItemList, robots e sitemap |

Os dados estruturados do menu só apresentam Offer para produtos com preço conhecido. Os links externos de mapas e redes não são rotas internas.

O orçamento automatizado da build Vercel exige módulo de rota abaixo de 60 000 bytes e cada chunk JavaScript abaixo de 160 000 bytes comprimidos com gzip. O script não mede o peso total da página ou o custo de todos os assets.

## 11 · Desenvolvimento local

### 11.1 · Requisitos

- Git e acesso ao repositório privado.
- Node.js 22 (versão utilizada no CI).
- Bun (instalador e executor); manter `bun.lock` e instalação frozen.
- Browser moderno. Chromium para testes de integração.

```bash
git clone https://github.com/edmundokutuzov333/alitas-mz.git
cd alitas-mz
bun install --frozen-lockfile
bun run dev --host 127.0.0.1 --port 4173
```

Abrir `http://127.0.0.1:4173/`. Não é necessário configurar Supabase ou uma chave de API para executar o fluxo actual.

### 11.2 · Comandos disponíveis

| Comando | Resultado |
|---|---|
| `bun run dev` | Servidor de desenvolvimento Vite |
| `bun run build` | Gera release.json e compila a aplicação |
| `bun run build:dev` | Build Vite em modo development (sem script de release) |
| `bun run preview` | Pré-visualização Vite |
| `bun run test` | Vitest em execução única |
| `bun run test:watch` | Vitest watch |
| `bun run lint` | ESLint |
| `bun run format` | Prettier, escreve alterações no disco |

TypeScript tem `strict: true`, `allowJs: true` e `checkJs: false` para preservar os módulos importados. Lint e typecheck integral não são gates actualmente executados no pipeline. A árvore `routeTree.gen.ts` é gerada; nunca editar manualmente.

### 11.3 · Variáveis e configuração

| Variável | Utilização |
|---|---|
| `VERCEL=1` ou `NITRO_PRESET=vercel` | Selecciona o preset Nitro Vercel |
| `VERCEL_GIT_COMMIT_SHA` / `GITHUB_SHA` | Origem da revisão em release.json; aceita SHA hexadecimal de 40 caracteres |
| `ALITAS_TEST_URL` | URL usada por tests/browser.test.mjs |
| `ALITAS_PLAYWRIGHT_DIR` | Directório do Playwright isolado |
| `GITHUB_STEP_SUMMARY` | Destino do resumo Lighthouse em Actions |

Na ausência de SHA válido o release tem `commit: null`. As variáveis do ambiente são configuração, não credenciais. Não adicionar uma chave de serviço Supabase a uma variável pública VITE_*.

## 12 · Build, deploy e CI/CD

```mermaid
flowchart LR
  A["Commit em main"] --> B["Vercel · build"]
  A --> C["quality.yml"]
  C --> D["Contratos + Vitest + builds"]
  C --> E["Chromium local"]
  B --> F["Produção · release.json"]
  A --> G["production-quality.yml"]
  F --> G
  G --> H["SHA + hash assets + API"]
  H --> I["Chromium produção"]
  I --> J["Lighthouse mobile / desktop"]
  J --> K["Reports · GitHub Actions"]
  classDef hot fill:#E6261F,color:#fff,stroke:#FFD400
  classDef yellow fill:#FFD400,color:#0D0C0C,stroke:#E6261F
  class B,F hot
  class H,I,J,K yellow
```

| Configuração | Valor |
|---|---|
| Repositório | edmundokutuzov333/alitas-mz |
| Branch de produção | main |
| Projecto Vercel | kutuzov1/alitas-mz |
| Domínio | https://alitas-mz.vercel.app/ |
| Framework | tanstack-start |
| Install command | bun install --frozen-lockfile |
| Build command | bun run build |
| Output Vercel | .vercel/output/config.json, static/, functions/ |

```bash
# Build de verificação específico Vercel
VERCEL=1 NITRO_PRESET=vercel bun run build
node scripts/check-bundle.mjs

# Verificar versão publicada
curl -fsS https://alitas-mz.vercel.app/release.json
```

O preset padrão da configuração Lovable utiliza Cloudflare; o preset Vercel é seleccionado explicitamente no respectivo ambiente. Não duplicar plugins já fornecidos por `@lovable.dev/vite-tanstack-config`. Não adicionar compressão no servidor/build, pois o hosting já comprime as respostas e a dupla compressão pode danificar o conteúdo.

### 12.1 · Proveniência e integridade

`write-release.mjs` gera `public/release.json`, excluído do Git. `verify-production.mjs` aguarda a revisão exacta, consulta o domínio público, compara SHA-256 de cada ficheiro versionado em public/ com a resposta CDN, verifica HTML e cabeçalhos e testa uma cotação com preço adulterado sem enviar mensagem.

Os workflows são independentes do deploy Git do Vercel: não assumem que uma publicação Ready implica aprovação do CI. Antes de anunciar uma revisão, confirmar ambos os workflows e a revisão pública.

### 12.2 · Lovable e histórico

O site foi originalmente importado de [Emergent](https://alitas-mz.preview.emergentagent.com) e está ligado ao [editor Lovable](https://lovable.dev/projects/15660a5e-2b9b-4528-9c7d-82082c716ced). Os commits na branch conectada sincronizam com o editor. Respeitar [AGENTS.md](AGENTS.md): não reescrever histórico publicado, não usar force push, não editar ficheiros gerados, não introduzir segredos nem modificar migrações geridas pelo Lovable à mão.

## 13 · Testes e evidência

### 13.1 · Matriz de verificação

| Suite | Ficheiros | Cobertura |
|---|---|---|
| Vitest | `src/test/alitas-rules.test.ts`, `app-routing.test.tsx`, `order-integrity.test.ts` | Regras de negócio, rotas e integridade |
| Node | `tests/order.test.mjs` | API, catálogo, HTTP e cotação |
| Node | `tests/assets.test.mjs` | Existência e referências de assets |
| Node | `tests/quality.test.mjs` | Filtros, cabeçalhos, codificação |
| Chromium | `tests/browser.test.mjs` | SSR sem JS, checkout, filtros, persistência, ignição, crédito, geometria e cliques reais |
| Produção | `scripts/verify-production.mjs` | SHA, integridade de assets, HTML, headers e cotação |
| Lighthouse | `scripts/report-lighthouse.mjs` | Performance, acessibilidade, boas práticas e SEO, desktop e mobile |

Cenários de geometria: 320×568, 375×667 com movimento activo, 390×844, 768×1024 e 1440×900; o teste pequeno simula redução adicional da viewport. A suite verifica subtotal, quantidades, lojas, invalidação de cotação, foco após fechar e ausência de efeitos sobre o carrinho.

```bash
bun run test
node --test tests/order.test.mjs tests/assets.test.mjs tests/quality.test.mjs

# Noutro terminal: iniciar o servidor local na porta 4173.
# Instalar Playwright isoladamente, como no CI (não altera bun.lock).
export ALITAS_PLAYWRIGHT_DIR="$(mktemp -d)"
npm install --prefix "$ALITAS_PLAYWRIGHT_DIR" --no-save --package-lock=false playwright@1.56.1
node "$ALITAS_PLAYWRIGHT_DIR/node_modules/playwright/cli.js" install chromium
ALITAS_TEST_URL=http://127.0.0.1:4173 node --test tests/browser.test.mjs
```

Em Linux, podem ser necessárias dependências do sistema (o CI usa `install --with-deps chromium`).

### 13.2 · Última referência funcional antes desta revisão documental

**30 de Novembro de 2026** · commit [`18fd518`](https://github.com/edmundokutuzov333/alitas-mz/commit/18fd5186726243b663624b978ce242954ef2847e).

| Verificação | Resultado |
|---|---:|
| Vitest | 18/18 |
| Node | 10/10 |
| Browser de desenvolvimento | 10/10 |
| Browser de produção | 10/10 |
| Ficheiros públicos comparados com Git | 71 |
| Cotação em produção | Aprovada |
| Build padrão e Vercel | Aprovados |

| Lighthouse 13.6.0 | Mobile | Desktop |
|---|---:|---:|
| Performance | 94 | 100 |
| Accessibility | 100 | 100 |
| Best Practices | 100 | 100 |
| SEO | 100 | 100 |
| LCP | 1,5 s | 0,4 s |
| CLS | 0,124 | 0,028 |
| TBT | 70 ms | 0 ms |

[Execução de qualidade](https://github.com/edmundokutuzov333/alitas-mz/actions/runs/46443470029) · [Execução de produção e Lighthouse](https://github.com/edmundokutuzov333/alitas-mz/actions/runs/46443469979)

> [!NOTE]
> Pontuações de laboratório, não garantias de desempenho em redes e dispositivos reais. O CLS mobile de 0,124 merece atenção, apesar do score global. A meta do pipeline é estritamente superior a 90 nas quatro categorias, em ambas as configurações. Consultar o relatório da revisão mais recente em Actions; os números acima referem-se especificamente à revisão indicada. Não representam uma classificação global do produto nem cobertura de código percentual.

## 14 · Operação e manutenção

### 14.1 · Procedimento de alteração

| Alteração | Local principal | Verificação obrigatória recomendada |
|---|---|---|
| Preço / produto | `data/brand.js` | MENU, COMBOS, assets, contratos, cotação |
| Horário / contacto | `data/brand.js` | storeStatus, links WhatsApp, mapas e confirmação da loja |
| Motion / layout | componentes + experience.css | Full motion, reduced motion, click hit-test, mobile e desktop |
| Checkout | CartContext, CartDrawer, catalog, order-contract, order-http | Testes de preço, quantidades, origem, estados de erro, foco |
| Metadados / domínio | index.tsx, robots, sitemap, auditoria | Canonical, JSON-LD, links e produção |
| Infraestrutura | vite.config.ts, vercel.json, workflows | Builds, release, CDN e relatório Lighthouse |

Manter os IDs de produtos estáveis para preservar carrinhos antigos; não remover assets utilizados; não inferir preços, moradas ou horários. Confirmar com a marca antes de publicar informação comercial.

### 14.2 · Diagnóstico

| Sintoma | Verificação |
|---|---|
| Site antigo após deploy | Comparar release.json com SHA da main, verificar Vercel e cache |
| Imagem ausente | Verificar caminho exacto, capitalização, public/, tests/assets e hash CDN |
| Carrinho não abre ou botão bloqueado | Inspeccionar z-index, stacking context, inert, overlayActive, scroll-padding e elementFromPoint |
| Cotação 422 | Confirmar IDs, quantidades, loja, modalidade e campos obrigatórios |
| Cotação 403 | Verificar origin, Sec-Fetch-Site e domínio |
| Cotação demorada | Conferir rede, logs da função, timeout de 12 s e erros HTTP |
| Movimento intenso | Testar prefers-reduced-motion, pointer coarse e visibilidade |
| Falha de build | Revisar lockfile, preset Nitro, plugins duplicados e output Vercel |
| Falha Lighthouse | Consultar artifact da execução; comparar dispositivo, revisão e métricas |

Para rollback, utilizar um deployment conhecido e aprovado no Vercel se for operacionalmente necessário; reconciliar a main com um novo commit de reversão, nunca reescrever o histórico conectado. Depois de rollback, a auditoria da revisão mais recente poderá falhar por divergência esperada até à reconciliação.

## 15 · Limites actuais e evolução

| Capacidade | Estado actual |
|---|---|
| Catálogo público, filtros, animações e carrinho | Implementado |
| Preparação server-side de mensagem | Implementado |
| Integração WhatsApp | Ligação externa, envio manual |
| Informação comercial completa | Parcial: 9 preços e 2 horários por confirmar |
| Base de dados persistente | Não implementada |
| Administração / autenticação | Não implementada |
| Pagamentos M-Pesa/e-Mola/cartão | Não implementados |
| Stock, disponibilidade por loja, taxas e tracking | Não implementados |
| Testes em smartphones físicos, auditoria de intrusão | Não demonstrados pelos testes automatizados |

Caso a operação evolua para e-commerce transaccional, a proposta técnica é introduzir um projecto Supabase dedicado, migrations versionadas, entidades products/stores/store_inventory/orders/order_items, RLS, autenticação de operadores, cotação server-side, idempotência, gestão de estados, privacidade e integração de pagamentos com reconciliação. **É uma proposta futura, não uma arquitectura já instalada.** Não reutilizar bases de dados de outros negócios. Qualquer introdução de persistência exige decisão comercial, política de retenção e revisão dos contratos/testes.

## 16 · Créditos e referências

- **ALITAS MZ** — identidade e conteúdo comercial da experiência.
- **Oryon Mozambique™** — assinatura de idealização e desenvolvimento apresentada no rodapé.
- Importação original e integração de edição: Lovable / Emergent.
- [Notas de arquitectura](docs/architecture.md) · [Regras de manutenção](AGENTS.md) · [Convenções de rotas](src/routes/README.md) · [Histórico da importação](roadmap.md).
- [TanStack Start](https://tanstack.com/start) · [React](https://react.dev/) · [Vite](https://vite.dev/) · [Nitro](https://nitro.build/) · [Playwright](https://playwright.dev/) · [Vercel](https://vercel.com/docs).

Não existe ficheiro LICENSE no repositório na revisão documentada. Não se presume licença aberta nem autorização de redistribuição dos assets, fontes ou identidade comercial; confirmar direitos antes de reutilizar ou distribuir.

---

<div align="center">
  <img src="public/brand/logo.png" alt="ALITAS" width="110" />
  <p><strong>LAS MEJORES · MAPUTO / MATOLA · DELIVERY ON</strong></p>
  <sub>Idealizado e desenvolvido pela <strong>Oryon Mozambique™</strong></sub>
</div>

### Brand asset provenance
`public/newlogos/` contains the supplied original PNGs, unmodified. `public/brand/` provides byte-identical master aliases and verified lossless responsive derivatives. `src/data/brand-media.json` records dimensions, source hashes and derivatives. `scripts/prepare-brand-media.py` regenerates them; the original artwork is retained in the backup branch `backup/original-logos-2026-12-01`. The browser uses the new assets without replacing the animation engine.

## Device Experience Lab · Google Colab

[![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/edmundokutuzov333/alitas-mz/blob/main/notebooks/Alitas_Device_Experience_Lab.ipynb)

Executar todas as células para instalar os browsers, confirmar a revisão pública, testar oito perfis e exportar os relatórios. Sem pedidos reais. Resultados de laboratório em dispositivos emulados.
