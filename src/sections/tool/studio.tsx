"use client";

import { useState, useRef, useEffect } from "react";
import { Upload, Download, Loader2, Image as ImageIcon, Sparkles, SlidersHorizontal, Sun, Layers } from "lucide-react";
import { Button } from "../../components/ui/button";
import { Card, CardContent } from "../../components/ui/card";
import { KofiCta } from "../../components/kofi-cta";
import { motion } from "framer-motion";
import Link from "next/link";

export default function Studio() {
    const [image, setImage] = useState<string | null>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const sourceImageRef = useRef<HTMLImageElement | null>(null);

    // Shadow States
    const [shadowOffsetX, setShadowOffsetX] = useState(10);
    const [shadowOffsetY, setShadowOffsetY] = useState(15);
    const [shadowBlur, setShadowBlur] = useState(20);
    const [shadowOpacity, setShadowOpacity] = useState(40);
    const [shadowColor, setShadowColor] = useState("#000000");

    // Background States
    const [bgColor, setBgColor] = useState("#f4f0ea");

    // Processed result
    const [result, setResult] = useState<string | null>(null);

    // Image Scale
    const [imageScale, setImageScale] = useState(80);

    const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = () => {
            const img = new Image();
            img.onload = () => {
                sourceImageRef.current = img;
                setImage(reader.result as string);
                setResult(null);
            };
            img.src = reader.result as string;
        };
        reader.readAsDataURL(file);
    };

    const drawCanvas = () => {
        if (!sourceImageRef.current || !canvasRef.current) return;

        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const img = sourceImageRef.current;

        if (canvas.width !== img.width) canvas.width = img.width;
        if (canvas.height !== img.height) canvas.height = img.height;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (bgColor !== 'transparent') {
            ctx.fillStyle = bgColor;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }

        const hex = shadowColor.replace('#', '');
        const r = parseInt(hex.substring(0, 2), 16) || 0;
        const g = parseInt(hex.substring(2, 4), 16) || 0;
        const b = parseInt(hex.substring(4, 6), 16) || 0;

        ctx.shadowColor = `rgba(${r}, ${g}, ${b}, ${shadowOpacity / 100})`;
        ctx.shadowBlur = shadowBlur;
        ctx.shadowOffsetX = shadowOffsetX;
        ctx.shadowOffsetY = shadowOffsetY;

        const scale = imageScale / 100;
        const scaledWidth = img.width * scale;
        const scaledHeight = img.height * scale;
        const x = (canvas.width - scaledWidth) / 2;
        const y = (canvas.height - scaledHeight) / 2;

        ctx.drawImage(img, x, y, scaledWidth, scaledHeight);

        // Reset shadow so it doesn't affect subsequent draws
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;

        setResult(canvas.toDataURL("image/png"));
    };

    // Redraw when settings change
    useEffect(() => {
        drawCanvas();
    }, [image, shadowOffsetX, shadowOffsetY, shadowBlur, shadowOpacity, shadowColor, bgColor, imageScale]);

    const handleDownload = () => {
        if (!result) return;
        const link = document.createElement("a");
        link.href = result;
        link.download = "studio-shot.png";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <section className="w-full flex justify-center pt-10 pb-8 px-4 bg-muted/20 film-grain">
            <div className="w-full max-w-6xl relative z-10">
                <div className="text-center mb-10 border-b-2 border-foreground pb-8">
                    <h2 className="text-4xl font-bold tracking-tight font-serif text-foreground">The Studio</h2>
                    <p className="text-muted-foreground mt-3 font-sans italic">Create professional product shots with premium shadows and backdrops.</p>
                </div>

                <div className="grid lg:grid-cols-12 gap-8 items-stretch">
                    <div className="lg:col-span-8 h-full">
                        <Card className="overflow-hidden border-dashed border-2 border-foreground bg-background premium-transition relative h-full min-h-[400px] flex flex-col">
                            <CardContent className="p-0 flex-1 flex flex-col">
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleUpload}
                                    className="hidden"
                                    id="upload-studio"
                                    ref={(input) => {
                                        if (input) {
                                            (window as any)._fileInputStudio = input;
                                        }
                                    }}
                                />

                                {!image ? (
                                    <div
                                        onClick={() => (window as any)._fileInputStudio?.click()}
                                        className="cursor-pointer flex flex-col items-center justify-center min-h-[500px] p-12 text-center"
                                    >
                                        <div className="w-20 h-20 rounded-full border-2 border-foreground bg-muted flex items-center justify-center mb-6 shadow-[4px_4px_0px_#2C2A25]">
                                            <Upload className="w-8 h-8 text-foreground" />
                                        </div>
                                        <h3 className="text-2xl font-bold mb-3 text-balance font-serif">
                                            Upload a transparent image
                                        </h3>
                                        <p className="text-sm text-muted-foreground max-w-xs mx-auto font-sans">
                                            Use images from the Background Remover for best results.
                                        </p>
                                        <div className="flex flex-col sm:flex-row gap-4 mt-8 relative z-10 w-full px-4 sm:px-0">
                                                <Button
                                                    variant="outline"
                                                    className="cursor-pointer w-full"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        (window as any)._fileInputStudio?.click();
                                                    }}
                                                >
                                                    Select File
                                                </Button>
                                                <Link href="/tools/remove-bg" onClick={(e) => e.stopPropagation()} className="w-full">
                                                    <Button variant="ghost" className="cursor-pointer text-muted-foreground underline w-full">
                                                        Need to remove BG first?
                                                    </Button>
                                                </Link>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="relative w-full flex-1 flex items-center justify-center overflow-hidden min-h-[500px]">
                                        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/checkerboard.png')] opacity-10" />
                                        <canvas
                                            ref={canvasRef}
                                            className="max-w-full max-h-full object-contain relative z-10 shadow-xl"
                                        />
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    <div className="lg:col-span-4 h-full">
                        <Card className="p-6 flex flex-col h-full bg-background border-2 border-foreground premium-shadow">
                            <div className="flex-1 space-y-8">
                                <div>
                                    <h4 className="font-bold text-xs uppercase tracking-[0.2em] text-foreground mb-4 border-b-2 border-foreground pb-2 flex items-center gap-2">
                                        <Sun size={14} /> Lighting & Shadows
                                    </h4>

                                    <div className="space-y-5">
                                        <div className="space-y-2">
                                            <div className="flex justify-between">
                                                <label className="text-[10px] font-bold uppercase tracking-wider text-foreground">Subject Scale</label>
                                                <span className="text-[10px] font-bold font-sans text-muted-foreground">{imageScale}%</span>
                                            </div>
                                            <input type="range" min="10" max="100" value={imageScale} onChange={(e) => setImageScale(Number(e.target.value))} className="w-full accent-primary" />
                                        </div>
                                        <div className="space-y-2">
                                            <div className="flex justify-between">
                                                <label className="text-[10px] font-bold uppercase tracking-wider text-foreground">Blur Radius</label>
                                                <span className="text-[10px] font-bold font-sans text-muted-foreground">{shadowBlur}px</span>
                                            </div>
                                            <input type="range" min="0" max="100" value={shadowBlur} onChange={(e) => setShadowBlur(Number(e.target.value))} className="w-full accent-primary" />
                                        </div>
                                        <div className="space-y-2">
                                            <div className="flex justify-between">
                                                <label className="text-[10px] font-bold uppercase tracking-wider text-foreground">Opacity</label>
                                                <span className="text-[10px] font-bold font-sans text-muted-foreground">{shadowOpacity}%</span>
                                            </div>
                                            <input type="range" min="0" max="100" value={shadowOpacity} onChange={(e) => setShadowOpacity(Number(e.target.value))} className="w-full accent-primary" />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <div className="flex justify-between">
                                                    <label className="text-[10px] font-bold uppercase tracking-wider text-foreground">X Offset</label>
                                                    <span className="text-[10px] font-bold font-sans text-muted-foreground">{shadowOffsetX}px</span>
                                                </div>
                                                <input type="range" min="-50" max="50" value={shadowOffsetX} onChange={(e) => setShadowOffsetX(Number(e.target.value))} className="w-full accent-primary" />
                                            </div>
                                            <div className="space-y-2">
                                                <div className="flex justify-between">
                                                    <label className="text-[10px] font-bold uppercase tracking-wider text-foreground">Y Offset</label>
                                                    <span className="text-[10px] font-bold font-sans text-muted-foreground">{shadowOffsetY}px</span>
                                                </div>
                                                <input type="range" min="-50" max="50" value={shadowOffsetY} onChange={(e) => setShadowOffsetY(Number(e.target.value))} className="w-full accent-primary" />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <h4 className="font-bold text-xs uppercase tracking-[0.2em] text-foreground mb-4 border-b-2 border-foreground pb-2 flex items-center gap-2">
                                        <Layers size={14} /> Backdrop
                                    </h4>

                                    <div className="space-y-3">
                                        <label className="text-[10px] font-bold uppercase tracking-wider text-foreground">Background Color</label>
                                        <div className="flex gap-2 items-center">
                                            <input
                                                type="color"
                                                value={bgColor !== 'transparent' ? bgColor : '#ffffff'}
                                                onChange={(e) => setBgColor(e.target.value)}
                                                className="w-10 h-10 rounded border-2 border-foreground p-0 cursor-pointer"
                                            />
                                            <input
                                                type="text"
                                                value={bgColor}
                                                onChange={(e) => setBgColor(e.target.value)}
                                                className="text-xs font-mono border-2 border-foreground rounded px-2 py-2 w-28 bg-background focus:outline-none focus:border-primary"
                                                placeholder="#HEX or transparent"
                                            />
                                        </div>

                                        <div className="flex gap-2 mt-2 flex-wrap">
                                            {['#f4f0ea', '#2c2a25', '#d96c4a', '#3a5a40', '#ffffff', '#000000', 'transparent'].map(color => (
                                                <button
                                                    key={color}
                                                    onClick={() => setBgColor(color)}
                                                    className={`w-6 h-6 rounded-full border-2 ${bgColor === color ? 'border-primary' : 'border-foreground/20'}`}
                                                    style={{ backgroundColor: color === 'transparent' ? '#ccc' : color }}
                                                    title={color}
                                                >
                                                    {color === 'transparent' && <span className="block w-full h-full bg-[url('https://www.transparenttextures.com/patterns/checkerboard.png')] opacity-30 rounded-full" />}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="pt-6 mt-8 border-t-2 border-foreground">
                                {image ? (
                                    <div className="flex flex-col gap-2 w-full">
                                        <KofiCta />
                                        <Button 
                                            className="w-full gap-2 py-6 text-lg bg-secondary text-secondary-foreground border-2 border-foreground hover:bg-secondary/90 shadow-[2px_2px_0px_#2C2A25]"
                                            onClick={handleDownload}
                                        >
                                            <Download size={18} /> Download Shot
                                        </Button>
                                    </div>
                                ) : (
                                    <Button
                                        className="w-full gap-2 py-6 text-lg cursor-pointer"
                                        onClick={handleDownload}
                                        disabled={!image}
                                    >
                                        <Download size={18} /> Download Shot
                                    </Button>
                                )}
                                {image && (
                                    <Button
                                        variant="ghost"
                                        className="w-full mt-2 text-xs font-bold uppercase tracking-wider text-muted-foreground cursor-pointer"
                                        onClick={() => {
                                            setImage(null);
                                            setResult(null);
                                        }}
                                    >
                                        Start Over
                                    </Button>
                                )}
                            </div>
                        </Card>
                    </div>
                </div>
            </div>
        </section>
    );
}
