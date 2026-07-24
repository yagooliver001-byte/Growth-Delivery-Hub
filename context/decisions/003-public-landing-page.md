# ADR 003: Public Landing Page & Route Protection

## Status
Accepted

## Context
A aplicação Growth Delivery Hub atualmente direciona os usuários diretamente para a tela de login na raiz `/`. Para escalar as vendas do produto para donos de restaurantes e agências de delivery, é essencial ter uma apresentação comercial inicial ("vitrine") antes de exigir o login. Além disso, a aplicação não gerencia adequadamente o acesso de usuários baseando-se no status financeiro/administrativo da sua organização (ex: usuários com assinatura pendente ou bloqueada acessando a plataforma completa).

## Decision
1. **Estrutura de Rotas:** 
   - Utilizar Route Groups do Next.js App Router para separar a camada pública `(public)` da camada autenticada `(dashboard)` e `(auth)`.
   - Criar `app/(public)/page.tsx` para hospedar a nova Landing Page comercial, com seu próprio layout (tema claro, header público).
   - Mover a lógica atual de login de `app/page.tsx` para `app/(auth)/login/page.tsx`.
   - Criar a rota `app/(auth)/acesso-pendente/page.tsx` para exibir a mensagem de status da conta.
2. **Proteção de Rotas:**
   - Ampliar o `middleware.ts` do Supabase para reforçar a proteção de rotas privadas.
   - Refinar a lógica de redirecionamento no nível do cliente (nos providers ou layouts da área protegida) e/ou no servidor, verificando o campo `status` da organização atual.
   - Regra: se status = 'active' ou 'trial', permite acesso. Caso contrário, redireciona para `/acesso-pendente`.
3. **Componentização:**
   - Criar os componentes da landing page em uma pasta dedicada `components/landing-page/` para manter a organização, abstraindo seções como Hero, Benefícios, Planos, etc.

## Rationale
- O uso de Route Groups no Next.js garante que a landing page não herde os layouts complexos da área autenticada (ex: Sidebar, configurações de tema escuro obrigatório), mantendo um tempo de carregamento otimizado.
- O Middleware do Next.js é a solução mais segura e de melhor performance para prevenir o acesso a páginas restritas e lidar com o redirecionamento baseado no status de autenticação (evitando o flash de conteúdo protegido).
- Uma Landing Page componentizada permite que partes dela possam ser reaproveitadas (como a de preços/planos) em outras áreas do sistema, ou mantidas separadamente pelas equipes de marketing.

## Alternatives Considered
- **Exibir a Landing Page na rota base e o login em um Modal:** Rejeitado pois a rota de `/login` dedicada facilita o compartilhamento de links e integrações de single sign-on, sendo uma prática mais comum para aplicativos SaaS.
- **Redirecionamento apenas Client-side via useEffect:** Rejeitado devido à má experiência do usuário, onde a tela restrita carrega momentaneamente antes de piscar e redirecionar para a página correta. O uso de Middleware e verificação de Server Components é superior.

## Related
- [Project Intent](../intent/project-intent.md)
- [Feature: Public Landing Page](../intent/feature-public-landing-page.md)
