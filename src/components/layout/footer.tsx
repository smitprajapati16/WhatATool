import { Mail, Globe, Share2, Info, Wand2 } from "lucide-react";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-background border-t-4 border-foreground py-10 film-grain relative">
      <div className="container-custom relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-12">
          <div className="col-span-1 md:col-span-1">
            <a href="#" className="flex items-center gap-2 text-2xl font-bold tracking-tight font-serif text-foreground hover:text-primary premium-transition">
              <Wand2 size={28} className="text-primary" />
              WhatATool
            </a>
            <p className="mt-4 text-sm text-muted-foreground leading-relaxed font-sans">
              The world's most elegant background removal tool. 
              Classic quality, fast processing, and 100% automatic.
            </p>
            <div className="mt-6 flex items-center gap-4 text-foreground">
              <a href="#" className="hover:text-primary premium-transition p-2 border-2 border-transparent hover:border-foreground hover:bg-muted"><Share2 size={20} /></a>
              <a href="#" className="hover:text-primary premium-transition p-2 border-2 border-transparent hover:border-foreground hover:bg-muted"><Globe size={20} /></a>
              <a href="#" className="hover:text-primary premium-transition p-2 border-2 border-transparent hover:border-foreground hover:bg-muted"><Info size={20} /></a>
              <a href="#" className="hover:text-primary premium-transition p-2 border-2 border-transparent hover:border-foreground hover:bg-muted"><Mail size={20} /></a>
            </div>
          </div>

          <div>
            <h4 className="font-bold font-serif text-lg mb-4 text-foreground border-b-2 border-foreground inline-block pb-1">Product</h4>
            <ul className="space-y-2 text-sm text-muted-foreground font-bold font-sans uppercase tracking-wider mt-2">
              <li><a href="#" className="hover:text-primary premium-transition">Features</a></li>
              <li><a href="#" className="hover:text-primary premium-transition">API</a></li>
              <li><a href="#" className="hover:text-primary premium-transition">Pricing</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold font-serif text-lg mb-4 text-foreground border-b-2 border-foreground inline-block pb-1">Support</h4>
            <ul className="space-y-2 text-sm text-muted-foreground font-bold font-sans uppercase tracking-wider mt-2">
              <li><a href="#" className="hover:text-primary premium-transition">Help</a></li>
              <li><a href="#" className="hover:text-primary premium-transition">Contact</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold font-serif text-lg mb-4 text-foreground border-b-2 border-foreground inline-block pb-1">Legal</h4>
            <ul className="space-y-2 text-sm text-muted-foreground font-bold font-sans uppercase tracking-wider mt-2">
              <li><a href="#" className="hover:text-primary premium-transition">Privacy</a></li>
              <li><a href="#" className="hover:text-primary premium-transition">Terms</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t-2 border-foreground flex flex-col md:flex-row justify-between items-center gap-4 text-xs font-bold uppercase tracking-widest text-muted-foreground">
          <p>© {currentYear} WhatATool Inc. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-foreground">Terms</a>
            <a href="#" className="hover:text-foreground">Privacy</a>
            <a href="#" className="hover:text-foreground">Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
