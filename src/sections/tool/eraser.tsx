"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Upload, Download, Sparkles, Loader2, Eraser as EraserIcon, RefreshCcw, Undo, Undo2, Redo2 } from "lucide-react";
import { Button } from "../../components/ui/button";
import { Card } from "../../components/ui/card";
import { KofiCta } from "../../components/kofi-cta";

export function EraserTool() {
    const [originalImage, setOriginalImage] = useState<string | null>(null);
    const [resultImage, setResultImage] = useState<string | null>(null);
    const originalDimsRef = useRef<{width: number, height: number} | null>(null);
    
    const [isProcessing, setIsProcessing] = useState(false);
    const [brushSize, setBrushSize] = useState(30);
    const [zoom, setZoom] = useState(100);
    
    const [history, setHistory] = useState<string[]>([]);
    const [historyIndex, setHistoryIndex] = useState(-1);
    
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
            const container = displayCanvas.parentElement?.parentElement;
            if (!container) return;

            const isMobile = window.innerWidth < 768;
            const containerW = isMobile ? window.innerWidth - 32 : container.clientWidth - 32;
            const containerH = isMobile ? window.innerHeight * 0.5 : (container.clientHeight > 100 ? container.clientHeight - 32 : 600);
            const ratio = Math.min(containerW / img.width, containerH / img.height);
            
            const targetW = img.width * ratio;
            const targetH = img.height * ratio;

            const dpr = window.devicePixelRatio || 1;
            
            displayCanvas.width = targetW * dpr;
            displayCanvas.height = targetH * dpr;
            displayCanvas.style.width = `${targetW}px`;
            displayCanvas.style.height = `${targetH}px`;
            
            maskCanvas.width = targetW * dpr;
            maskCanvas.height = targetH * dpr;
            maskCanvas.style.width = `${targetW}px`;
            maskCanvas.style.height = `${targetH}px`;

            const dCtx = displayCanvas.getContext('2d');
            if (dCtx) {
                dCtx.scale(dpr, dpr);
                dCtx.drawImage(img, 0, 0, targetW, targetH);
            }
            
            const mCtx = maskCanvas.getContext('2d');
            if (mCtx) {
                mCtx.scale(dpr, dpr);
            }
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
        
        // Account for Retina dpr when calculating logical coordinates
        const dpr = window.devicePixelRatio || 1;
        const logicalWidth = canvas.width / dpr;
        const logicalHeight = canvas.height / dpr;
        
        const scaleX = logicalWidth / rect.width;
        const scaleY = logicalHeight / rect.height;
        
        return {
            x: (clientX - rect.left) * scaleX,
            y: (clientY - rect.top) * scaleY
        };
    };

    const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
        if ('button' in e && e.button !== 0) return; // Only draw on left click
        if (e.cancelable) e.preventDefault();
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
        setHasMask(true);
    };

    const draw = (e: React.MouseEvent | React.TouchEvent) => {
        if ('button' in e && e.button !== 0) return;
        if (e.cancelable) e.preventDefault();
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
                const result = reader.result as string;
                setOriginalImage(result);
                setHistory([result]);
                setHistoryIndex(0);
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
                
                // Process at FULL resolution so image quality is not degraded!
                const targetW = img.width;
                const targetH = img.height;
                
                const procCanvas = document.createElement("canvas");
                procCanvas.width = targetW;
                procCanvas.height = targetH;
                const procCtx = procCanvas.getContext("2d", { willReadFrequently: true });
                if (!procCtx) throw new Error("Could not get context");
                
                // Draw original full-res
                procCtx.drawImage(img, 0, 0, targetW, targetH);
                const imgData = procCtx.getImageData(0, 0, targetW, targetH);
                
                // Draw mask (it will automatically scale from screen resolution to full resolution)
                procCtx.clearRect(0, 0, targetW, targetH);
                procCtx.drawImage(maskCanvasRef.current!, 0, 0, targetW, targetH);
                const maskData = procCtx.getImageData(0, 0, targetW, targetH);
                
                const data = imgData.data;
                const mask = maskData.data;
                const width = targetW;
                const height = targetH;
                
                // 1. Compute bounding box of mask for performance
                const isMasked = new Uint8Array(width * height);
                let minX = width, minY = height, maxX = 0, maxY = 0;
                let hasMaskLocal = false;
                
                for (let y = 0; y < height; y++) {
                    for (let x = 0; x < width; x++) {
                        const idx = y * width + x;
                        if (mask[idx * 4 + 3] > 10) { // Masked
                            isMasked[idx] = 1;
                            hasMaskLocal = true;
                            if (x < minX) minX = x;
                            if (x > maxX) maxX = x;
                            if (y < minY) minY = y;
                            if (y > maxY) maxY = y;
                        }
                    }
                }
                
                if (!hasMaskLocal) {
                    setIsProcessing(false);
                    return;
                }
                
                // Expand bounding box slightly for sampling
                minX = Math.max(0, minX - 5);
                minY = Math.max(0, minY - 5);
                maxX = Math.min(width - 1, maxX + 5);
                maxY = Math.min(height - 1, maxY + 5);
                
                // 2. Onion-peel inpainting (pulls colors from edges inward to blend seamlessly)
                let remainingMasked = true;
                const tempColor = new Uint8ClampedArray(width * height * 3);
                let iterCount = 0;
                
                while (remainingMasked && iterCount < 300) {
                    remainingMasked = false;
                    const toUnmask = [];
                    
                    for (let y = minY; y <= maxY; y++) {
                        for (let x = minX; x <= maxX; x++) {
                            const idx = y * width + x;
                            if (isMasked[idx]) {
                                remainingMasked = true; // Still work to do
                                
                                let r = 0, g = 0, b = 0, count = 0;
                                // Check a 5x5 grid around the pixel for unmasked neighbors
                                for (let dy = -2; dy <= 2; dy++) {
                                    for (let dx = -2; dx <= 2; dx++) {
                                        if (dx === 0 && dy === 0) continue;
                                        const nx = x + dx;
                                        const ny = y + dy;
                                        if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
                                            const nIdx = ny * width + nx;
                                            if (!isMasked[nIdx]) {
                                                const p = nIdx * 4;
                                                r += data[p];
                                                g += data[p + 1];
                                                b += data[p + 2];
                                                count++;
                                            }
                                        }
                                    }
                                }
                                
                                // If touching an edge, average the edge colors
                                if (count > 0) {
                                    tempColor[idx * 3] = r / count;
                                    tempColor[idx * 3 + 1] = g / count;
                                    tempColor[idx * 3 + 2] = b / count;
                                    toUnmask.push(idx);
                                }
                            }
                        }
                    }
                    
                    // Apply new colors and mark them as unmasked for the next peel
                    for (let i = 0; i < toUnmask.length; i++) {
                        const idx = toUnmask[i];
                        isMasked[idx] = 0;
                        const p = idx * 4;
                        data[p] = tempColor[idx * 3];
                        data[p + 1] = tempColor[idx * 3 + 1];
                        data[p + 2] = tempColor[idx * 3 + 2];
                    }
                    iterCount++;
                }
                
                // 3. Smooth the inpainted region to hide onion-layer artifacts
                for (let blurPass = 0; blurPass < 2; blurPass++) {
                    const blurTemp = new Uint8ClampedArray(data);
                    for (let y = minY; y <= maxY; y++) {
                        for (let x = minX; x <= maxX; x++) {
                            const idx = y * width + x;
                            if (mask[idx * 4 + 3] > 10) { // Was originally masked
                                let r = 0, g = 0, b = 0, count = 0;
                                for (let dy = -1; dy <= 1; dy++) {
                                    for (let dx = -1; dx <= 1; dx++) {
                                        const nx = x + dx;
                                        const ny = y + dy;
                                        if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
                                            const p = (ny * width + nx) * 4;
                                            r += blurTemp[p];
                                            g += blurTemp[p + 1];
                                            b += blurTemp[p + 2];
                                            count++;
                                        }
                                    }
                                }
                                const p = idx * 4;
                                data[p] = r / count;
                                data[p + 1] = g / count;
                                data[p + 2] = b / count;
                            }
                        }
                    }
                }
                
                // Put modified data back
                procCtx.putImageData(imgData, 0, 0);
                
                // Restore original dimensions
                if (canvasRef.current) {
                    canvasRef.current.width = targetW;
                    canvasRef.current.height = targetH;
                    const finalCtx = canvasRef.current.getContext('2d');
                    if (finalCtx) {
                        finalCtx.putImageData(imgData, 0, 0);
                        const resultData = canvasRef.current.toDataURL("image/png");
                        setOriginalImage(resultData);
                        setResultImage(resultData);
                        setHasMask(false);
                        
                        // Add to history
                        const newHistory = history.slice(0, historyIndex + 1);
                        newHistory.push(resultData);
                        setHistory(newHistory);
                        setHistoryIndex(newHistory.length - 1);
                    }
                }
            } catch (err) {
                console.error(err);
            } finally {
                setIsProcessing(false);
            }
        }, 50); // Short timeout to let UI update
    };

    const undo = () => {
        if (historyIndex > 0) {
            const prev = history[historyIndex - 1];
            setHistoryIndex(historyIndex - 1);
            setOriginalImage(prev);
            setResultImage(prev);
            clearMask();
        }
    };

    const redo = () => {
        if (historyIndex < history.length - 1) {
            const next = history[historyIndex + 1];
            setHistoryIndex(historyIndex + 1);
            setOriginalImage(next);
            setResultImage(next);
            clearMask();
        }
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
                        ) : (
                            <div className="relative w-full h-full flex items-center justify-center bg-[#E3DCD0] cursor-crosshair group touch-none overflow-auto">
                                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/checkerboard.png')] opacity-10 pointer-events-none" />
                                
                                <div 
                                    className="relative flex items-center justify-center transition-transform duration-200"
                                    style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'center' }}
                                >
                                    <canvas ref={displayCanvasRef} className="shadow-2xl pointer-events-none" />
                                    <canvas 
                                        ref={maskCanvasRef} 
                                        className="absolute top-0 left-0 z-20 opacity-80"
                                        onMouseDown={startDrawing}
                                        onMouseMove={draw}
                                        onMouseUp={stopDrawing}
                                        onMouseOut={stopDrawing}
                                        onTouchStart={startDrawing}
                                        onTouchMove={draw}
                                        onTouchEnd={stopDrawing}
                                    />
                                </div>
                                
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
                                    />
                                    
                                    <div className="flex justify-between items-center mt-6">
                                        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Zoom Level</span>
                                        <span className="font-mono text-sm bg-muted px-2 py-1">{zoom}%</span>
                                    </div>
                                    <input 
                                        type="range" 
                                        min="50" 
                                        max="500" 
                                        value={zoom} 
                                        onChange={(e) => setZoom(parseInt(e.target.value))}
                                        className="w-full appearance-none bg-muted h-2 rounded-full outline-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:rounded-none [&::-webkit-slider-thumb]:bg-primary [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-foreground cursor-ew-resize"
                                    />

                                    <p className="text-xs text-muted-foreground font-sans mt-6">Paint over the blemishes. The algorithmic diffusion will instantly smudge the surrounding colors inward.</p>
                                </div>
                            </div>

                            <div className="pt-6 border-t-2 border-foreground space-y-3 mt-8">
                                <Button 
                                    onClick={processImage}
                                    disabled={isProcessing || !originalImage || !hasMask}
                                    className="w-full gap-2 py-6 text-lg cursor-pointer disabled:opacity-50"
                                >
                                    {isProcessing ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
                                    {isProcessing ? "Smudging..." : "Erase Selection"}
                                </Button>
                                
                                <div className="flex gap-2 w-full">
                                    <Button 
                                        variant="outline"
                                        onClick={undo}
                                        disabled={historyIndex <= 0 || isProcessing}
                                        className="flex-1 gap-2 py-4 border-2 border-foreground"
                                    >
                                        <Undo2 size={14} /> Undo
                                    </Button>
                                    <Button 
                                        variant="outline"
                                        onClick={redo}
                                        disabled={historyIndex >= history.length - 1 || isProcessing}
                                        className="flex-1 gap-2 py-4 border-2 border-foreground"
                                    >
                                        <Redo2 size={14} /> Redo
                                    </Button>
                                </div>

                                <Button 
                                    variant="outline"
                                    onClick={clearMask}
                                    disabled={!hasMask || isProcessing}
                                    className="w-full gap-2 py-4 border-2 border-foreground"
                                >
                                    <Undo size={14} /> Clear Mask
                                </Button>

                                {resultImage && (
                                    <div className="flex flex-col w-full mt-4 border-t-2 border-foreground pt-4">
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
