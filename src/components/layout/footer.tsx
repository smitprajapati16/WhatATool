import { Mail, Wand2 } from "lucide-react";

const GithubIcon = ({ size = 20 }: { size?: number }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.02c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A4.8 4.8 0 0 0 8 18v4"></path>
  </svg>
);

const LinkedinIcon = ({ size = 20 }: { size?: number }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path>
    <rect x="2" y="9" width="4" height="12"></rect>
    <circle cx="4" cy="4" r="2"></circle>
  </svg>
);

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-background border-t-4 border-foreground py-10 film-grain relative">
      <div className="container-custom relative z-10">
        <div className="flex flex-col items-center justify-center text-center">
          <a href="#" className="flex items-center justify-center gap-2 text-2xl font-bold tracking-tight font-serif text-foreground hover:text-primary premium-transition">
            <Wand2 size={28} className="text-primary" />
            WhatATool
          </a>
          <p className="mt-4 text-sm text-muted-foreground leading-relaxed font-sans max-w-md mx-auto">
            The world's most elegant AI photo editing suite. 
            Classic quality, fast processing, and 100% automatic.
          </p>
          <div className="mt-8 flex flex-col items-center">
            <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] mb-3 text-muted-foreground">Contact Info</h4>
            <div className="flex items-center justify-center gap-4 text-foreground">
              <a href="https://github.com/smitprajapati16" target="_blank" rel="noopener noreferrer" className="hover:text-primary premium-transition p-2 border-2 border-transparent hover:border-foreground hover:bg-muted"><GithubIcon size={20} /></a>
              <a href="https://www.linkedin.com/in/smitprajapati1607/" target="_blank" rel="noopener noreferrer" className="hover:text-primary premium-transition p-2 border-2 border-transparent hover:border-foreground hover:bg-muted"><LinkedinIcon size={20} /></a>
              <a href="https://mail.google.com/mail/?view=cm&fs=1&to=smitprajapati1607@gmail.com" target="_blank" rel="noopener noreferrer" className="hover:text-primary premium-transition p-2 border-2 border-transparent hover:border-foreground hover:bg-muted" title="Email me"><Mail size={20} /></a>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t-2 border-foreground flex justify-center items-center text-center text-xs font-bold uppercase tracking-widest text-muted-foreground">
          <p>© {currentYear} WhatATool Inc. All rights reserved. Made by Smit.</p>
        </div>
      </div>
    </footer>
  );
}
