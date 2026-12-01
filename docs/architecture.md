# Alitas MZ — arquitectura comercial

O catálogo versionado é a fonte única de verdade actual. O browser guarda apenas identificadores e quantidades; a API POST /api/order/prepare recalcula preços e valida produtos, loja, modalidade e dados do cliente. O resultado é um rascunho WhatsApp, não uma encomenda aceite. Não são guardados dados pessoais no servidor. A loja confirma disponibilidade, taxa de entrega e preço final.

## Contratos
- Quantidade inteira 1–20 por produto, máximo 100 unidades.
- Produtos sem preço têm valor pendente, nunca são apresentados como gratuitos.
- Sem criação de encomendas, cobrança, contas ou persistência de dados pessoais.
- A API não precisa de chaves nem de privilégios de base de dados.
- Para gestão dinâmica, criar um projecto Supabase dedicado e migrar catálogo/lojas com RLS, políticas de administração, migrações e testes. Nunca reutilizar bases de dados de outros negócios.

## Verificação
Usar Bun com o lockfile: bun install --frozen-lockfile; bun run test; bun run build.
Validar o fluxo real do checkout na aplicação publicada antes de anunciar pedidos operacionais.

## Release quality and provenance
The route styles are emitted as cacheable CSS rather than serialized into the route JS and SSR body. The production build emits a public release.json with a Git commit SHA (only when supplied by Vercel or CI) and no secrets. The quality gates validate the public assets and compressed bundle budget. Menu price/spice filtering never invents prices; pending products remain pending. The stateless checkout still does not store orders or execute payments. Security headers apply to the application server and checkout, not a claim of full CSP or a penetration test.

The production audit is separate from local CI. It requires an exact deployed SHA, checks every tracked public asset byte-for-byte against Git, runs the same real-browser flow against the public domain, and captures mobile/desktop Lighthouse reports. The explicit Lighthouse target is strictly above 90 in all four measured categories. It does not rate creative quality or replace manual device tests. Lovable preview domains retain their existing ability to embed the site.

## Checkout interaction and stacking
A full-motion 375×667 regression reproduced the Add Mexican Burger click being intercepted by the mobile dock and fixed header. Native touch scrolling, scroll-safe insets, position-only product layout animation and explicit layer ownership address the obstruction. Product notifications use one replaceable entry below navigation; flight effects stop when a dialog opens. Checkout retains its modal lock until exit animation completes and adapts to the visual viewport, with independent scrolling and focus restoration. Tests cover real hit-testing, multiple items, quantities, store selection, quote invalidation and small/landscape viewports without sending an actual order.

## Performance and media delivery
Original media is preserved. scripts/generate-media.py builds versioned WebP derivatives from public/assets, with lossless visible compositing for PNGs and at least 35 dB PSNR for photos at the delivered dimensions. The browser selects one appropriate width via srcset/sizes; the original remains available for wider or ineligible images. The manifest records source SHA-256, dimensions, bytes and quality; tests reject stale derivatives. Generate deliberately through the manual media workflow or local Python 3.12 + Pillow 11.3.0. Runtime performance uses one active combo layout, desktop-only lazy Lenis, offscreen/hidden animation suspension, bounded canvas buffers and cached particle gradients. Original animation choreography remains available when visible. Flight/bump state is isolated from catalogue actions.

## Intensive session stability
Navigation uses a modal-active flag separate from the open intent; the mobile dialog is a sibling of the fixed blurred header (not contained by its backdrop-filter), releases scroll/focus only after exit, and closes when entering desktop width. Menu items leaving the filtered layout are inert. Cart overlay state is isolated from quantity changes. Marquee RAF subscriptions stop outside visible sections or while covered, and audio nodes disconnect after playback. Stress tests record actual browser frame intervals, long tasks, heap samples, repeat cart/quote operations, breakpoint navigation and network recovery. The measurements are laboratory observations, not a field INP or a guaranteed frame rate.

## Launch hardening
The interactive route is isolated by a recoverable React error boundary, retaining the server-rendered menu and store contacts on chunk/render failure. Failed SSR module initialization is retryable. Scroll indicator, combo bar and glare use transforms instead of layout-affecting properties; navigation/step thresholds only update React when their discrete value changes. Animated hints pause when offscreen. Source-hash responsive media is cached for one day (derivative encoder settings may change); release metadata is not cached. Unknown store hours are never presented as confirmed closure.

Launch validation runs Chromium, Firefox and WebKit against production, repeating checkout including delivery and network recovery, breakpoint navigation, reload and failed interactive chunk fallback. These are emulated browser tests, not physical-device certification.

Checkout option cards use scoped, unlayered CSS to avoid the imported global button reset. The two-column grid collapses when the actual content width cannot accommodate two 150px tracks; equal-size cards, 10–15px padding and minimum touch targets are validated in the browser geometry tests.

## Supplied brand artwork
The three PNG masters in `public/newlogos/` are retained without byte changes. ASCII aliases in `public/brand/` share identical Git blobs. The separate brand manifest uses lossless WebP derivatives at native display widths, verified for alpha and composited pixel equality on white and black after resizing. The favicon uses the supplied star emblem contained in transparent square PNGs. The existing full-motion ignition assembly, flash, springs, particles, sound and timings remain; its completed mark resolves to the supplied logo. Footer shine masks use the actual selected image URL; Halal retains ring, rotation, glow and shine. Legacy assets remain available for rollback. Git file enumeration is NUL-delimited to support Unicode filenames.
