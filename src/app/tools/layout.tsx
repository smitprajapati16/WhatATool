import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tools | WhatATool",
  description: "A suite of premium photo editing tools.",
};

export default function ToolsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background pt-20">
      {/* Secondary Navigation for Tools can go here later if needed */}
      {children}
    </div>
  );
}
