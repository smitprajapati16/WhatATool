"use client";

import Image from "next/image";

export function KofiWidget() {
  return (
    <div className="fixed bottom-4 right-4 md:bottom-6 md:right-6 z-50 hover:scale-105 transition-transform duration-200 premium-shadow rounded-lg overflow-hidden">
      <a href='https://ko-fi.com/Y5B4260ZEI' target='_blank' rel="noopener noreferrer" className="block">
        <img 
          className="h-8 md:h-12 w-auto border-0 block"
          src='https://storage.ko-fi.com/cdn/kofi6.png?v=6' 
          alt='Buy Me a Coffee' 
        />
      </a>
    </div>
  );
}
