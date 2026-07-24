"use client"

import { motion } from "framer-motion"
import { Clock, MessageCircle, LogOut, Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState, useEffect } from "react"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"

export default function AcessoPendentePage() {
  const router = useRouter()
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [email, setEmail] = useState<string | null>(null)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data }) => {
      setEmail(data.user?.email ?? null)
    })
  }, [])

  const handleLogout = async () => {
    setIsLoggingOut(true)
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/login")
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#16181D] p-4 relative overflow-hidden">
      {/* Ambient glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-amber-500/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55, ease: [0.25, 0.46, 0.45, 0.94] }}
        className="relative z-10 max-w-md w-full"
      >
        {/* Card */}
        <div className="bg-[#24272E] border border-white/[0.08] rounded-2xl p-8 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.6)]">
          {/* Icon */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 260, damping: 20 }}
            className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shadow-[0_0_30px_-5px_rgba(245,158,11,0.3)]"
          >
            <Clock className="h-10 w-10 text-amber-400" />
          </motion.div>

          {/* Text */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="text-center mb-8"
          >
            <h1 className="text-2xl font-bold text-white mb-3">
              Acesso Pendente
            </h1>
            <p className="text-[#D1D5DB] text-sm leading-relaxed">
              {email ? (
                <>
                  Olá, <span className="text-white font-medium">{email}</span>.{" "}
                </>
              ) : null}
              Estamos finalizando a configuração da sua organização ou aguardando a liberação do seu acesso.
            </p>
          </motion.div>

          {/* Info box */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            className="bg-amber-500/5 border border-amber-500/15 rounded-xl p-4 mb-6 text-sm text-amber-300/80"
          >
            ⏳ Em geral, o acesso é liberado em até{" "}
            <strong className="text-amber-300">24 horas úteis</strong> após a confirmação do plano.
          </motion.div>

          {/* Actions */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.5 }}
            className="space-y-3"
          >
            <a
              href="https://wa.me/5511999999999?text=Olá!%20Meu%20acesso%20está%20pendente%20no%20Growth%20Delivery%20Hub."
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full h-12 rounded-xl bg-red-600 hover:bg-red-500 text-white font-semibold text-sm transition-all duration-200 shadow-[0_0_20px_-5px_rgba(227,25,38,0.4)] hover:shadow-[0_0_30px_-5px_rgba(227,25,38,0.6)] hover:-translate-y-0.5"
            >
              <MessageCircle className="h-4 w-4" />
              Falar com Suporte no WhatsApp
            </a>

            <button
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="flex items-center justify-center gap-2 w-full h-12 rounded-xl bg-transparent border border-white/10 text-[#D1D5DB] hover:text-white hover:border-white/20 font-medium text-sm transition-all duration-200 disabled:opacity-50"
            >
              {isLoggingOut ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <LogOut className="h-4 w-4" />
              )}
              Sair e entrar com outra conta
            </button>
          </motion.div>
        </div>

        {/* Footer */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.5 }}
          className="text-center text-xs text-[#B8B8B8] mt-6"
        >
          <Link href="/" className="hover:text-white transition-colors duration-200">
            Growth Delivery Hub
          </Link>{" "}
          &copy; {new Date().getFullYear()}
        </motion.p>
      </motion.div>
    </div>
  )
}
