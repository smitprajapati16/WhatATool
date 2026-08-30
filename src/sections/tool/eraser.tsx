"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Upload, Download, Sparkles, Loader2, Eraser as EraserIcon, RefreshCcw, Undo } from "lucide-react";
import { Button } from "../../components/ui/button";
import { Card } from "../../components/ui/card";
import { KofiCta } from "../../components/kofi-cta";

export function EraserTool() {
    const [originalImage, setOriginalImage] = useState<string | null>(null);
    const [resultImage, setResultImage] = useState<string | null>(null);
    const originalDimsRef = useRef<{width: number, height: number} | null>(null);
    
    const [isProcessing, setIsProcessing] = useState(false);
    const [brushSize, setBrushSize] = useState(30);
    
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const displayCanvasRef = useRef<HTMLCanvasElement>(null);
    const maskCanvasRef = useRef<HTMLCanvasElement>(null);
    
    const [isDrawing, setIsDrawing] = useState(false);
    const [hasMask, setHasMask] = useState(false);

    const initCanvases = useCallback(() => {
        if (!originalImage || !displayCanvasRef.current || !maskCanvasRef.current) return;
        
        const img = new Image();
        img.src = originalImage;
        img.onload = () => {
            const displayCanvas = displayCanvasRef.current!;
            const maskCanvas = maskCanvasRef.current!;
            const container = displayCanvas.parentElement;
            if (!container) return;

            const containerW = container.clientWidth - 32;
            const containerH = 600;
            const ratio = Math.min(containerW / img.width, containerH / img.height);
            
            const targetW = img.width * ratio;
            const targetH = img.height * ratio;

            displayCanvas.width = targetW;
            displayCanvas.height = targetH;
            maskCanvas.width = targetW;
            maskCanvas.height = targetH;

            const dCtx = displayCanvas.getContext('2d');
            if (dCtx) dCtx.drawImage(img, 0, 0, targetW, targetH);
        };
    }, [originalImage]);

    useEffect(() => {
        initCanvases();
        window.addEventListener('resize', initCanvases);
        return () => window.removeEventListener('resize', initCanvases);
    }, [initCanvases]);

    const getCoordinates = (e: React.MouseEvent | React.TouchEvent) => {
        const canvas = maskCanvasRef.current;
        if (!canvas) return { x: 0, y: 0 };
        
        const rect = canvas.getBoundingClientRect();
        let clientX, clientY;
        
        if ('touches' in e) {
            clientX = e.touches[0].clientX;
            clientY = e.touches[0].clientY;
        } else {
            clientX = (e as React.MouseEvent).clientX;
            clientY = (e as React.MouseEvent).clientY;
        }
        
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        
        return {
            x: (clientX - rect.left) * scaleX,
            y: (clientY - rect.top) * scaleY
        };
    };

    const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
        e.preventDefault();
        setIsDrawing(true);
        const { x, y } = getCoordinates(e);
        const ctx = maskCanvasRef.current?.getContext('2d');
        if (!ctx) return;
        
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.lineWidth = brushSize;
        ctx.strokeStyle = 'rgba(255, 0, 0, 0.6)';
        ctx.lineTo(x, y);
        ctx.stroke();
    };

    const draw = (e: React.MouseEvent | React.TouchEvent) => {
        e.preventDefault();
        if (!isDrawing) return;
        const { x, y } = getCoordinates(e);
        const ctx = maskCanvasRef.current?.getContext('2d');
        if (!ctx) return;
        
        ctx.lineTo(x, y);
        ctx.stroke();
        setHasMask(true);
    };

    const stopDrawing = () => {
        setIsDrawing(false);
        const ctx = maskCanvasRef.current?.getContext('2d');
        if (ctx) ctx.closePath();
    };

    const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = () => {
                setOriginalImage(reader.result as string);
                setResultImage(null);
                setHasMask(false);
            };
            reader.readAsDataURL(file);
        }
    };

    // Very fast JS Content-Aware Fill (Iterative Diffusion)
    const processImage = async () => {
        if (!originalImage || !maskCanvasRef.current) return;
        setIsProcessing(true);
        
        // Use a slight timeout to allow UI to show "Processing..." state before blocking the main thread
        setTimeout(async () => {
            try {
                const img = new Image();
                img.src = originalImage;
                await new Promise(r => img.onload = r);
                
                originalDimsRef.current = { width: img.width, height: img.height };
                
                // For performance in JS, we process on a maximum 800x800 canvas
                const MAX_DIM = 800;
                const ratio = Math.min(MAX_DIM / img.width, MAX_DIM / img.height, 1);
                const targetW = Math.floor(img.width * ratio);
                const targetH = Math.floor(img.height * ratio);

                const procCanvas = document.createElement("canvas");
                procCanvas.width = targetW;
                procCanvas.height = targetH;
                const procCtx = procCanvas.getContext("2d", { willReadFrequently: true });
                if (!procCtx) throw new Error("Could not get context");
                
                // Draw original scaled
                procCtx.drawImage(img, 0, 0, targetW, targetH);
                const imgData = procCtx.getImageData(0, 0, targetW, targetH);
                
                // Draw mask scaled
                procCtx.clearRect(0, 0, targetW, targetH);
                procCtx.drawImage(maskCanvasRef.current!, 0, 0, targetW, targetH);
                const maskData = procCtx.getImageData(0, 0, targetW, targetH);
                
                // Perform classical JS smudging (Iterative Diffusion)
                const data = imgData.data;
                const mask = maskData.data;
                const width = targetW;
                const height = targetH;
                
                // Find all masked pixels
                const maskedIndices = [];
                for (let i = 0; i < mask.length; i += 4) {
                    if (mask[i + 3] > 10) { // If alpha > 10, it's masked
                        maskedIndices.push(i);
                    }
                }
                
                // Iteratively diffuse colors from the edges inward
                const iterations = 50; 
                for (let iter = 0; iter < iterations; iter++) {
                    const temp = new Uint8ClampedArray(data);
                    for (let m = 0; m < maskedIndices.length; m++) {
                        const i = maskedIndices[m];
                        const x = (i / 4) % width;
                        const y = Math.floor((i / 4) / width);
                        
                        let r = 0, g = 0, b = 0, count = 0;
                        
                        // Sample 8 neighbors
                        for (let dy = -1; dy <= 1; dy++) {
                            for (let dx = -1; dx <= 1; dx++) {
                                if (dx === 0 && dy === 0) continue;
                                const nx = x + dx;
                                const ny = y + dy;
                                if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
                                    const ni = (ny * width + nx) * 4;
                                    r += temp[ni];
                                    g += temp[ni + 1];
                                    b += temp[ni + 2];
                                    count++;
                                }
                            }
                        }
                        
                        if (count > 0) {
                            data[i] = r / count;
                            data[i + 1] = g / count;
                            data[i + 2] = b / count;
                        }
                    }
                }
                
                // Put modified data back
                procCtx.putImageData(imgData, 0, 0);
                
                // Restore original dimensions
                if (canvasRef.current && originalDimsRef.current) {
                    canvasRef.current.width = originalDimsRef.current.width;
                    canvasRef.current.height = originalDimsRef.current.height;
                    const finalCtx = canvasRef.current.getContext('2d');
                    if (finalCtx) {
                        finalCtx.drawImage(procCanvas, 0, 0, originalDimsRef.current.width, originalDimsRef.current.height);
                        setResultImage(canvasRef.current.toDataURL("image/png"));
                    }
                }
            } catch (err) {
                console.error(err);
            } finally {
                setIsProcessing(false);
            }
        }, 50); // Short timeout to let UI update
    };

    const downloadResult = () => {
        if (!resultImage) return;
        const link = document.createElement('a');
        link.download = `erased-${Date.now()}.png`;
        link.href = resultImage;
        link.click();
    };

    const clearMask = () => {
        const ctx = maskCanvasRef.current?.getContext('2d');
        if (ctx && maskCanvasRef.current) {
            ctx.clearRect(0, 0, maskCanvasRef.current.width, maskCanvasRef.current.height);
            setHasMask(false);
        }
    };

    return (
        <section className="w-full flex justify-center pt-10 pb-8 px-4 bg-muted/20 film-grain">
            <div className="w-full max-w-6xl relative z-10">
                <div className="text-center mb-10 border-b-2 border-foreground pb-8">
                    <h2 className="text-4xl font-bold tracking-tight font-serif text-foreground">The Eraser</h2>
                    <p className="text-muted-foreground mt-3 font-sans italic">Instantly smudge and blend away unwanted blemishes using lightning-fast mathematical diffusion.</p>
                </div>

                <div className="flex flex-col lg:flex-row gap-8">
                    <canvas ref={canvasRef} className="hidden" />

                    <div className="flex-1 bg-background border-2 border-foreground premium-shadow rounded-none overflow-hidden min-h-[500px] relative flex flex-col items-center justify-center p-4">
                        {!originalImage ? (
                            <label className="w-full h-full flex flex-col items-center justify-center cursor-pointer hover:bg-muted/30 transition-colors p-12 text-center border-4 border-dashed border-transparent hover:border-foreground/20">
                                <div className="w-20 h-20 bg-muted border-2 border-foreground rounded-full flex items-center justify-center mb-6 shadow-[4px_4px_0px_#2C2A25]">
                                    <EraserIcon size={32} className="text-primary" />
                                </div>
                                <h3 className="text-2xl font-bold font-serif mb-3">Upload to Erase</h3>
                                <p className="text-muted-foreground mt-2 font-sans max-w-xs">Drop a photo here. Fast local JS diffusion will blend away blemishes instantly.</p>
                                <input type="file" accept="image/*" className="hidden" onChange={handleUpload} />
                            </label>
                        ) : resultImage ? (
                            <div className="relative w-full h-full flex items-center justify-center bg-[#E3DCD0]">
                                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/checkerboard.png')] opacity-10 pointer-events-none" />
                                <img src={resultImage} className="max-w-full max-h-full object-contain shadow-2xl relative z-10" alt="Result" />
                            </div>
                        ) : (
                            <div className="relative w-full h-full flex items-center justify-center bg-[#E3DCD0] cursor-crosshair group touch-none">
                                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/checkerboard.png')] opacity-10 pointer-events-none" />
                                
                                <canvas ref={displayCanvasRef} className="absolute z-10 shadow-2xl pointer-events-none" />
                                <canvas 
                                    ref={maskCanvasRef} 
                                    className="absolute z-20 opacity-80"
                                    onMouseDown={startDrawing}
                                    onMouseMove={draw}
                                    onMouseUp={stopDrawing}
                                    onMouseOut={stopDrawing}
                                    onTouchStart={startDrawing}
                                    onTouchMove={draw}
                                    onTouchEnd={stopDrawing}
                                />
                                
                                <div 
                                    className="absolute rounded-full border-2 border-primary bg-primary/20 pointer-events-none z-30 transition-opacity duration-150 opacity-0 group-hover:opacity-100 hidden md:block mix-blend-difference"
                                    style={{
                                        width: brushSize,
                                        height: brushSize,
                                        transform: `translate(-50%, -50%)`,
                                    }}
                                    id="brush-cursor"
                                />
                            </div>
                        )}
                    </div>

                    <div className="w-full lg:w-96 flex flex-col gap-6 h-full">
                        <Card className="p-6 bg-background border-2 border-foreground premium-shadow flex flex-col h-full">
                            <h4 className="font-bold text-xs uppercase tracking-[0.2em] border-b-2 border-foreground pb-2 mb-6">Eraser Tools</h4>
                            
                            <div className="flex-1 space-y-6">
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center">
                                        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Brush Size</span>
                                        <span className="font-mono text-sm bg-muted px-2 py-1">{brushSize}px</span>
                                    </div>
                                    <input 
                                        type="range" 
                                        min="5" 
                                        max="100" 
                                        value={brushSize} 
                                        onChange={(e) => setBrushSize(parseInt(e.target.value))}
                                        className="w-full appearance-none bg-muted h-2 rounded-full outline-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:rounded-none [&::-webkit-slider-thumb]:bg-primary [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-foreground cursor-ew-resize"
                                        disabled={!!resultImage || !originalImage}
                                    />
                                    
                                    <p className="text-xs text-muted-foreground font-sans mt-4">Paint over the blemishes. The algorithmic diffusion will instantly smudge the surrounding colors inward.</p>
                                </div>
                            </div>

                            <div className="pt-6 border-t-2 border-foreground space-y-3 mt-8">
                                {!resultImage ? (
                                    <>
                                        <Button 
                                            onClick={processImage}
                                            disabled={isProcessing || !originalImage || !hasMask}
                                            className="w-full gap-2 py-6 text-lg cursor-pointer disabled:opacity-50"
                                        >
                                            {isProcessing ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
                                            {isProcessing ? "Smudging..." : "Erase Selection"}
                                        </Button>
                                        
                                        <Button 
                                            variant="outline"
                                            onClick={clearMask}
                                            disabled={!hasMask || isProcessing}
                                            className="w-full gap-2 py-4 border-2 border-foreground"
                                        >
                                            <Undo size={14} /> Clear Mask
                                        </Button>
                                    </>
                                ) : (
                                    <div className="flex flex-col w-full">
                                        <KofiCta />
                                        <Button 
                                            onClick={downloadResult}
                                            className="w-full gap-2 py-6 text-lg cursor-pointer bg-secondary text-secondary-foreground border-2 border-foreground hover:bg-secondary/90 shadow-[2px_2px_0px_#2C2A25]"
                                        >
                                            <Download size={18} />
                                            Download Image
                                        </Button>
                                    </div>
                                )}
                                
                                {originalImage && (
                                    <Button 
                                        variant="ghost"
                                        onClick={() => { setOriginalImage(null); setResultImage(null); setHasMask(false); }}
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
