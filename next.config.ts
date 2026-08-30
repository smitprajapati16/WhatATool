import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Removed COOP and COEP headers to allow third-party scripts (like Ko-fi) and media to load.
  // @imgly/background-removal will automatically fallback to single-threaded WebAssembly, which works perfectly fine.
};

export default nextConfig;
