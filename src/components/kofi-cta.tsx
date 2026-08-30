"use client";

import { Coffee } from "lucide-react";
import { Button } from "./ui/button";

export function KofiCta() {
  return (
    <a href="https://ko-fi.com/Y5B4260ZEI" target="_blank" rel="noopener noreferrer" className="block w-full mb-3">
      <Button variant="outline" className="w-full gap-2 border-2 border-foreground hover:bg-[#FF5E5B] hover:text-white hover:border-[#FF5E5B] transition-colors py-3 md:py-6 text-sm font-bold shadow-[2px_2px_0px_#2C2A25]">
        <Coffee size={16} />
        Buy Me a Coffee
      </Button>
    </a>
  );
}
