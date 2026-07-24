# Feature: Public Landing Page

## Name
public-landing-page

## What it does
Substitui a tela de login inicial na raiz do domínio (`/`) por uma landing page comercial premium em modo claro. Move a tela de login para `/login` e implementa um sistema de proteção de rotas inteligente: usuários não autenticados são redirecionados para o login ao tentar acessar áreas privadas, enquanto usuários autenticados mas sem assinatura/acesso ativo são direcionados a uma tela de "Acesso Pendente".

## Why we need it
A primeira impressão do produto não pode ser um formulário de login isolado. Para focar em vendas e conversão de donos de restaurantes e agências de delivery, precisamos de uma vitrine comercial que explique o valor do produto antes de exigir a criação de conta ou login. Além disso, precisamos gerenciar corretamente os fluxos de acesso com base no status da conta do cliente (trial, ativo, inativo, pendente).

## Acceptance Criteria
- Acesso à rota `/` exibe a nova landing page comercial.
- A tela de login existente funciona na rota `/login`.
- A landing page possui as seguintes seções implementadas com design premium (modo claro):
  - Header fixo com links e CTAs ("Entrar", "Solicitar demonstração").
  - Hero section comercial.
  - Benefícios (visão consolidada, alertas, etc).
  - Dores do cliente ("Quem opera mais de uma loja sabe o caos").
  - Visão geral do produto.
  - Insights via WhatsApp / Alertas.
  - Público-alvo.
  - Passo a passo ("Como funciona").
  - Planos comerciais (podem ter dados mockados inicialmente).
  - CTA Final.
  - Footer comercial.
- Lógica de acesso (Middleware/Contexto):
  - Protege as rotas internas (`/dashboard`, `/analises`, etc).
  - Se autenticado e "ativo"/"trial" -> acesso liberado.
  - Se autenticado e status não compatível -> redireciona para `/acesso-pendente`.
  - Redireciona usuários autenticados e ativos de `/login` ou `/` para o `/dashboard`.

## Related
- [Project Intent](project-intent.md)
- [Decision: Public Landing Page](../decisions/003-public-landing-page.md)
