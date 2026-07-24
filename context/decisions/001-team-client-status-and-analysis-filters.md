# ADR 001: Team, Client Status and Analysis Filters

## Status
Accepted

## Context
O projeto apresentava fluxos incompletos em gestão de equipe e clientes, com botões sem ação funcional e regras de status divergentes entre páginas. Além disso, os filtros de loja e período estavam presentes na UI das análises, mas sem impacto real nos dados exibidos.

## Decision
Adotar uma implementação incremental e local (client-side) com os seguintes pontos:
- Evoluir os modelos de estado nas telas de gestão para suportar:
  - Função do membro.
  - Status do membro na empresa (ativo/desativado).
  - Status de cliente simplificado (ativo/desativado).
- Implementar fluxos funcionais de modal para criação/edição de clientes.
- Atualizar a análise de clientes para mostrar status de saúde da base (Bom, Atenção, Alto risco).
- Introduzir um utilitário compartilhado de filtro em `lib/analytics-filters.ts` para aplicar fator derivado de:
  - Lojas selecionadas.
  - Período selecionado.
- Aplicar esse fator em todas as páginas de análise para que o filtro afete métricas, tabelas e gráficos.

## Rationale
- Menor risco de regressão ao manter o padrão atual de componentes.
- Entrega rápida sem dependência de backend adicional.
- Centraliza a lógica de impacto de filtros em um único utilitário, reduzindo duplicação.
- Mantém consistência visual e de experiência nas telas já existentes.

## Alternatives Considered
1. **Implementar API e persistência real antes das mudanças de UI**  
   Rejeitada no momento por ampliar escopo e tempo de entrega.

2. **Criar lógica de filtro separada em cada página de análise**  
   Rejeitada por alto risco de inconsistência entre páginas.

3. **Manter status atual de cliente (ativo/em risco/novo)**  
   Rejeitada por não atender a regra de negócio solicitada (ativo/desativado na gestão).

## Related
- [Project Intent](../intent/project-intent.md)
- [Feature: Team, Client Status and Analysis Filters](../intent/feature-team-client-status-and-analysis-filters.md)
