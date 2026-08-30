"use client";

import { Upload, Film, Stamp, Focus } from "lucide-react";
import { Button } from "../../components/ui/button";
import { motion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import { useRef } from "react";

export function Hero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });
  
  const yParallax = useTransform(scrollYProgress, [0, 1], [0, 200]);
  const rotateParallax = useTransform(scrollYProgress, [0, 1], [0, 120]);

  return (
    <section ref={containerRef} className="relative pt-24 md:pt-32 pb-10 md:pb-20 overflow-hidden film-grain min-h-[70vh] md:min-h-[90vh] flex items-center bg-background">
      {/* Video Background / Decoration */}
      <motion.div style={{ y: yParallax }} className="absolute top-0 left-0 w-full h-[120%] -z-10 overflow-hidden opacity-30 mix-blend-multiply">
        <video 
          autoPlay 
          loop 
          muted 
          playsInline
          className="w-full h-full object-cover"
          poster="https://images.unsplash.com/photo-1528394464522-8610eb675865?q=80&w=2000&auto=format&fit=crop"
        >
          {/* A generic abstract/vintage placeholder video */}
          <source src="https://cdn.pixabay.com/video/2020/05/25/40134-424750242_large.mp4" type="video/mp4" />
        </video>
        {/* Color overlay to enhance vintage feel */}
        <div className="absolute inset-0 bg-[#D96C4A]/10 mix-blend-overlay"></div>
        <div className="absolute inset-0 bg-[#2C2A25]/5"></div>
      </motion.div>

      {/* Removed Floating Retro Elements as per request */}

      <div className="container-custom relative z-10">
        <motion.div 
          className="max-w-5xl mx-auto text-center relative z-10 py-10"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, type: "spring", bounce: 0.4 }}
        >

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
          >
            <p className="inline-flex items-center gap-2 text-[10px] sm:text-xs font-bold tracking-[0.2em] uppercase bg-muted text-foreground border-2 border-foreground px-3 sm:px-4 py-2 mb-6 sm:mb-8 shadow-[2px_2px_0px_#2C2A25]">
              <Film size={14} className="text-primary" />
              Classic Quality. Modern AI.
            </p>
          </motion.div>

          <motion.h1
            className="text-4xl sm:text-6xl md:text-[5.5rem] lg:text-[6.5rem] font-bold tracking-tight leading-[1.05] text-balance font-serif text-foreground relative z-10"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
          >
            A premium photo <br />
            <span className="text-primary italic relative">
              editing suite.
              <motion.span 
                className="absolute -bottom-2 left-0 w-full h-1 bg-primary"
                initial={{ width: 0 }}
                animate={{ width: "100%" }}
                transition={{ duration: 1, delay: 1, ease: "easeInOut" }}
              />
            </span>
          </motion.h1>

          <motion.p
            className="mt-6 sm:mt-10 text-base sm:text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto leading-relaxed text-balance font-medium font-sans relative z-10"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6, ease: "easeOut" }}
          >
            Simple, high-quality photo tools for everyone. Remove backgrounds, create product shots, and edit images easily right in your browser.
          </motion.p>

          <motion.div
            className="mt-12 flex flex-col sm:flex-row gap-6 justify-center relative z-20"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.8, ease: "easeOut" }}
            whileHover={{ scale: 1.05 }}
          >
            <Link href="/tools/remove-bg" className="w-full sm:w-auto">
              <Button size="lg" className="gap-2 px-6 sm:px-10 cursor-pointer text-base sm:text-lg group w-full whitespace-normal h-auto py-3">
                <Focus size={20} className="group-hover:-translate-y-1 transition-transform shrink-0" />
                <span>Open Background Remover</span>
              </Button>
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
