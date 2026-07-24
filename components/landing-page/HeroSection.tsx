"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { ShinyButton } from "@/components/ui/shiny-button"

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-[#16181D] pt-28 pb-36">
      {/* Animated background elements */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/2 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-red-600/5 rounded-full blur-[120px]" />
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-red-500/5 rounded-full blur-[80px]" />
        
        {/* Subtle grid overlay */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: "linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
          {/* Left Column: Text Content */}
          <div className="flex-1 text-center lg:text-left space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                Plataforma para Delivery Inteligente
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
              className="text-5xl font-extrabold tracking-tight text-white sm:text-6xl lg:text-7xl leading-tight"
            >
              Todas as suas lojas. Um painel.{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-red-500 to-red-600">
                Zero surpresa no fim do mês.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.35, ease: "easeOut" }}
              className="max-w-2xl mx-auto lg:mx-0 text-lg text-[#D1D5DB]"
            >
              Sistema de gestão, CRM e inteligência para restaurantes e operações de delivery.
              Assuma o controle da sua rede e escale com dados precisos.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5, ease: "easeOut" }}
              className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4"
            >
              <ShinyButton size="lg">
                Quero crescer meu delivery
              </ShinyButton>
              <Link href="/login">
                <ShinyButton size="lg" variant="outline">
                  Ver diagnóstico gratuito
                </ShinyButton>
              </Link>
            </motion.div>
          </div>

          {/* Right Column: Large Logo Image */}
          <motion.div 
            className="flex-1 w-full flex justify-center lg:justify-end"
            initial={{ opacity: 0, scale: 0.9, rotate: 2 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 0.8, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="relative group max-w-lg w-full">
              {/* Image Glow */}
              <div className="absolute -inset-4 bg-red-600/20 rounded-[2.5rem] blur-2xl group-hover:bg-red-600/30 transition-all duration-500" />
              
              {/* Logo Container */}
              <div className="relative bg-[#1F2228] p-8 lg:p-12 rounded-[2rem] border border-white/5 shadow-2xl overflow-hidden group-hover:border-red-500/20 transition-all duration-500">
                <img 
                  src="/logo.png" 
                  alt="Growth Delivery Hub" 
                  className="w-full h-auto object-contain drop-shadow-[0_0_15px_rgba(227,25,38,0.3)] group-hover:scale-105 transition-transform duration-700" 
                />
                
                {/* Decorative reflection */}
                <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-tr from-white/5 to-transparent pointer-events-none" />
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
