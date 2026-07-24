export function getScoreTone(score: number) {
  if (score < 50) return 'bad'
  if (score < 70) return 'warning'
  if (score < 85) return 'good'
  return 'excellent'
}

export function getScoreLabel(score: number) {
  if (score < 50) return 'Ruim'
  if (score < 70) return 'Precisa melhorar'
  if (score < 85) return 'Bom'
  return 'Excelente'
}
