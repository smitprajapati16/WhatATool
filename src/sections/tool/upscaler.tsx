"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Upload, Download, Sparkles, Loader2, ZoomIn, RefreshCcw } from "lucide-react";
import { Button } from "../../components/ui/button";
import { Card } from "../../components/ui/card";
import { KofiCta } from "../../components/kofi-cta";
import Pica from "pica";

export function UpscalerTool() {
    const [originalImage, setOriginalImage] = useState<string | null>(null);
    const [resultImage, setResultImage] = useState<string | null>(null);
    
    const [isProcessing, setIsProcessing] = useState(false);
    const [sliderPos, setSliderPos] = useState(50);
    const [scaleMultiplier, setScaleMultiplier] = useState(2); // Default to 2x

    const canvasRef = useRef<HTMLCanvasElement>(null);
    const picaRef = useRef<any>(null);

    useEffect(() => {
        // Initialize pica instantly
        picaRef.current = new Pica({ features: ['js', 'wasm', 'cib'] });
    }, []);

    const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = () => {
                setOriginalImage(reader.result as string);
                setResultImage(null);
            };
            reader.readAsDataURL(file);
        }
    };

    const processImage = async () => {
        if (!originalImage || !picaRef.current) return;
        
        setIsProcessing(true);

        const img = new Image();
        img.src = originalImage;
        await new Promise(r => img.onload = r);

        // Source canvas
        const srcCanvas = document.createElement("canvas");
        srcCanvas.width = img.width;
        srcCanvas.height = img.height;
        const srcCtx = srcCanvas.getContext("2d");
        if (!srcCtx) return;
        srcCtx.drawImage(img, 0, 0);

        // Target canvas (scaled up)
        const targetW = Math.floor(img.width * scaleMultiplier);
        const targetH = Math.floor(img.height * scaleMultiplier);
        
        if (canvasRef.current) {
            canvasRef.current.width = targetW;
            canvasRef.current.height = targetH;
            
            try {
                await picaRef.current.resize(srcCanvas, canvasRef.current, {
                    unsharpAmount: 80,
                    unsharpRadius: 0.6,
                    unsharpThreshold: 2
                });
                setResultImage(canvasRef.current.toDataURL("image/png"));
            } catch (err) {
                console.error("Upscale failed", err);
            }
        }
        
        setIsProcessing(false);
    };

    const downloadResult = () => {
        if (!resultImage) return;
        const link = document.createElement('a');
        link.download = `upscaled-${scaleMultiplier}x-${Date.now()}.png`;
        link.href = resultImage;
        link.click();
    };

    return (
        <section className="w-full flex justify-center pt-10 pb-8 px-4 bg-muted/20 film-grain">
            <div className="w-full max-w-6xl relative z-10">
                <div className="text-center mb-10 border-b-2 border-foreground pb-8">
                    <h2 className="text-4xl font-bold tracking-tight font-serif text-foreground">The Upscaler</h2>
                    <p className="text-muted-foreground mt-3 font-sans italic">Instantly enlarge and sharpen images using lightning-fast mathematical resampling.</p>
                </div>

                <div className="flex flex-col lg:flex-row gap-8">
                    <canvas ref={canvasRef} className="hidden" />

                    <div className="flex-1 bg-background border-2 border-foreground premium-shadow rounded-none overflow-hidden min-h-[500px] relative flex flex-col">
                        {!originalImage ? (
                            <label className="flex-1 flex flex-col items-center justify-center cursor-pointer hover:bg-muted/30 transition-colors p-12 text-center border-4 border-dashed border-transparent hover:border-foreground/20 m-4">
                                <div className="w-20 h-20 bg-muted border-2 border-foreground rounded-full flex items-center justify-center mb-6 shadow-[4px_4px_0px_#2C2A25]">
                                    <ZoomIn size={32} className="text-primary" />
                                </div>
                                <h3 className="text-2xl font-bold font-serif mb-3">Upload to Enlarge</h3>
                                <p className="text-muted-foreground mt-2 font-sans max-w-xs">Drop an image here. It processes instantly via WebAssembly.</p>
                                <input type="file" accept="image/*" className="hidden" onChange={handleUpload} />
                            </label>
                        ) : (
                            <div className="relative w-full flex-1 bg-[#E3DCD0] flex items-center justify-center overflow-hidden border-b-2 border-foreground">
                                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/checkerboard.png')] opacity-10 pointer-events-none" />
                                
                                <img src={originalImage} className="w-full h-full object-contain p-4 absolute inset-0 pointer-events-none" style={{ filter: resultImage ? 'blur(2px)' : 'none' }} alt="Original" />

                                {resultImage && (
                                    <>
                                        <div className="absolute inset-0 p-4 pointer-events-none" style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}>
                                            <img src={resultImage} className="w-full h-full object-contain rendering-pixelated" alt="Result" />
                                        </div>
                                        <div 
                                            className="absolute top-0 bottom-0 w-1 bg-foreground cursor-ew-resize z-20 flex flex-col items-center justify-center hover:bg-primary transition-colors"
                                            style={{ left: `${sliderPos}%`, transform: 'translateX(-50%)' }}
                                            onMouseDown={(e) => {
                                                const container = e.currentTarget.parentElement;
                                                if (!container) return;
                                                const handleMouseMove = (ev: MouseEvent) => {
                                                    const rect = container.getBoundingClientRect();
                                                    const x = Math.max(0, Math.min(ev.clientX - rect.left, rect.width));
                                                    setSliderPos((x / rect.width) * 100);
                                                };
                                                const handleMouseUp = () => {
                                                    window.removeEventListener('mousemove', handleMouseMove);
                                                    window.removeEventListener('mouseup', handleMouseUp);
                                                };
                                                window.addEventListener('mousemove', handleMouseMove);
                                                window.addEventListener('mouseup', handleMouseUp);
                                            }}
                                        >
                                            <div className="w-8 h-8 bg-foreground rounded-full border-2 border-background flex items-center justify-center shadow-lg">
                                                <div className="flex gap-1">
                                                    <div className="w-0.5 h-3 bg-background" /><div className="w-0.5 h-3 bg-background" />
                                                </div>
                                            </div>
                                        </div>
                                        
                                        <div className="absolute top-4 left-4 bg-background border-2 border-foreground px-3 py-1 font-bold text-xs uppercase tracking-wider z-10 shadow-[2px_2px_0px_#2C2A25]">
                                            Original
                                        </div>
                                        <div className="absolute top-4 right-4 bg-primary text-primary-foreground border-2 border-foreground px-3 py-1 font-bold text-xs uppercase tracking-wider z-10 shadow-[2px_2px_0px_#2C2A25]">
                                            {scaleMultiplier}x Enlarge
                                        </div>
                                    </>
                                )}
                            </div>
                        )}
                    </div>

                    <div className="w-full lg:w-96 flex flex-col gap-6 h-full">
                        <Card className="p-6 bg-background border-2 border-foreground premium-shadow flex flex-col h-full">
                            <h4 className="font-bold text-xs uppercase tracking-[0.2em] border-b-2 border-foreground pb-2 mb-6">Resize Settings</h4>
                            
                            <div className="flex-1 space-y-6">
                                <div className="space-y-3">
                                    <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Scale Factor</span>
                                    <div className="flex gap-2">
                                        {[2, 3, 4].map(scale => (
                                            <button 
                                                key={scale}
                                                onClick={() => setScaleMultiplier(scale)}
                                                className={`flex-1 py-3 border-2 font-bold text-sm transition-colors ${scaleMultiplier === scale ? 'bg-primary text-primary-foreground border-foreground shadow-[2px_2px_0px_#2C2A25]' : 'bg-background border-muted hover:border-foreground/50'}`}
                                            >
                                                {scale}x
                                            </button>
                                        ))}
                                    </div>
                                    <p className="text-xs text-muted-foreground font-sans mt-2">WebAssembly Lanczos algorithm ensures clean, artifact-free enlargement.</p>
                                </div>
                            </div>

                            <div className="pt-6 border-t-2 border-foreground space-y-3 mt-8">
                                {!resultImage ? (
                                    <Button 
                                        onClick={processImage}
                                        disabled={isProcessing || !originalImage}
                                        className="w-full gap-2 py-6 text-lg cursor-pointer disabled:opacity-50"
                                    >
                                        {isProcessing ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
                                        {isProcessing ? "Processing..." : `Enlarge ${scaleMultiplier}x`}
                                    </Button>
                                ) : (
                                    <div className="flex flex-col w-full">
                                        <KofiCta />
                                        <Button 
                                            onClick={downloadResult}
                                            className="w-full gap-2 py-6 text-lg cursor-pointer bg-secondary text-secondary-foreground border-2 border-foreground hover:bg-secondary/90 shadow-[2px_2px_0px_#2C2A25]"
                                        >
                                            <Download size={18} />
                                            Download {scaleMultiplier}x Image
                                        </Button>
                                    </div>
                                )}
                                
                                {originalImage && (
                                    <Button 
                                        variant="ghost"
                                        onClick={() => { setOriginalImage(null); setResultImage(null); }}
                                        className="w-full gap-2 py-4 text-xs font-bold uppercase tracking-wider text-muted-foreground"
                                    >
                                        <RefreshCcw size={14} /> Start Over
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
