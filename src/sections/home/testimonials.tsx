"use client";

import { Card, CardContent } from "../../components/ui/card";
import { motion } from "framer-motion";
import { Quote } from "lucide-react";

const testimonials = [
  {
    quote: "The precision is unmatched. I've tried multiple tools, but this one handles the fine details like hair better than anything else.",
    author: "Alex Rivera",
    role: "Creative Director",
  },
  {
    quote: "Processing product photos used to take hours. Now it's done in seconds. A literal game-changer for my business workflow.",
    author: "Sarah Chen",
    role: "E-commerce Founder",
  },
  {
    quote: "Clean, fast, and high-res results every time. The vintage theme is just the cherry on top, so elegant and classic.",
    author: "Marcus Thorne",
    role: "Freelance Designer",
  },
];

export function Testimonials() {
  return (
    <section id="testimonials" className="section-space bg-background relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full opacity-[0.03] pointer-events-none" style={{ backgroundImage: "url('https://www.transparenttextures.com/patterns/cubes.png')" }}></div>
      <div className="container-custom relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-6 font-serif text-foreground">
            Trusted by Creators
          </h2>
          <p className="text-lg text-muted-foreground font-sans">
            Join thousands of professionals who rely on our vintage AI for their daily image editing needs.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Card className="h-full bg-background border-2 border-foreground premium-shadow relative">
                <div className="absolute -top-4 -left-4 w-8 h-8 bg-primary border-2 border-foreground rounded-full flex items-center justify-center shadow-[2px_2px_0px_#2C2A25]">
                  <Quote size={14} className="text-primary-foreground fill-current" />
                </div>
                <CardContent className="p-8 pt-10">
                  <p className="text-lg mb-8 italic font-serif leading-relaxed text-foreground">
                    "{testimonial.quote}"
                  </p>
                  <div>
                    <p className="font-bold font-sans uppercase tracking-wider text-sm">{testimonial.author}</p>
                    <p className="text-sm text-muted-foreground font-sans">{testimonial.role}</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
