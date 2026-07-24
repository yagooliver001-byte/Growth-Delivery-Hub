# AGENTS

## Feature-Specific Context

### team-client-status-and-analysis-filters
- Scope:
  - Gestão de equipe: função do membro + status ativo/desativado na empresa.
  - Gestão de clientes: novo cliente funcional + status apenas ativo/desativado.
  - Análises > Clientes: status de saúde da base (Bom, Atenção, Alto risco).
  - Filtros de loja/período aplicados em todas as páginas de análise.
- Primary artifacts:
  - `context/intent/feature-team-client-status-and-analysis-filters.md`
  - `context/decisions/001-team-client-status-and-analysis-filters.md`
- Execution guardrail:
  - Manter mudanças incrementais, sem reestruturação ampla de arquitetura.

### profile-management
- Scope:
  - Tela "Meu Perfil" (`app/(dashboard)/sistema/perfil/page.tsx`): remover mocks e consumir dados reais.
  - Tabela `profiles` no Supabase: estender com phone, bio, location, organization_id e configurar RLS.
  - Auth context (`lib/auth-context.tsx`): expõe profile e refreshProfile usados pela tela.
- Primary artifacts:
  - `context/intent/feature-profile-management.md`
  - `context/decisions/002-profile-management.md`
- Execution guardrail:
  - E-mail e role são somente leitura (não editáveis pelo usuário via UI).
  - Usar upsert no Supabase para criação automática do registro de perfil.
  - Não alterar a estrutura do auth-context, apenas consumir o que já expõe.

### public-landing-page
- Scope:
  - Nova landing page comercial em `app/(public)/page.tsx` substituindo o login na raiz `/`.
  - Mover login para `app/(auth)/login/page.tsx`.
  - Nova tela de acesso pendente em `app/(auth)/acesso-pendente/page.tsx`.
  - Reforço de proteção de rotas privadas no `middleware.ts` e/ou validação no cliente (status da organização).
- Primary artifacts:
  - `context/intent/feature-public-landing-page.md`
  - `context/decisions/003-public-landing-page.md`
- Execution guardrail:
  - A landing page deve usar o tema claro.
  - Não quebrar rotas do dashboard/sistema existente.
  - Garantir redirecionamentos corretos baseados no status da organização e estado de autenticação.
