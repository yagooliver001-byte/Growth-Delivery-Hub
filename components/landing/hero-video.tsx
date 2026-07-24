"use client"

import { motion } from "framer-motion"

export default function HeroVideo() {
  return (
    <section className="relative h-[90vh] w-full overflow-hidden bg-black">
      {/* VIDEO BACKGROUND */}
      <video
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        className="absolute inset-0 h-full w-full object-cover"
      >
        <source src="/videos/growth-hero.mp4" type="video/mp4" />
      </video>

      {/* OVERLAY LEVE */}
      <div className="absolute inset-0 bg-black/30" />

      {/* GRADIENT FADE para transição suave com a seção abaixo */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#16181D] to-transparent" />

      {/* SCROLL INDICATOR */}
      <div className="relative z-[1] flex flex-col items-center justify-end h-full pb-10">
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 0.8 }}
          className="flex flex-col items-center gap-2"
        >
          <span className="text-white/40 text-xs tracking-widest uppercase">
            Role para descobrir
          </span>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ repeat: Infinity, duration: 1.6, ease: "easeInOut" }}
            className="w-5 h-8 rounded-full border-2 border-white/20 flex items-start justify-center pt-1.5"
          >
            <div className="w-1 h-1.5 rounded-full bg-white/50" />
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
