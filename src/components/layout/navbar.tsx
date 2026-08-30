"use client";

import { Menu, Wand2, X } from "lucide-react";
import { Button } from "../ui/button";
import { useState, useEffect } from "react";
import Link from "next/link";

export function Navbar() {
  const [activeSection, setActiveSection] = useState("home");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const sections = ["home", "tools", "testimonials"];
      let current = "home";

      for (const section of sections) {
        // If it's home, the id is just the top of the page, but let's check for how-it-works
        const element = document.getElementById(section);
        if (element) {
          const rect = element.getBoundingClientRect();
          if (rect.top <= 150) {
            current = section;
          }
        }
      }
      
      // Since Home doesn't have an ID, if we aren't past how-it-works, we are home
      if (window.scrollY < 300) {
        current = "home";
      }

      setActiveSection(current);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background border-b-2 border-border shadow-sm premium-transition">
      <div className="container-custom h-20 flex items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2 text-2xl font-bold tracking-tight font-serif text-foreground hover:text-primary premium-transition"
        >
          <Wand2 size={28} className="text-primary" />
          WhatATool
        </Link>

        <nav className="hidden md:flex items-center gap-10 text-sm font-bold uppercase tracking-wider font-sans">
          <Link 
            href="/" 
            className={`premium-transition border-b-2 py-1 ${activeSection === "home" ? "text-primary border-primary" : "border-transparent hover:text-primary hover:border-primary/50"}`}
          >
            Home
          </Link>
          <div className="relative group">
            <Link 
              href="/#tools" 
              className={`premium-transition border-b-2 py-1 inline-block ${activeSection === "tools" ? "text-primary border-primary" : "border-transparent hover:text-primary hover:border-primary/50"}`}
            >
              Tools
            </Link>
            <div className="absolute top-full left-1/2 -translate-x-1/2 pt-6 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
              <div className="bg-background border-2 border-foreground shadow-[4px_4px_0px_#2C2A25] p-2 flex flex-col min-w-[200px]">
                <Link href="/tools/remove-bg" className="px-4 py-2 hover:bg-muted hover:text-primary font-bold text-xs premium-transition">Background Remover</Link>
                <Link href="/tools/studio" className="px-4 py-2 hover:bg-muted hover:text-primary font-bold text-xs premium-transition">The Studio</Link>
                <Link href="/tools/press" className="px-4 py-2 hover:bg-muted hover:text-primary font-bold text-xs premium-transition">The Press</Link>
                <Link href="/tools/framer" className="px-4 py-2 hover:bg-muted hover:text-primary font-bold text-xs premium-transition">The Framer</Link>
                <Link href="/tools/watermarker" className="px-4 py-2 hover:bg-muted hover:text-primary font-bold text-xs premium-transition">The Watermarker</Link>
                <Link href="/tools/eraser" className="px-4 py-2 hover:bg-muted hover:text-primary font-bold text-xs premium-transition">The Eraser</Link>
                <Link href="/tools/upscaler" className="px-4 py-2 hover:bg-muted hover:text-primary font-bold text-xs premium-transition">The Upscaler</Link>
              </div>
            </div>
          </div>
          <Link 
            href="/#testimonials" 
            className={`premium-transition border-b-2 py-1 ${activeSection === "testimonials" ? "text-primary border-primary" : "border-transparent hover:text-primary hover:border-primary/50"}`}
          >
            Testimonials
          </Link>
        </nav>

        {/* Auth buttons removed per user request */}

        <button
          aria-label="Open Menu"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="md:hidden p-2 rounded-none border-2 border-transparent hover:border-foreground hover:bg-muted premium-transition"
        >
          {isMobileMenuOpen ? <X size={24} className="text-foreground" /> : <Menu size={24} className="text-foreground" />}
        </button>
      </div>
      
      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t-2 border-foreground bg-background absolute top-full left-0 right-0 p-4 shadow-[0_4px_0px_#2C2A25]">
          <nav className="flex flex-col gap-4 text-sm font-bold uppercase tracking-wider font-sans">
            <Link href="/" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-primary premium-transition">Home</Link>
            <Link href="/#tools" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-primary premium-transition">Tools Overview</Link>
            
            <div className="grid grid-cols-2 gap-2 mt-2 mb-2">
              <Link href="/tools/remove-bg" onClick={() => setIsMobileMenuOpen(false)} className="bg-muted p-2 rounded-md border-2 border-transparent hover:border-primary text-primary text-[10px] text-center leading-tight">Bg Remover</Link>
              <Link href="/tools/studio" onClick={() => setIsMobileMenuOpen(false)} className="bg-muted p-2 rounded-md border-2 border-transparent hover:border-primary hover:text-primary text-[10px] text-center leading-tight">Studio</Link>
              <Link href="/tools/press" onClick={() => setIsMobileMenuOpen(false)} className="bg-muted p-2 rounded-md border-2 border-transparent hover:border-primary hover:text-primary text-[10px] text-center leading-tight">Press</Link>
              <Link href="/tools/framer" onClick={() => setIsMobileMenuOpen(false)} className="bg-muted p-2 rounded-md border-2 border-transparent hover:border-primary hover:text-primary text-[10px] text-center leading-tight">Framer</Link>
              <Link href="/tools/watermarker" onClick={() => setIsMobileMenuOpen(false)} className="bg-muted p-2 rounded-md border-2 border-transparent hover:border-primary hover:text-primary text-[10px] text-center leading-tight">Watermarker</Link>
              <Link href="/tools/eraser" onClick={() => setIsMobileMenuOpen(false)} className="bg-muted p-2 rounded-md border-2 border-transparent hover:border-primary hover:text-primary text-[10px] text-center leading-tight">Eraser</Link>
              <Link href="/tools/upscaler" onClick={() => setIsMobileMenuOpen(false)} className="col-span-2 bg-muted p-2 rounded-md border-2 border-transparent hover:border-primary hover:text-primary text-[10px] text-center leading-tight">Upscaler</Link>
            </div>

            <Link href="/#testimonials" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-primary premium-transition">Testimonials</Link>
          </nav>
        </div>
      )}
    </header>
  );
}
