"use client";

import { Scissors, Sun, Settings2, Stamp, Focus, Wand2, Eraser, ZoomIn } from "lucide-react";
import Link from "next/link";
import { Card } from "../../components/ui/card";
import { motion } from "framer-motion";

const tools = [
  {
    title: "Background Remover",
    description: "Remove backgrounds perfectly in seconds.",
    icon: Focus,
    href: "/tools/remove-bg",
    color: "text-blue-500"
  },
  {
    title: "The Studio",
    description: "Add realistic shadows and solid backgrounds to products.",
    icon: Sun,
    href: "/tools/studio",
    color: "text-amber-500"
  },
  {
    title: "The Press",
    description: "Compress images and change formats instantly.",
    icon: Settings2,
    href: "/tools/press",
    color: "text-emerald-500"
  },
  {
    title: "The Framer",
    description: "Auto-crop images for social media and passports.",
    icon: Scissors,
    href: "/tools/framer",
    color: "text-purple-500",
  },
  {
    title: "The Watermarker",
    description: "Add your logo or text to multiple images at once.",
    icon: Stamp,
    href: "/tools/watermarker",
    color: "text-rose-500",
  },
  {
    title: "The Eraser",
    description: "Magically remove unwanted objects from your photos.",
    icon: Eraser,
    href: "/tools/eraser",
    color: "text-indigo-500",
  },
  {
    title: "The Upscaler",
    description: "Transform blurry photos into crisp HD masterpieces.",
    icon: ZoomIn,
    href: "/tools/upscaler",
    color: "text-emerald-500",
  }
];

export function ToolsGrid() {
  return (
    <section className="pt-10 pb-24 bg-background border-t-2 border-foreground relative z-20">
      <div className="container-custom">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold tracking-tight font-serif text-foreground">Our Tools</h2>
          <p className="text-muted-foreground mt-3 font-sans italic">Everything you need to edit your photos perfectly in one place.</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {tools.map((tool, index) => (
            <motion.div 
              key={tool.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
            >
              <Link href={tool.href} className="group block h-full">
                <Card className="p-8 h-full flex flex-col items-start border-2 border-foreground bg-background premium-transition group-hover:-translate-y-2 group-hover:shadow-[8px_8px_0px_#2C2A25]">
                  <div className={`w-12 h-12 rounded bg-muted border-2 border-foreground flex items-center justify-center mb-6 shadow-[2px_2px_0px_#2C2A25] ${tool.color}`}>
                    <tool.icon size={24} />
                  </div>
                  <h3 className="text-xl font-bold font-serif mb-2 flex items-center gap-3">
                    {tool.title}
                  </h3>
                  <p className="text-muted-foreground font-sans text-sm mb-6 flex-1">{tool.description}</p>
                  <span className="font-bold font-sans text-sm tracking-wider uppercase text-foreground border-b-2 border-transparent group-hover:border-foreground premium-transition inline-flex items-center gap-2 mt-auto">
                    Open Tool <span className="text-primary">→</span>
                  </span>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
