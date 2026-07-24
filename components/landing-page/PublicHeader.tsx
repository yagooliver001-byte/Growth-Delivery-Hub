"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { ShinyButton } from "@/components/ui/shiny-button"
import { Button } from "@/components/ui/button"

export function PublicHeader() {
  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="sticky top-0 z-50 w-full border-b border-white/5 bg-[#16181D]/80 backdrop-blur-xl"
    >
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <img src="/logo.png" alt="Growth Delivery Hub" className="h-10 w-auto" />
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-400">
          <Link href="#beneficios" className="hover:text-red-400 transition-colors duration-200">
            Benefícios
          </Link>
          <Link href="#como-funciona" className="hover:text-red-400 transition-colors duration-200">
            Como funciona
          </Link>
          <Link href="#planos" className="hover:text-red-400 transition-colors duration-200">
            Planos
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <Link href="/login">
            <ShinyButton variant="ghost" className="text-sm px-4">
              Entrar
            </ShinyButton>
          </Link>
          <Link href="#planos">
            <ShinyButton size="default">
              Quero crescer meu delivery
            </ShinyButton>
          </Link>
        </div>
      </div>
    </motion.header>
  )
}
