import type {
  CatalogItem,
  CatalogPillarScore,
  CatalogProblem,
  CatalogSuggestion,
  CatalogPriorityAction,
  CatalogScore,
  StrategicItemType,
} from '@/lib/catalog/types'

type ItemInput = Pick<
  CatalogItem,
  'name' | 'description' | 'price' | 'imageUrl' | 'complements' | 'strategicType' | 'tags'
>

function scoreFromLength(value: string, min: number, max: number, maxScore: number) {
  const len = value.trim().length
  if (len <= min) return Math.round(maxScore * 0.35)
  if (len >= max) return maxScore
  return Math.round((len / max) * maxScore)
}

function getScoreStatus(overall: number): CatalogScore['status'] {
  if (overall < 50) return 'Ruim'
  if (overall < 70) return 'Precisa melhorar'
  if (overall < 85) return 'Bom'
  return 'Excelente'
}

function strategicTypeBonus(type: StrategicItemType) {
  switch (type) {
    case 'combo':
      return 18
    case 'upsell':
      return 16
    case 'lucro':
      return 15
    case 'ancora':
      return 13
    case 'isca':
      return 11
    default:
      return 10
  }
}

export function computeCatalogInsights(input: ItemInput): Pick<CatalogItem, 'score' | 'problems' | 'suggestions' | 'priorityActions' | 'strengths' | 'weaknesses'> {
  const pillarScores: CatalogPillarScore[] = []
  const problems: CatalogProblem[] = []
  const suggestions: CatalogSuggestion[] = []
  const strengths: string[] = []
  const weaknesses: string[] = []

  const nameScore = scoreFromLength(input.name, 12, 38, 12)
  pillarScores.push({
    key: 'name',
    label: 'Nomenclatura',
    score: nameScore,
    maxScore: 12,
    problemsCount: nameScore < 8 ? 1 : 0,
    suggestionsCount: nameScore < 10 ? 1 : 0,
  })
  if (nameScore < 8) {
    problems.push({
      id: 'name-generic',
      pillar: 'name',
      title: 'Nome genérico',
      description: 'O nome não destaca diferenciais ou palavra-chave de busca.',
    })
    suggestions.push({
      id: 'name-upgrade',
      pillar: 'name',
      title: 'Melhorar nome comercial',
      action: 'Inclua ingrediente principal + diferencial do prato para aumentar clareza e busca.',
    })
    weaknesses.push('Nomenclatura pouco estratégica.')
  } else {
    strengths.push('Nome com boa clareza comercial.')
  }

  const descScore = scoreFromLength(input.description, 45, 180, 14)
  pillarScores.push({
    key: 'description',
    label: 'Descrição',
    score: descScore,
    maxScore: 14,
    problemsCount: descScore < 8 ? 1 : 0,
    suggestionsCount: descScore < 11 ? 1 : 0,
  })
  if (descScore < 8) {
    problems.push({
      id: 'desc-weak',
      pillar: 'description',
      title: 'Descrição pouco persuasiva',
      description: 'Faltam benefícios, textura, sabor e gatilhos de decisão.',
    })
    suggestions.push({
      id: 'desc-rewrite',
      pillar: 'description',
      title: 'Reescrever descrição',
      action: 'Use linguagem sensorial e destaque diferenciais e tamanho da porção.',
    })
    weaknesses.push('Descrição fraca para conversão.')
  } else {
    strengths.push('Descrição contribui para decisão de compra.')
  }

  const hasImage = Boolean(input.imageUrl && input.imageUrl.trim())
  const photoScore = hasImage ? 12 : 3
  pillarScores.push({
    key: 'photo',
    label: 'Imagem',
    score: photoScore,
    maxScore: 12,
    problemsCount: hasImage ? 0 : 1,
    suggestionsCount: hasImage ? 0 : 1,
  })
  if (!hasImage) {
    problems.push({
      id: 'photo-missing',
      pillar: 'photo',
      title: 'Item sem foto',
      description: 'Ausência de imagem reduz fortemente o potencial de conversão.',
    })
    suggestions.push({
      id: 'photo-add',
      pillar: 'photo',
      title: 'Adicionar foto profissional',
      action: 'Use foto em 45 graus, com boa iluminação e foco no prato.',
    })
    weaknesses.push('Sem imagem do item.')
  } else {
    strengths.push('Imagem presente para apoio visual.')
  }

  const priceScore = input.price >= 15 && input.price <= 120 ? 12 : 7
  pillarScores.push({
    key: 'price',
    label: 'Preço',
    score: priceScore,
    maxScore: 12,
    problemsCount: priceScore < 9 ? 1 : 0,
    suggestionsCount: priceScore < 11 ? 1 : 0,
  })
  if (priceScore < 9) {
    problems.push({
      id: 'price-misaligned',
      pillar: 'price',
      title: 'Preço desalinhado',
      description: 'Preço fora da faixa competitiva para o tipo de item.',
    })
    suggestions.push({
      id: 'price-review',
      pillar: 'price',
      title: 'Revisar preço',
      action: 'Ajuste a precificação usando benchmark de categoria e margem alvo.',
    })
    weaknesses.push('Preço com baixa competitividade.')
  } else {
    strengths.push('Preço competitivo para a proposta.')
  }

  const complementsScore = Math.min(12, 4 + input.complements.length * 2)
  pillarScores.push({
    key: 'complements',
    label: 'Complementos / Upsell',
    score: complementsScore,
    maxScore: 12,
    problemsCount: complementsScore < 8 ? 1 : 0,
    suggestionsCount: complementsScore < 10 ? 1 : 0,
  })
  if (complementsScore < 8) {
    problems.push({
      id: 'complements-weak',
      pillar: 'complements',
      title: 'Complementos fracos',
      description: 'Poucas opções de adicionais, upgrade ou bundles.',
    })
    suggestions.push({
      id: 'complements-upgrade',
      pillar: 'complements',
      title: 'Expandir complementos',
      action: 'Inclua bebida, sobremesa, extra premium e opção combo.',
    })
    weaknesses.push('Upsell pouco explorado.')
  } else {
    strengths.push('Complementos favorecem ticket médio.')
  }

  const positioningScore = strategicTypeBonus(input.strategicType)
  pillarScores.push({
    key: 'positioning',
    label: 'Posicionamento Comercial',
    score: positioningScore,
    maxScore: 18,
    problemsCount: positioningScore < 12 ? 1 : 0,
    suggestionsCount: positioningScore < 14 ? 1 : 0,
  })
  if (positioningScore < 12) {
    suggestions.push({
      id: 'positioning-review',
      pillar: 'positioning',
      title: 'Ajustar tipo estratégico',
      action: 'Reclassifique o item como lucro, upsell ou combo conforme objetivo de margem.',
    })
  }

  const clarityScore = Math.min(10, 4 + input.tags.length * 2)
  pillarScores.push({
    key: 'offerClarity',
    label: 'Clareza da Oferta',
    score: clarityScore,
    maxScore: 10,
    problemsCount: clarityScore < 6 ? 1 : 0,
    suggestionsCount: clarityScore < 8 ? 1 : 0,
  })
  if (clarityScore < 6) {
    suggestions.push({
      id: 'clarity-tags',
      pillar: 'offerClarity',
      title: 'Adicionar tags estratégicas',
      action: 'Adicione tags como artesanal, favorito, premium ou mais vendido.',
    })
  }

  const hasTicketDriver =
    input.strategicType === 'combo' ||
    input.strategicType === 'upsell' ||
    input.complements.some((item) => item.type === 'upsell' || item.type === 'combo')
  const ticketScore = hasTicketDriver ? 10 : 4
  pillarScores.push({
    key: 'ticketPotential',
    label: 'Potencial de Ticket Médio',
    score: ticketScore,
    maxScore: 10,
    problemsCount: hasTicketDriver ? 0 : 1,
    suggestionsCount: hasTicketDriver ? 0 : 1,
  })
  if (!hasTicketDriver) {
    problems.push({
      id: 'ticket-low',
      pillar: 'ticketPotential',
      title: 'Baixo potencial de ticket',
      description: 'O item não possui alavancas de aumento de ticket médio.',
    })
    suggestions.push({
      id: 'ticket-add-ons',
      pillar: 'ticketPotential',
      title: 'Criar estratégia de ticket',
      action: 'Inclua opção de upgrade, combo e adicionais premium.',
    })
    weaknesses.push('Não favorece crescimento de ticket médio.')
  } else {
    strengths.push('Contribui para aumento de ticket médio.')
  }

  const overall = Math.min(
    100,
    pillarScores.reduce((acc, pillar) => acc + pillar.score, 0),
  )
  const status = getScoreStatus(overall)
  const summary = `Este item está em nível "${status}" com score ${overall}/100. Principais alavancas: ${weaknesses[0] ?? 'manter consistência dos pilares mais fortes'}.`

  const priorityActions: CatalogPriorityAction[] = problems.map((problem, index) => ({
    id: `priority-${index + 1}`,
    priority: index === 0 ? 'high' : index < 3 ? 'medium' : 'low',
    category: pillarScores.find((pillar) => pillar.key === problem.pillar)?.label ?? 'Geral',
    problem: problem.description,
    suggestion: suggestions.find((item) => item.pillar === problem.pillar)?.action ?? 'Revisar item',
    estimatedImpact: index === 0 ? 'Alto impacto em conversão' : 'Impacto moderado em performance',
    resolved: false,
  }))

  const score: CatalogScore = {
    overall,
    status,
    summary,
    pillarScores,
  }

  return {
    score,
    problems,
    suggestions,
    priorityActions,
    strengths,
    weaknesses,
  }
}
