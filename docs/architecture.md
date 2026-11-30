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
