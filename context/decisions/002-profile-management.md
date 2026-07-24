# ADR 002: Profile Management

## Status
Accepted

## Context
A tela "Meu Perfil" exibe dados hardcoded ("João Silva", "joao@growthdelivery.com", etc.) para todos os usuários. O projeto já possui integração com Supabase Auth e uma tabela `profiles` básica (campos: id, updated_at, full_name, avatar_url, role). A tabela `profiles` precisa ser estendida com os campos faltantes e as políticas RLS precisam ser configuradas para permitir que o usuário autenticado edite o próprio registro.

## Decision
- Estender a tabela `profiles` com as colunas: `phone`, `bio`, `location`, `organization_id`.
- Configurar políticas RLS na tabela `profiles`:
  - SELECT: o usuário pode ler apenas seu próprio registro.
  - UPDATE: o usuário pode atualizar apenas seu próprio registro.
  - INSERT: o sistema permite inserção automática via trigger ou a partir do client quando o registro não existir.
- Reescrever a página `sistema/perfil/page.tsx` para:
  - Usar o hook `useAuth()` para obter o usuário autenticado e o perfil atual.
  - Buscar dados complementares diretamente do Supabase client caso o contexto de auth não os contenha.
  - Criar automaticamente um registro em `profiles` (upsert) se ainda não existir.
  - Persistir as alterações via `supabase.from('profiles').update()` ao clicar em "Salvar".
  - Atualizar o contexto global de auth chamando `refreshProfile()` após o salvamento.
- O e-mail é exibido como somente leitura (vem do Supabase Auth, não da tabela profiles).
- O `role`/cargo é exibido como somente leitura (campo controlado pelo sistema).

## Rationale
- Reutiliza o contexto de autenticação já existente (`useAuth`) para evitar chamadas duplicadas ao Supabase.
- O `upsert` na página garante que usuários sem registro em `profiles` tenham um criado automaticamente, sem necessidade de trigger adicional no banco.
- Manter o e-mail como read-only é a abordagem mais segura (alteração de e-mail exige fluxo de confirmação via Supabase Auth, fora do escopo desta feature).
- Mudanças incrementais: mantém o layout atual e apenas substitui a fonte de dados.

## Alternatives Considered
1. **Usar um trigger no banco para criar o profile automaticamente no signup**  
   Considerado, mas a tabela `profiles` já existe e o trigger atual pode ter sido removido em sessão anterior. O upsert na página é mais confiável e não depende de infraestrutura de banco.

2. **Criar um hook separado `useProfile`**  
   Descartado para não criar nova camada de abstração desnecessária, pois o `useAuth` já expõe o `profile` e o `refreshProfile`.

3. **Usar Server Actions para leitura e escrita do perfil**  
   Descartado para manter consistência com o padrão client-side já adotado nas telas de gestão e evitar complexidade adicional na camada de servidor.

## Related
- [Project Intent](../intent/project-intent.md)
- [Feature: Profile Management](../intent/feature-profile-management.md)
