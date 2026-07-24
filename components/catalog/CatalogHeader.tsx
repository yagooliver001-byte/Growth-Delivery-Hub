'use client'

interface CatalogHeaderProps {
  title: string
  description: string
}

export function CatalogHeader({ title, description }: CatalogHeaderProps) {
  return (
    <div className="flex flex-col gap-1">
      <h2 className="text-2xl font-semibold tracking-tight text-foreground">{title}</h2>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  )
}
