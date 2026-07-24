"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { ShinyButton } from "@/components/ui/shiny-button"

export default function HeroCopy() {
  return (
    <section className="relative bg-[#16181D] overflow-hidden">
      {/* Subtle background glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-red-600/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="relative z-10 max-w-5xl mx-auto px-6 py-20 md:py-28 text-center">
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <span className="inline-flex items-center gap-2 mb-6 text-sm bg-red-500/10 text-red-400 px-4 py-1.5 rounded-full border border-red-500/20 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
            Plataforma para Delivery Inteligente
          </span>
        </motion.div>

        {/* Título */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
          className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-white leading-tight tracking-tight"
        >
          Todas as suas lojas.
          <br />
          Em um só painel.{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-red-500 to-red-600">
            Controle total e zero supresas no fim do mês.

          </span>
        </motion.h1>

        {/* Subtítulo */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.35, ease: "easeOut" }}
          className="mt-6 text-[#D1D5DB] text-base md:text-lg max-w-2xl mx-auto"
        >
          Sistema de gestão, CRM e inteligência para restaurantes e operações de
          delivery. Assuma o controle da sua rede e escale com dados precisos.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.5, ease: "easeOut" }}
          className="mt-10 flex flex-col sm:flex-row gap-4 justify-center"
        >
          <ShinyButton size="lg">
            Quero crescer meu delivery
          </ShinyButton>
          <Link href="#planos">
            <ShinyButton size="lg" variant="outline">
              Ver diagnóstico gratuito
            </ShinyButton>
          </Link>
        </motion.div>
      </div>
    </section>
  )
}
