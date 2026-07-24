# Feature: Team, Client Status and Analysis Filters

## Name
team-client-status-and-analysis-filters

## What it does
Padroniza os status de equipe e clientes e corrige os fluxos de cadastro/edição, além de tornar os filtros de loja e período efetivos em todas as páginas de análise.

## Why we need it
- Evita inconsistências de regra de negócio entre telas.
- Garante que ações visíveis (novo cliente, editar membro) realmente funcionem.
- Dá confiabilidade aos dashboards quando filtros são aplicados.

## Acceptance Criteria
- Gestão de equipe permite informar função do membro e status ativo/desativado na empresa.
- Gestão de clientes usa somente status ativo/desativado.
- Botão "Novo Cliente" funciona e persiste em estado local da tela.
- Página Análises > Clientes mostra status de saúde da base: Bom, Atenção e Alto risco.
- Filtros de loja e período alteram os dados exibidos em:
  - Visão Geral
  - Vendas
  - Operação
  - Funil
  - Clientes
  - Marketing
  - Ranking
- Sem erro de hidratação ou quebra de renderização nas telas alteradas.

## Related
- [Project Intent](project-intent.md)
- [Decision: Team, Client Status and Analysis Filters](../decisions/001-team-client-status-and-analysis-filters.md)
