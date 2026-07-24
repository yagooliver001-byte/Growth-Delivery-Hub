# Changelog

## 2026-04-25

### Added
- Context Mesh files para correção de bug de escala e descoberta de organização:
  - `context/intent/bug-catalog-and-org-discovery.md`
  - `context/decisions/005-fix-catalog-rls-and-schema.md`
- Otimização de sincronização iFood em paralelo (Suporte a 1000+ lojas).
- Novas tabelas de catálogo (`catalog_categories`, `catalog_items`) com RLS.

## 2026-04-23

### Added
- Context Mesh files para feature `public-landing-page`:
  - `context/intent/feature-public-landing-page.md`
  - `context/decisions/003-public-landing-page.md`

- Context Mesh files para feature `profile-management`:
  - `context/intent/feature-profile-management.md`
  - `context/decisions/002-profile-management.md`
- Colunas `phone`, `bio`, `location`, `organization_id` adicionadas à tabela `profiles` via migration.
- Políticas RLS para leitura e edição do próprio perfil.
- Tela "Meu Perfil" reescrita para consumir dados reais do usuário autenticado via Supabase.
- Criação automática de registro em `profiles` (upsert) ao acessar a tela sem registro existente.
- Feedback de sucesso/erro ao salvar alterações no perfil.
- Sincronização do contexto global de auth após salvamento (`refreshProfile`).


## 2026-04-20

### Added
- Context Mesh base files:
  - `context/intent/project-intent.md`
  - `context/intent/feature-team-client-status-and-analysis-filters.md`
  - `context/decisions/001-team-client-status-and-analysis-filters.md`
- Utility `lib/analytics-filters.ts` para aplicar impacto dos filtros de loja/período.
- Fluxo funcional de modal para cadastro/edição de clientes na gestão.
- Campos de função e status ativo/desativado na gestão de equipe.

### Changed
- Gestão de clientes passou a usar status apenas `Ativo` e `Desativado`.
- Análises > Clientes agora apresenta saúde da base em `Bom`, `Atenção` e `Alto risco`.
- Filtros de loja e período passaram a afetar os dados em:
  - Visão Geral
  - Vendas
  - Operação
  - Funil
  - Clientes
  - Marketing
  - Ranking
