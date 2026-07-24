"use client"

import HeroVideo from "@/components/landing/hero-video"
import HeroCopy from "@/components/landing/hero-copy"
import { ShinyButton } from "@/components/ui/shiny-button"
import { motion } from "framer-motion"
import { CheckCircle2, BarChart3, LineChart, Users, Smartphone, Store, TrendingUp, Zap, Target } from "lucide-react"
import Link from "next/link"
import { Pricing } from "@/components/ui/pricing"

/* ── Animation helpers ─────────────────────────────── */
const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.55, ease: [0.25, 0.46, 0.45, 0.94] },
  }),
}

const sectionHeader = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
}

/* ── Reusable interactive card wrapper ─────────────── */
function InteractiveCard({
  children,
  index = 0,
  className = "",
}: {
  children: React.ReactNode
  index?: number
  className?: string
}) {
  return (
    <motion.div
      custom={index}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-50px" }}
      variants={fadeUp}
      whileHover={{ y: -6, scale: 1.02 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className={`rounded-2xl border border-white/5 p-6 cursor-pointer transition-all duration-300 bg-[#24272E] hover:bg-[#2B2F38] hover:border-red-500/40 hover:shadow-[0_0_40px_-10px_rgba(227,25,38,0.25)] ${className}`}
    >
      {children}
    </motion.div>
  )
}

/* ── Main page ─────────────────────────────────────── */
export default function PublicLandingPage() {
  return (
    <div className="w-full bg-[#16181D]">
      <HeroVideo />
      <HeroCopy />

      {/* ═══════════ Pain Points ═══════════ */}
      <section className="py-24 bg-[#1F2228]" id="dores">
        <div className="container mx-auto px-4 text-center">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={sectionHeader}>
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
              Quem opera mais de uma loja sabe o caos
            </h2>
            <p className="max-w-2xl mx-auto text-lg text-[#D1D5DB] mb-16">
              Você perde horas consolidando planilhas, não sabe qual loja dá mais lucro e descobre os problemas quando já é tarde demais.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto text-left">
            {[
              { title: "Falta de visibilidade", desc: "Informações espalhadas em dezenas de painéis diferentes.", icon: <LineChart className="h-6 w-6 text-red-500" /> },
              { title: "Perda de controle", desc: "Dificuldade em manter o padrão e acompanhar a equipe.", icon: <Users className="h-6 w-6 text-red-400" /> },
              { title: "Decisões sem dados", desc: "Dificuldade em crescer com margem sem saber onde focar.", icon: <Target className="h-6 w-6 text-red-300" /> },
            ].map((pain, i) => (
              <InteractiveCard key={i} index={i}>
                <div className="mb-4 bg-red-500/10 w-12 h-12 rounded-lg flex items-center justify-center border border-red-500/20 shadow-[0_0_15px_-3px_rgba(239,68,68,0.15)]">
                  {pain.icon}
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">{pain.title}</h3>
                <p className="text-[#D1D5DB]">{pain.desc}</p>
              </InteractiveCard>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════ Product Overview / Benefits ═══════════ */}
      <section className="py-24 bg-[#16181D]" id="beneficios">
        <div className="container mx-auto px-4">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={sectionHeader} className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Seu painel de controle para a rede inteira</h2>
            <p className="text-lg text-[#D1D5DB]">Uma plataforma completa para gerenciar, analisar e escalar sua operação.</p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {[
              { title: "Visão Consolidada", desc: "Métricas de todas as lojas em um único lugar.", icon: <BarChart3 className="text-red-500" /> },
              { title: "Alertas Inteligentes", desc: "Saiba quando algo sai do padrão antes do cliente reclamar.", icon: <Zap className="text-red-500" /> },
              { title: "Comparativos", desc: "Compare lojas, períodos e canais de venda facilmente.", icon: <TrendingUp className="text-red-500" /> },
              { title: "Gestão de Cardápio", desc: "Analise a performance de cada item do seu menu.", icon: <Store className="text-red-500" /> },
            ].map((benefit, i) => (
              <InteractiveCard key={i} index={i}>
                <div className="flex items-center gap-4 mb-4">
                  <motion.div
                    className="p-3 bg-red-500/10 rounded-lg border border-red-500/20"
                    whileHover={{ rotate: 8, scale: 1.1 }}
                    transition={{ type: "spring", stiffness: 300, damping: 15 }}
                  >
                    {benefit.icon}
                  </motion.div>
                  <h3 className="font-semibold text-white">{benefit.title}</h3>
                </div>
                <p className="text-[#D1D5DB] text-sm">{benefit.desc}</p>
              </InteractiveCard>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════ WhatsApp Insights ═══════════ */}
      <section className="py-24 bg-gradient-to-br from-red-950 via-red-900 to-[#16181D] text-white overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-12 max-w-5xl mx-auto">
            <motion.div
              className="flex-1 space-y-6"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={sectionHeader}
            >
              <h2 className="text-3xl md:text-4xl font-bold">A inteligência chega até você</h2>
              <p className="text-red-100/80 text-lg">
                Não precisa ficar com o painel aberto o dia todo. Receba relatórios, alertas e insights diretamente no WhatsApp da sua equipe.
              </p>
              <ul className="space-y-3">
                {["Resumo diário de vendas", "Alertas de cancelamento", "Fechamento semanal"].map((item, i) => (
                  <motion.li
                    key={i}
                    custom={i}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    variants={fadeUp}
                    className="flex items-center gap-3"
                  >
                    <CheckCircle2 className="h-5 w-5 text-red-300" />
                    <span>{item}</span>
                  </motion.li>
                ))}
              </ul>
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.5 }}
              >
                <ShinyButton size="lg" className="mt-4">
                  Quero saber mais
                </ShinyButton>
              </motion.div>
            </motion.div>

            {/* WhatsApp Phone Mockup */}
            <motion.div
              className="flex-1 flex justify-center"
              initial={{ opacity: 0, x: 40, rotate: 6 }}
              whileInView={{ opacity: 1, x: 0, rotate: 3 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, ease: "easeOut" }}
            >
              <motion.div
                className="w-64 h-auto bg-white rounded-3xl p-4 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.5)] border border-white/20"
                whileHover={{ rotate: 0, scale: 1.03 }}
                transition={{ type: "spring", stiffness: 200, damping: 15 }}
              >
                <div className="flex items-center gap-2 mb-4 border-b pb-2">
                  <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center">
                    <Smartphone className="h-4 w-4 text-white" />
                  </div>
                  <div className="text-slate-900 text-sm font-bold">Growth Bot</div>
                </div>
                <div className="space-y-3">
                  <motion.div
                    className="bg-red-50 text-slate-800 p-3 rounded-2xl rounded-tl-sm text-xs"
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.6 }}
                  >
                    📊 *Resumo de Ontem*<br />
                    Vendas: R$ 12.450 (+15%)<br />
                    Lojas ativas: 4/4
                  </motion.div>
                  <motion.div
                    className="bg-red-50 text-slate-800 p-3 rounded-2xl rounded-tl-sm text-xs"
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.8 }}
                  >
                    ⚠️ *Alerta Loja Centro*<br />
                    Tempo médio de entrega subiu para 45min nos últimos 30 min.
                  </motion.div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ═══════════ Audience Section ═══════════ */}
      <section className="py-24 bg-[#1F2228]">
        <div className="container mx-auto px-4 text-center">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={sectionHeader}>
            <h2 className="text-3xl font-bold text-white mb-12">Para quem é o Growth Delivery Hub?</h2>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              { title: "Restaurantes", desc: "Donos de 1 ou mais lojas que querem profissionalizar a gestão." },
              { title: "Grupos Gastronômicos", desc: "Redes e franquias que precisam padronizar e comparar unidades." },
              { title: "Agências de Delivery", desc: "Assessorias que gerenciam dezenas de clientes e precisam de escala." },
            ].map((aud, i) => (
              <InteractiveCard key={i} index={i} className="p-8 text-center">
                <h3 className="text-xl font-bold text-white mb-3">{aud.title}</h3>
                <p className="text-[#D1D5DB]">{aud.desc}</p>
              </InteractiveCard>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════ How It Works ═══════════ */}
      <section className="py-24 bg-[#16181D]" id="como-funciona">
        <div className="container mx-auto px-4">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={sectionHeader}>
            <h2 className="text-3xl font-bold text-white text-center mb-16">Como funciona</h2>
          </motion.div>
          <div className="grid md:grid-cols-4 gap-8 max-w-6xl mx-auto">
            {[
              { step: "1", title: "Criamos sua conta", desc: "Configuramos sua organização no sistema." },
              { step: "2", title: "Conectamos as lojas", desc: "Integramos com seus PDVs e plataformas." },
              { step: "3", title: "Liberamos acessos", desc: "Convidamos sua equipe com as permissões certas." },
              { step: "4", title: "Você escala", desc: "Tome decisões baseadas em dados em tempo real." },
            ].map((step, i) => (
              <motion.div
                key={i}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                className="text-center relative"
              >
                <motion.div
                  className="w-16 h-16 mx-auto bg-gradient-to-br from-red-600 to-red-700 text-white rounded-full flex items-center justify-center text-2xl font-bold mb-4 shadow-[0_0_25px_-5px_rgba(227,25,38,0.4)] z-10 relative border border-white/5"
                  whileHover={{ scale: 1.15, boxShadow: "0 0 35px -5px rgba(227,25,38,0.6)" }}
                  transition={{ type: "spring", stiffness: 300, damping: 15 }}
                >
                  {step.step}
                </motion.div>
                {i < 3 && <div className="hidden md:block absolute top-8 left-1/2 w-full h-[2px] bg-gradient-to-r from-white/10 to-transparent -z-0" />}
                <h3 className="font-bold text-white mb-2">{step.title}</h3>
                <p className="text-[#D1D5DB] text-sm">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════ Pricing ═══════════ */}
      <Pricing />

      {/* ═══════════ Final CTA ═══════════ */}
      <section className="py-28 bg-[#1F2228] text-white text-center relative overflow-hidden">
        {/* Background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-red-600/5 rounded-full blur-[100px] pointer-events-none" />

        <div className="container mx-auto px-4 max-w-3xl relative z-10">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={sectionHeader}>
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              Assuma o controle.{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-red-600">
                Pare de operar no escuro.
              </span>
            </h2>
            <p className="text-xl text-[#D1D5DB] mb-12">
              Junte-se a dezenas de restaurantes que já usam dados para crescer com margem.
            </p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="flex flex-col sm:flex-row justify-center gap-4"
          >
            <ShinyButton size="lg">
              Agendar diagnóstico gratuito
            </ShinyButton>
            <Link href="/login">
              <ShinyButton size="lg" variant="outline">
                Falar com consultor
              </ShinyButton>
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
