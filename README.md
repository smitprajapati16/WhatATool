<div align="center">
  <img src="https://storage.ko-fi.com/cdn/kofi6.png?v=6" alt="Buy Me A Coffee" height="36" />
  <h1>✨ WhatATool - AI Photo Editing Suite</h1>
  <p><strong>A sleek, high-performance web application designed to process, upscale, and edit images with surgical precision—powered 100% by local, client-side AI.</strong></p>
  
  [![License](https://img.shields.io/badge/License-PolyForm%20Noncommercial-red.svg)](LICENSE.md)
  
  <br />
  <a href="https://ko-fi.com/Y5B4260ZEI">
    <img src="https://storage.ko-fi.com/cdn/kofi6.png?v=6" alt="Buy Me a Coffee at ko-fi.com" height="48" />
  </a>
</div>

<br />

## 🚀 The Vision

Modern creators need tools that are fast, private, and professional. **WhatATool** was built to solve the frustration of slow, subscription-based, server-dependent converters. 

By bringing advanced AI models directly into the browser, we've created a free local AI image editor that respects user privacy while delivering studio-quality results in seconds. No cloud uploads, no monthly fees, and infinite privacy.

## 🛠️ Tech Stack & Rationale

| Technology | Purpose | Why I used it |
| :--- | :--- | :--- |
| **Next.js 15** | Framework | The gold standard for modern web apps. App Router provides lightning-fast performance and clean project structure. |
| **@imgly/background-removal** | AI Engine | A cutting-edge WASM-based library. It enables **client-side AI processing**, meaning images never leave the user's computer (Privacy First). |
| **Tailwind CSS 4** | Styling | Used for its ultra-fast build times and modern styling capabilities, ensuring a premium aesthetic. |
| **Framer Motion** | Animations | To create a "living" UI. Smooth transitions and micro-interactions make the platform feel premium and responsive. |
| **Radix UI** | Components | Accessible, unstyled primitives used for the tool's modal interface, ensuring top-tier UX and responsiveness. |
| **Lucide React** | Icons | Minimalist, consistent iconography that fits the professional aesthetic. |

## ✨ Core Features

- **Magical AI Background Removal**: Leveraging advanced machine learning models (WASM) to detect subjects and mask backgrounds instantly.
- **Local Image Upscaling**: Enhance and enlarge photos without losing quality.
- **AI Eraser**: Seamlessly remove unwanted objects or text from any picture.
- **Privacy First**: Unlike other platforms, processing happens locally in your browser. Your data stays yours.
- **Premium UI/UX**: A beautiful, minimalist design featuring drag-and-drop uploads, interactive side-by-side comparisons, and HD exports.

## 📂 Project Architecture

The project follows a modular "Section-Component" pattern for maximum scalability:

```text
src/
├── app/               # Next.js App Router (Routes & Layouts)
├── components/        # Reusable UI Primitives (Buttons, Cards, Modals, Ko-Fi)
├── sections/          
│   ├── home/         # Landing page sections (Hero, Testimonials, Suite Grid)
│   └── tool/         # Core AI Processing tools (Upscaler, Eraser, BG Remover)
├── hooks/             # Custom React hooks for state management
└── lib/               # Utility functions and shared library configs
```

## ⚙️ How It Works (The Logic)

1. **The Upload**: The browser reads the image file using `FileReader` and generates a local data URL.
2. **The WASM Engine**: When the user clicks a tool, the engine initializes a WebAssembly environment (e.g. `@imgly/background-removal`).
3. **Local Processing**: The AI model identifies the foreground subject and creates an alpha mask—all utilizing the user's local hardware (CPU/GPU).
4. **The Export**: A `Blob` is generated from the processed image and converted into a downloadable High-Definition PNG.

## ☕ Support the Developer

This open-source background removal suite is entirely free to use and runs offline. If you find it helpful for your personal workflow, please consider buying me a coffee!

<a href="https://ko-fi.com/Y5B4260ZEI">
  <img src="https://storage.ko-fi.com/cdn/kofi2.png?v=3" alt="Buy Me a Coffee at ko-fi.com" height="36" />
</a>

## ⚖️ License & Usage

This project is licensed under the **PolyForm Noncommercial License 1.0.0**. 

You are free to view, learn from, and modify this source code for personal use. **Commercial use, SaaS hosting, or distributing this software for profit is strictly prohibited.** See the [LICENSE.md](LICENSE.md) file for full details.

## 🏁 Getting Started

To run this project locally:

1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open `http://localhost:3000`.

---
*Built with precision and modern AI.*
