"use client"

import Link from "next/link"
import { motion } from "framer-motion"

export function PublicFooter() {
  return (
    <footer className="border-t border-white/5 bg-[#16181D] py-12 text-[#B8B8B8]">
      <div className="container mx-auto px-4 grid gap-8 md:grid-cols-4">
        <motion.div
          className="space-y-4"
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex items-center gap-2">
            <img src="/logo.png" alt="Growth Delivery Hub" className="h-8 w-auto opacity-80" />
          </div>
          <p className="text-sm text-[#D1D5DB]">
            Assuma o controle de todas as suas lojas de delivery em um único painel inteligente.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <h3 className="font-semibold text-white mb-4">Produto</h3>
          <ul className="space-y-2 text-sm">
            <li><Link href="#beneficios" className="hover:text-red-500 transition-colors duration-200">Benefícios</Link></li>
            <li><Link href="#como-funciona" className="hover:text-red-500 transition-colors duration-200">Como Funciona</Link></li>
            <li><Link href="#planos" className="hover:text-red-500 transition-colors duration-200">Planos de Assinatura</Link></li>
          </ul>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <h3 className="font-semibold text-white mb-4">Empresa</h3>
          <ul className="space-y-2 text-sm">
            <li><Link href="/sobre" className="hover:text-red-500 transition-colors duration-200">Sobre nós</Link></li>
            <li><Link href="/contato" className="hover:text-red-500 transition-colors duration-200">Contato</Link></li>
          </ul>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <h3 className="font-semibold text-white mb-4">Legal</h3>
          <ul className="space-y-2 text-sm">
            <li><Link href="/termos" className="hover:text-red-500 transition-colors duration-200">Termos de Uso</Link></li>
            <li><Link href="/privacidade" className="hover:text-red-500 transition-colors duration-200">Política de Privacidade</Link></li>
          </ul>
        </motion.div>
      </div>
      <div className="container mx-auto px-4 mt-12 pt-8 border-t border-white/5 text-sm text-center text-[#B8B8B8]">
        &copy; {new Date().getFullYear()} Growth Delivery Hub. Todos os direitos reservados.
      </div>
    </footer>
  )
}
