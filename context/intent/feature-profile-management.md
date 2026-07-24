# Feature: Profile Management

## Name
profile-management

## What it does
Substitui os dados estáticos (mockados) da tela "Meu Perfil" por dados reais do usuário autenticado, buscando informações do Supabase Auth e da tabela `profiles`. Garante que qualquer usuário que fizer login veja seus próprios dados, e que as alterações feitas no formulário sejam persistidas corretamente no banco.

## Why we need it
- A tela de perfil exibe "João Silva" e dados hardcoded independentemente de quem está logado.
- Cada usuário deve visualizar e editar apenas o próprio perfil.
- Os dados do usuário autenticado já existem no Supabase Auth e na tabela `profiles`, mas a tela não os consome.
- O botão "Salvar Alterações" não persiste nada no banco.

## Acceptance Criteria
- Ao acessar "Meu Perfil", os dados exibidos são do usuário autenticado (não mockados).
- Campos carregados: nome completo, e-mail, telefone, cargo/role, empresa/organização atual, localização, biografia e avatar.
- Campos sem valor no banco aparecem vazios com placeholder, nunca com dados falsos.
- Se o usuário não tiver registro em `profiles`, ele é criado automaticamente ao acessar a página.
- O botão "Salvar Alterações" persiste as alterações em `profiles` e exibe feedback de sucesso/erro.
- Após salvar, os dados da tela e do contexto global de auth são atualizados.
- Um usuário não consegue ver ou editar o perfil de outro usuário (garantido via RLS).
- Estado de loading visível enquanto os dados são carregados.

## Related
- [Project Intent](project-intent.md)
- [Decision: Profile Management](../decisions/002-profile-management.md)
