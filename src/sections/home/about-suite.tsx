"use client";

import { motion } from "framer-motion";
import { Star, Shield, Zap, Sparkles } from "lucide-react";
import { Card } from "../../components/ui/card";

export function AboutSuite() {
  const features = [
    {
      title: "Perfect Quality",
      description: "Our tools make sure your images stay incredibly crisp with no loss of quality.",
      icon: Star,
      color: "text-amber-500"
    },
    {
      title: "100% Private",
      description: "Your files never go to our servers. Everything runs safely inside your own browser.",
      icon: Shield,
      color: "text-emerald-500"
    },
    {
      title: "Fast Batching",
      description: "Need to edit 100 images at once? Process them all in seconds and download them in one click.",
      icon: Zap,
      color: "text-blue-500"
    },
    {
      title: "Clean Design",
      description: "We believe tools should be nice to look at. Enjoy a beautiful space with zero distractions or ads.",
      icon: Sparkles,
      color: "text-purple-500"
    }
  ];

  return (
    <section id="about" className="py-24 bg-muted/20 film-grain border-t-2 border-foreground relative z-10">
      <div className="container-custom">
        <div className="text-center mb-16 max-w-4xl mx-auto">
          <h2 className="text-4xl font-bold tracking-tight font-serif text-foreground">Built for Professionals. Designed for Creators.</h2>
          <p className="text-muted-foreground mt-4 font-sans italic">
            We built this suite to give you the power of expensive desktop software without the hassle. It is a single, easy-to-use place where you can edit your photos perfectly.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 max-w-5xl mx-auto">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="p-8 h-full bg-background border-2 border-foreground premium-shadow">
                <div className={`w-12 h-12 rounded-full border-2 border-foreground flex items-center justify-center mb-6 shadow-[2px_2px_0px_#2C2A25] bg-muted ${feature.color}`}>
                  <feature.icon size={24} />
                </div>
                <h3 className="text-xl font-bold font-serif mb-3">{feature.title}</h3>
                <p className="text-muted-foreground font-sans">{feature.description}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
