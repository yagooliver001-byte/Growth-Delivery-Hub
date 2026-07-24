"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Check, Loader2 } from "lucide-react"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { useRouter } from "next/navigation"
import { createOrganizationFromPlan } from "@/app/(public)/pricing-actions"
import { ShinyButton } from "@/components/ui/shiny-button"

const plans = [
  {
    name: "Starter",
    price: 97,
    description: "Ideal para restaurantes iniciando no delivery",
    features: [
      "Até 2 lojas",
      "Dashboard básico",
      "Métricas simples",
      "Cardápio manual"
    ],
    maxStores: 2
  },
  {
    name: "Growth",
    price: 297,
    description: "Para agências e operações em crescimento",
    popular: true,
    features: [
      "Até 10 lojas",
      "Inteligência de funil",
      "Score de cardápio (IA)",
      "Alertas automáticos",
      "Relatórios avançados"
    ],
    maxStores: 10
  },
  {
    name: "Enterprise",
    price: null,
    description: "Para grandes operações e redes",
    features: [
      "Lojas ilimitadas",
      "Multi usuários",
      "API integração iFood",
      "Automação completa",
      "Suporte prioritário"
    ],
    maxStores: 999
  }
]

// Animated price display component
function AnimatedPrice({ value, isAnnual }: { value: number; isAnnual: boolean }) {
  const displayPrice = isAnnual ? Math.round(value * 0.8) : value

  return (
    <AnimatePresence mode="wait">
      <motion.span
        key={displayPrice}
        initial={{ opacity: 0, y: -12, filter: "blur(4px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        exit={{ opacity: 0, y: 12, filter: "blur(4px)" }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="text-4xl font-bold text-white inline-block"
      >
        {displayPrice}
      </motion.span>
    </AnimatePresence>
  )
}

export function Pricing() {
  const [isAnnual, setIsAnnual] = useState(false)
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const handleSelectPlan = async (planName: string, maxStores: number) => {
    setLoadingPlan(planName)
    setError(null)
    
    try {
      const result = await createOrganizationFromPlan(planName, maxStores)
      
      if (result.redirect) {
        router.push(result.redirect)
      } else if (result.error) {
        setError(result.error)
      }
    } catch (err: any) {
      setError("Ocorreu um erro ao processar sua solicitação.")
    } finally {
      setLoadingPlan(null)
    }
  }

  // Card entrance animation variants
  const cardVariants = {
    hidden: { opacity: 0, y: 40 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: 0.15 + i * 0.15,
        duration: 0.6,
        ease: [0.25, 0.46, 0.45, 0.94],
      },
    }),
  }

  // Header text animation variants
  const headerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: "easeOut" },
    },
  }

  return (
    <section className="py-24 bg-[#1F2228] text-slate-50 w-full" id="planos">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Header with entrance animation */}
        <motion.div
          className="text-center mb-16 space-y-4"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={headerVariants}
        >
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-white">
            Planos desenhados para o seu momento
          </h2>
          <p className="text-xl text-[#D1D5DB] max-w-2xl mx-auto">
            Comece grátis, faça upgrade quando precisar crescer. Cancele quando quiser.
          </p>
          
          {/* Toggle with smooth transition */}
          <div className="flex items-center justify-center gap-3 pt-8">
            <span className={`text-sm transition-all duration-300 ${!isAnnual ? 'text-white font-medium' : 'text-slate-400'}`}>Mensal</span>
            <button 
              onClick={() => setIsAnnual(!isAnnual)}
              className="relative inline-flex h-7 w-12 items-center rounded-full bg-[#2B2F38] transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-slate-900"
              style={{ backgroundColor: isAnnual ? 'rgb(227 25 38)' : undefined }}
            >
              <motion.span
                className="inline-block h-5 w-5 rounded-full bg-white shadow-md"
                animate={{ x: isAnnual ? 24 : 4 }}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
              />
            </button>
            <span className={`text-sm transition-all duration-300 ${isAnnual ? 'text-white font-medium' : 'text-slate-400'}`}>
              Anual{" "}
              <motion.span
                className="ml-1 rounded-full bg-red-500/20 px-2 py-0.5 text-xs text-red-400 font-semibold inline-block"
                animate={{ scale: isAnnual ? [1, 1.1, 1] : 1 }}
                transition={{ duration: 0.4 }}
              >
                Economize 20%
              </motion.span>
            </span>
          </div>
        </motion.div>

        {/* Error message */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-8 p-4 bg-red-500/10 border border-red-500/50 rounded-lg text-red-400 text-center max-w-2xl mx-auto"
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Cards Grid */}
        <div className="grid md:grid-cols-3 gap-8 items-center">
          {plans.map((plan, i) => (
            <motion.div
              key={plan.name}
              custom={i}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-60px" }}
              variants={cardVariants}
              whileHover={{
                y: -8,
                scale: 1.02,
                transition: { duration: 0.3, ease: "easeOut" },
              }}
              className="h-full"
              style={{ zIndex: plan.popular ? 10 : 1 }}
            >
              <Card
                className={`
                  relative flex flex-col h-full overflow-hidden bg-[#24272E] border-white/5
                  transition-all duration-500 ease-out
                  ${plan.popular
                    ? 'ring-2 ring-red-500 md:scale-105 shadow-[0_0_35px_-5px_rgba(227,25,38,0.25)] hover:shadow-[0_0_55px_-5px_rgba(227,25,38,0.35)]'
                    : 'hover:bg-[#2B2F38] hover:shadow-[0_8px_40px_-12px_rgba(0,0,0,0.3)]'
                  }
                `}
              >
                {/* Popular badge */}
                {plan.popular && (
                  <div className="absolute top-0 right-0 left-0 bg-[#E31926] text-white text-xs font-bold text-center py-1.5 uppercase tracking-wider shadow-lg">
                    Mais Popular
                  </div>
                )}
                
                <CardHeader className={`pb-8 ${plan.popular ? 'pt-10' : 'pt-8'}`}>
                  <h3 className="text-xl font-medium text-slate-200">{plan.name}</h3>
                  <div className="flex items-baseline gap-1 mt-4 mb-2">
                    {plan.price !== null ? (
                      <>
                        <span className="text-sm text-slate-400 font-medium">R$</span>
                        <AnimatedPrice value={plan.price} isAnnual={isAnnual} />
                        <span className="text-sm text-slate-400 font-medium">/mês</span>
                      </>
                    ) : (
                      <span className="text-4xl font-bold text-white">Sob Consulta</span>
                    )}
                  </div>
                  <p className="text-sm text-[#D1D5DB]">{plan.description}</p>
                </CardHeader>
                
                <CardContent className="flex-1">
                  <div className="space-y-4">
                    {plan.features.map((feature, j) => (
                      <motion.div
                        key={j}
                        initial={{ opacity: 0, x: -10 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.3 + i * 0.15 + j * 0.06, duration: 0.35 }}
                        className="flex items-start gap-3"
                      >
                        <Check className={`h-5 w-5 shrink-0 ${plan.popular ? 'text-red-500' : 'text-[#B8B8B8]'}`} />
                        <span className="text-sm text-slate-300">{feature}</span>
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
                
                <CardFooter className="pt-8">
                  <div className="w-full">
                    <ShinyButton 
                      className="w-full"
                      size="lg"
                      variant={plan.popular ? "primary" : "outline"}
                      onClick={() => handleSelectPlan(plan.name, plan.maxStores)}
                      disabled={loadingPlan !== null}
                    >
                      {loadingPlan === plan.name ? (
                        <>
                          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                          Aguarde...
                        </>
                      ) : plan.price === null ? (
                        "Falar com Consultor"
                      ) : (
                        "Começar agora"
                      )}
                    </ShinyButton>
                  </div>
                </CardFooter>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
