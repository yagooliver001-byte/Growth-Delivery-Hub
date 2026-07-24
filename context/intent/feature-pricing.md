# Feature: Pricing Page & Self-Service Onboarding

## Name
pricing-page

## What it does
Adiciona uma página de preços (Pricing Page) moderna e interativa que permite a seleção de planos (Starter, Growth, Enterprise). Implementa o fluxo de onboarding self-service: se o usuário não estiver logado, ele é redirecionado para o cadastro; se estiver logado, uma nova organização é criada automaticamente vinculada ao plano escolhido.

## Why we need it
Atualmente, as organizações são criadas apenas via painel Super Admin. Para escalar as vendas do Growth Delivery Hub como um SaaS, é essencial permitir que os próprios clientes (restaurantes e agências) escolham um plano e criem suas organizações de forma autônoma.

## Acceptance Criteria
- Componente `components/ui/pricing.tsx` criado com design premium (modo escuro, estilo SaaS).
- 3 planos exibidos: Starter, Growth, Enterprise, com cópia focada em delivery.
- Redirecionamento dinâmico:
  - Não autenticado -> `/signup` (passando o plano via query param se necessário).
  - Autenticado -> Cria organização e redireciona para `/dashboard`.
- Integração real com o banco de dados (tabelas `organizations`, `organization_users`).
- O plano "Growth" deve ser destacado (popular).
- Animações suaves implementadas com Framer Motion.

## Related
- [Project Intent](project-intent.md)
- [Decision: Pricing Implementation](../decisions/004-pricing.md)
