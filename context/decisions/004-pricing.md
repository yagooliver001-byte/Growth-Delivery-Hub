# ADR 004: Pricing Page & Self-Service Onboarding

## Status
Accepted

## Context
O sistema atualmente depende da intervenção de um Super Admin para criar novas organizações (`admin-actions.ts`). Para viabilizar um modelo de crescimento self-service, precisamos de uma página de preços (Pricing Page) voltada para restaurantes e agências de delivery, onde os próprios clientes possam escolher um plano (Starter, Growth, Enterprise) e criar sua organização.

## Decision
1. **Componentização:** Implementar a UI em `components/ui/pricing.tsx` e integrar no layout público (como a seção "Planos" da Landing Page ou uma página dedicada `/planos`). Usaremos Framer Motion para animações premium e o padrão de design escuro ("dark premium SaaS style").
2. **Server Action:** Criar uma nova Server Action (`app/(public)/pricing-actions.ts` ou similar) que lidará com a lógica de backend.
3. **Lógica de Banco de Dados:**
   - Em vez de usar a sintaxe genérica sugerida (`owner_id`, `plan`), utilizaremos a estrutura multi-tenant existente:
     - Inserir na tabela `organizations`.
     - Inserir na tabela `organization_users` (com a role `owner`).
   - Se o usuário não tiver sessão, será redirecionado para `/signup`. Após o registro, idealmente o fluxo deve ser continuado.
4. **Controle de Acesso por Plano:** A proteção de features no futuro será baseada nos limites de cada plano (via tabela `organization_features` ou lógicas no cliente baseadas no plano vinculado à organização).

## Rationale
- Reutilizar a arquitetura multi-tenant já existente (`organizations` e `organization_users`) garante consistência e evita retrabalho.
- Ter Server Actions separadas para ações de usuário final (self-service) em vez de reutilizar as actions de Super Admin garante que não exporemos APIs privilegiadas, e não precisaremos da Service Role Key para ações que o próprio usuário pode fazer via RLS (desde que o RLS permita inserção na tabela `organizations` e `organization_users`).
  - *Nota:* Atualmente a tabela `organizations` possui RLS. Se o RLS não permitir inserção direta, precisaremos usar a Service Role na Server Action temporariamente, ou criar uma política de inserção. Optaremos pela Server Action com privilégios para garantir que o onboarding funcione perfeitamente.

## Alternatives Considered
- **Criar tabelas específicas para assinaturas agora:** Rejeitado para o MVP. Manteremos os planos inicialmente simples (inserindo a string do plano ou associando a um `plan_id` se existirem na tabela `plans`) e o mock de pagamento para agilizar o lançamento.
- **Client-side Supabase Insert:** Rejeitado por motivos de segurança e para facilitar a orquestração (inserir organização + inserir owner em uma transação lógica).

## Related
- [Project Intent](../intent/project-intent.md)
- [Feature: Pricing Page](../intent/feature-pricing.md)
