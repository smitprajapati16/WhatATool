"use client";

import { useState, useRef, useEffect } from "react";
import { Upload, Download, Loader2, Image as ImageIcon, Sparkles, X, Paintbrush, Eraser, Undo2, Redo2, Check, Hand } from "lucide-react";
import { Button } from "../../components/ui/button";
import { Card, CardContent } from "../../components/ui/card";
import { KofiCta } from "../../components/kofi-cta";
import { motion, AnimatePresence } from "framer-motion";
import { removeBackground } from "@imgly/background-removal";

export default function BackgroundRemover() {
    const [image, setImage] = useState<string | null>(null);
    const [result, setResult] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [sliderPosition, setSliderPosition] = useState(50);
    const resultUrlRef = useRef<string | null>(null);

    const [isRetouching, setIsRetouching] = useState(false);
    const [brushMode, setBrushMode] = useState<'erase' | 'restore'>('erase');
    const [brushSize, setBrushSize] = useState(40);
    const [zoomLevel, setZoomLevel] = useState(1);
    const [pan, setPan] = useState({ x: 0, y: 0 });
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const patternRef = useRef<CanvasPattern | null>(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [isPanningAction, setIsPanningAction] = useState(false);
    const [isSpacePressed, setIsSpacePressed] = useState(false);
    const lastPos = useRef<{ x: number, y: number } | null>(null);
    const lastClientPos = useRef<{ x: number, y: number } | null>(null);

    // Undo/Redo States
    const historyRef = useRef<ImageData[]>([]);
    const historyIndexRef = useRef<number>(-1);
    const [canUndo, setCanUndo] = useState(false);
    const [canRedo, setCanRedo] = useState(false);

    const saveHistoryState = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

        const nextIndex = historyIndexRef.current + 1;
        historyRef.current = historyRef.current.slice(0, nextIndex);
        historyRef.current.push(imageData);

        if (historyRef.current.length > 20) {
            historyRef.current.shift();
        } else {
            historyIndexRef.current = nextIndex;
        }

        setCanUndo(historyIndexRef.current > 0);
        setCanRedo(historyIndexRef.current < historyRef.current.length - 1);
    };

    const restoreHistoryState = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const imageData = historyRef.current[historyIndexRef.current];
        if (imageData) {
            ctx.putImageData(imageData, 0, 0);
        }

        setCanUndo(historyIndexRef.current > 0);
        setCanRedo(historyIndexRef.current < historyRef.current.length - 1);
    };

    const handleUndo = () => {
        if (historyIndexRef.current > 0) {
            historyIndexRef.current -= 1;
            restoreHistoryState();
        }
    };

    const handleRedo = () => {
        if (historyIndexRef.current < historyRef.current.length - 1) {
            historyIndexRef.current += 1;
            restoreHistoryState();
        }
    };

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.code === 'Space') {
                e.preventDefault();
                setIsSpacePressed(true);
            }
        };
        const handleKeyUp = (e: KeyboardEvent) => {
            if (e.code === 'Space') {
                setIsSpacePressed(false);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
            if (resultUrlRef.current) {
                URL.revokeObjectURL(resultUrlRef.current);
            }
        };
    }, []);

    // Initialize Canvas for Retouching
    useEffect(() => {
        if (isRetouching && canvasRef.current && result && image) {
            const canvas = canvasRef.current;
            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            const img = new Image();
            img.onload = () => {
                canvas.width = img.width;
                canvas.height = img.height;
                ctx.drawImage(img, 0, 0);

                historyRef.current = [];
                historyIndexRef.current = -1;
                saveHistoryState();
            };
            img.src = result;

            const origImg = new Image();
            origImg.onload = () => {
                const offscreen = document.createElement('canvas');
                offscreen.width = origImg.width;
                offscreen.height = origImg.height;
                const offCtx = offscreen.getContext('2d');
                if (offCtx) {
                    offCtx.drawImage(origImg, 0, 0);
                    patternRef.current = ctx.createPattern(offscreen, 'no-repeat');
                }
            };
            origImg.src = image;

            // Reset pan/zoom on open
            setPan({ x: 0, y: 0 });
            setZoomLevel(1);
        }
    }, [isRetouching, result, image]);

    const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (resultUrlRef.current) {
            URL.revokeObjectURL(resultUrlRef.current);
            resultUrlRef.current = null;
        }

        const reader = new FileReader();
        reader.onload = () => {
            setImage(reader.result as string);
            setResult(null);
            setError(null);
            setSliderPosition(50);
            setIsRetouching(false);
        };
        reader.readAsDataURL(file);
    };

    const handleRemoveBG = async () => {
        if (!image) return;
        setLoading(true);
        setError(null);

        try {
            const blob = await removeBackground(image, {
                progress: (key, current, total) => {
                    console.log(`Downloading ${key}: ${current}/${total}`);
                }
            });

            const url = URL.createObjectURL(blob);
            resultUrlRef.current = url;
            setResult(url);
            setSliderPosition(50);
        } catch (err) {
            console.error("Background removal failed:", err);
            setError("Failed to process image. Please try a different one.");
        } finally {
            setLoading(false);
        }
    };

    const handleDownload = () => {
        if (!result) return;
        const link = document.createElement("a");
        link.href = result;
        link.download = "removed-bg-vintage.png";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const reset = () => {
        setImage(null);
        setResult(null);
        setError(null);
        setSliderPosition(50);
        setIsRetouching(false);
        if (resultUrlRef.current) {
            URL.revokeObjectURL(resultUrlRef.current);
            resultUrlRef.current = null;
        }
    };

    // Canvas Drawing Handlers
    const getClientPos = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
        if ('touches' in e) {
            return { x: e.touches[0].clientX, y: e.touches[0].clientY };
        }
        return { x: (e as React.MouseEvent).clientX, y: (e as React.MouseEvent).clientY };
    };

    const getMousePos = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
        const canvas = canvasRef.current;
        if (!canvas) return { x: 0, y: 0 };
        const rect = canvas.getBoundingClientRect();

        const { x: clientX, y: clientY } = getClientPos(e);

        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;

        return {
            x: (clientX - rect.left) * scaleX,
            y: (clientY - rect.top) * scaleY
        };
    };

    const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
        if (e.cancelable) e.preventDefault();
        const isTouchPan = 'touches' in e && e.touches.length === 2;
        const isMousePan = 'button' in e && (e.button === 1 || e.button === 2);

        if (isSpacePressed || isTouchPan || isMousePan) {
            setIsPanningAction(true);
        } else {
            setIsDrawing(true);
            lastPos.current = getMousePos(e);
        }
        lastClientPos.current = getClientPos(e);
    };

    const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
        if (!isDrawing && !isPanningAction) return;
        if (e.cancelable) e.preventDefault();

        const currentClientPos = getClientPos(e);

        if (isPanningAction) {
            if (lastClientPos.current) {
                const dx = currentClientPos.x - lastClientPos.current.x;
                const dy = currentClientPos.y - lastClientPos.current.y;
                setPan(prev => ({ x: prev.x + dx, y: prev.y + dy }));
            }
            lastClientPos.current = currentClientPos;
            return;
        }

        if (!canvasRef.current || !lastPos.current) return;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const currentPos = getMousePos(e);

        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.lineWidth = brushSize * (canvas.width / canvas.clientWidth);

        if (brushMode === 'erase') {
            ctx.globalCompositeOperation = 'destination-out';
            ctx.strokeStyle = 'rgba(0,0,0,1)';
        } else if (brushMode === 'restore') {
            ctx.globalCompositeOperation = 'source-over';
            if (patternRef.current) {
                ctx.strokeStyle = patternRef.current;
            } else {
                return;
            }
        }

        ctx.beginPath();
        ctx.moveTo(lastPos.current.x, lastPos.current.y);
        ctx.lineTo(currentPos.x, currentPos.y);
        ctx.stroke();

        lastPos.current = currentPos;
        lastClientPos.current = currentClientPos;
    };

    const stopDrawing = () => {
        if (isDrawing) {
            saveHistoryState();
        }
        setIsDrawing(false);
        setIsPanningAction(false);
        lastPos.current = null;
        lastClientPos.current = null;
    };

    const handleApplyRetouch = () => {
        if (!canvasRef.current) return;
        const newResultUrl = canvasRef.current.toDataURL("image/png");
        setResult(newResultUrl);
        setIsRetouching(false);
    };

    return (
        <section className="w-full flex justify-center pt-10 pb-8 px-4 bg-muted/20 film-grain">
            <div className="w-full max-w-5xl relative z-10">
                <div className="text-center mb-10 border-b-2 border-foreground pb-8">
                    <h2 className="text-4xl font-bold tracking-tight font-serif text-foreground">The Darkroom</h2>
                    <p className="text-muted-foreground mt-3 font-sans italic">Develop your transparent masterpieces.</p>
                </div>

                <div className="grid lg:grid-cols-12 gap-8 items-start">
                    <div className={image ? "lg:col-span-8" : "lg:col-span-12"}>
                        <Card className="overflow-hidden border-dashed border-2 border-foreground bg-background hover:bg-muted/30 premium-transition relative">
                            <CardContent className="p-0">
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleUpload}
                                    className="hidden"
                                    id="upload"
                                    ref={(input) => {
                                        if (input) {
                                            (window as any)._fileInput = input;
                                        }
                                    }}
                                />

                                {!image ? (
                                    <div
                                        onClick={() => (window as any)._fileInput?.click()}
                                        className="cursor-pointer flex flex-col items-center justify-center min-h-[400px] p-12 text-center"
                                    >
                                        <div className="w-20 h-20 rounded-full border-2 border-foreground bg-muted flex items-center justify-center mb-6 shadow-[4px_4px_0px_#2C2A25]">
                                            <Upload className="w-8 h-8 text-foreground" />
                                        </div>
                                        <h3 className="text-2xl font-bold mb-3 text-balance font-serif">
                                            Upload an image or drop it here
                                        </h3>
                                        <p className="text-sm text-muted-foreground max-w-xs mx-auto font-sans">
                                            Supports PNG, JPG, JPEG up to 10MB.
                                        </p>
                                        <Button
                                            variant="outline"
                                            className="mt-8 relative z-10 cursor-pointer"
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                (window as any)._fileInput?.click();
                                            }}
                                        >
                                            Select File
                                        </Button>
                                    </div>
                                ) : isRetouching ? (
                                    <div className="flex flex-col">
                                        <div className="relative w-full aspect-square md:aspect-video bg-[#E3DCD0] overflow-hidden flex items-center justify-center border-b-2 border-foreground">
                                            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/checkerboard.png')] opacity-10 pointer-events-none" />

                                            <canvas
                                                ref={canvasRef}
                                                onMouseDown={startDrawing}
                                                onMouseMove={draw}
                                                onMouseUp={stopDrawing}
                                                onMouseLeave={stopDrawing}
                                                onTouchStart={startDrawing}
                                                onTouchMove={draw}
                                                onTouchEnd={stopDrawing}
                                                onContextMenu={(e) => e.preventDefault()}
                                                className={`max-w-full max-h-full object-contain relative z-10 touch-none transition-transform duration-75`}
                                                style={{
                                                    transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoomLevel})`,
                                                    cursor: isSpacePressed || isPanningAction
                                                        ? 'grabbing'
                                                        : brushMode === 'erase'
                                                            ? 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'24\' height=\'24\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'red\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Ccircle cx=\'12\' cy=\'12\' r=\'10\'/%3E%3C/svg%3E") 12 12, auto'
                                                            : 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'24\' height=\'24\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'green\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Ccircle cx=\'12\' cy=\'12\' r=\'10\'/%3E%3C/svg%3E") 12 12, auto'
                                                }}
                                            />
                                            <div className="absolute top-4 left-4 z-20 pointer-events-none">
                                                <span className="bg-background/90 px-3 py-1 text-xs font-bold uppercase tracking-wider border-2 border-foreground shadow-[2px_2px_0px_#2C2A25]">
                                                    {isSpacePressed ? 'Pan Active' : brushMode === 'erase' ? 'Eraser Active' : 'Restore Active'}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Retouch Toolbar Below Image */}
                                        <div className="p-4 bg-background flex flex-col md:flex-row gap-6 items-center justify-between border-t-2 border-foreground relative z-20">
                                            <div className="flex items-center gap-3 w-full md:w-auto">
                                                <div className="flex gap-2 w-full md:w-auto">
                                                    <Button
                                                        variant={brushMode === 'erase' ? 'primary' : 'outline'}
                                                        className="flex-1 md:flex-none gap-2 h-9 px-4 text-xs"
                                                        onClick={() => setBrushMode('erase')}
                                                    >
                                                        <Eraser size={14} /> Erase
                                                    </Button>
                                                    <Button
                                                        variant={brushMode === 'restore' ? 'primary' : 'outline'}
                                                        className="flex-1 md:flex-none gap-2 h-9 px-4 text-xs"
                                                        onClick={() => setBrushMode('restore')}
                                                    >
                                                        <Undo2 size={14} /> Restore
                                                    </Button>
                                                </div>
                                                <div className="hidden md:flex gap-2 ml-2 pl-5 border-l-2 border-foreground/10">
                                                    <Button variant="outline" className="h-9 w-9 p-0" onClick={handleUndo} disabled={!canUndo} title="Undo">
                                                        <Undo2 size={14} />
                                                    </Button>
                                                    <Button variant="outline" className="h-9 w-9 p-0" onClick={handleRedo} disabled={!canRedo} title="Redo">
                                                        <Redo2 size={14} />
                                                    </Button>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-4 w-full md:flex-1 md:max-w-[200px]">
                                                <span className="text-[10px] font-bold uppercase tracking-wider text-foreground whitespace-nowrap min-w-[50px]">Size {brushSize}</span>
                                                <input
                                                    type="range"
                                                    min="5"
                                                    max="100"
                                                    value={brushSize}
                                                    onChange={(e) => setBrushSize(Number(e.target.value))}
                                                    className="w-full accent-primary"
                                                />
                                            </div>

                                            <div className="flex items-center gap-4 w-full md:flex-1 md:max-w-[200px]">
                                                <span className="text-[10px] font-bold uppercase tracking-wider text-foreground whitespace-nowrap min-w-[50px]">Zoom {zoomLevel}x</span>
                                                <input
                                                    type="range"
                                                    min="1"
                                                    max="5"
                                                    step="0.5"
                                                    value={zoomLevel}
                                                    onChange={(e) => setZoomLevel(Number(e.target.value))}
                                                    className="w-full accent-primary"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ) : result ? (
                                    // Interactive Before/After Slider
                                    <div className="relative w-full aspect-square md:aspect-video select-none group">
                                        <div className="absolute inset-0 bg-[#E3DCD0] flex items-center justify-center">
                                            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/checkerboard.png')] opacity-10" />
                                            <img
                                                src={result}
                                                alt="Result"
                                                className="w-full h-full object-contain relative z-10 p-2 pointer-events-none"
                                            />
                                        </div>

                                        <div
                                            className="absolute inset-0 pointer-events-none p-2"
                                            style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
                                        >
                                            <img
                                                src={image}
                                                alt="Original"
                                                className="w-full h-full object-contain filter sepia-[0.1]"
                                            />
                                        </div>

                                        <div
                                            className="absolute top-0 bottom-0 w-1 bg-foreground pointer-events-none z-20 flex flex-col items-center justify-center"
                                            style={{ left: `${sliderPosition}%`, transform: 'translateX(-50%)' }}
                                        >
                                            <div className="w-8 h-8 bg-background border-2 border-foreground shadow-[2px_2px_0px_#2C2A25] rounded-full flex items-center justify-center">
                                                <div className="flex gap-[2px]">
                                                    <div className="w-[2px] h-3 bg-foreground/30"></div>
                                                    <div className="w-[2px] h-3 bg-foreground/30"></div>
                                                </div>
                                            </div>
                                        </div>

                                        <input
                                            type="range"
                                            min="0"
                                            max="100"
                                            value={sliderPosition}
                                            onChange={(e) => setSliderPosition(Number(e.target.value))}
                                            className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-30 touch-none"
                                            aria-label="Image comparison slider"
                                        />

                                        <div className="absolute bottom-4 left-4 z-20 pointer-events-none">
                                            <span className="bg-background/80 px-2 py-1 text-xs font-bold uppercase tracking-wider border border-foreground/20 backdrop-blur-sm">Before</span>
                                        </div>
                                        <div className="absolute bottom-4 right-4 z-20 pointer-events-none">
                                            <span className="bg-background/80 px-2 py-1 text-xs font-bold uppercase tracking-wider border border-foreground/20 backdrop-blur-sm">After</span>
                                        </div>
                                    </div>
                                ) : (
                                    // Original Uploaded Image Preview
                                    <div className="relative w-full aspect-square md:aspect-video flex items-center justify-center bg-muted/20 p-2">
                                        <img src={image} alt="uploaded" className="w-full h-full object-contain filter sepia-[0.1]" />
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {error && (
                            <p className="mt-4 text-sm text-primary text-center font-bold font-sans">
                                {error}
                            </p>
                        )}
                    </div>

                    {image && (
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="lg:col-span-4 space-y-6"
                        >
                            <Card className="p-6 space-y-8 bg-background border-2 border-foreground premium-shadow">

                                {!isRetouching ? (
                                    // standard panel
                                    <>
                                        <div>
                                            <h4 className="font-bold text-xs uppercase tracking-[0.2em] text-foreground mb-4 border-b-2 border-foreground pb-2">Processing Room</h4>
                                            <Button
                                                className="w-full gap-2 py-6 text-lg cursor-pointer"
                                                onClick={handleRemoveBG}
                                                disabled={loading || !!result}
                                            >
                                                {loading ? <Loader2 className="animate-spin" /> : <Sparkles size={18} />}
                                                {loading ? "Developing..." : result ? "Done!" : "Remove BG"}
                                            </Button>
                                            {loading && (
                                                <p className="text-[10px] text-center mt-3 text-muted-foreground animate-pulse font-sans font-bold uppercase tracking-wider">
                                                    Warming up the chemicals...
                                                </p>
                                            )}
                                        </div>

                                        <AnimatePresence>
                                            {result && (
                                                <motion.div
                                                    initial={{ opacity: 0, height: 0 }}
                                                    animate={{ opacity: 1, height: "auto" }}
                                                    exit={{ opacity: 0, height: 0 }}
                                                    className="border-t-2 border-foreground pt-6"
                                                >
                                                    <h4 className="font-bold text-xs uppercase tracking-[0.2em] text-foreground mb-4">Export & Refine</h4>

                                                    <div className="space-y-4">
                                                        <div className="flex flex-col gap-2">
                                                            <KofiCta />
                                                            <Button
                                                                className="w-full gap-2 py-6 text-lg cursor-pointer bg-secondary text-secondary-foreground border-2 border-foreground hover:bg-secondary/90 shadow-[2px_2px_0px_#2C2A25]"
                                                                onClick={handleDownload}
                                                            >
                                                                <Download size={18} />
                                                                Download Print
                                                            </Button>
                                                        </div>

                                                        <Button
                                                            variant="outline"
                                                            className="w-full gap-2 py-6 cursor-pointer"
                                                            onClick={() => setIsRetouching(true)}
                                                        >
                                                            <Paintbrush size={18} />
                                                            Refine Mask
                                                        </Button>
                                                    </div>

                                                    <Button
                                                        variant="ghost"
                                                        className="w-full mt-4 text-xs font-bold uppercase tracking-wider text-muted-foreground cursor-pointer"
                                                        onClick={reset}
                                                    >
                                                        Start Over
                                                    </Button>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </>
                                ) : (
                                    // retouching panel (simplified since tools moved to bottom of image)
                                    <div className="space-y-6 flex flex-col h-full min-h-[300px]">
                                        <div>
                                            <h4 className="font-bold text-xs uppercase tracking-[0.2em] text-foreground mb-4 border-b-2 border-foreground pb-2 flex items-center gap-2">
                                                <Paintbrush size={14} /> Retouch Mask
                                            </h4>
                                            <p className="text-sm text-muted-foreground font-sans">
                                                Tip: Hold <strong>Spacebar</strong>, or drag with your <strong>Middle Mouse Button</strong> to pan around the image when zoomed in.
                                            </p>
                                        </div>

                                        <div className="flex-1" />

                                        <div className="pt-6 border-t-2 border-foreground space-y-4 mt-auto">
                                            <Button
                                                className="w-full gap-2 py-6 text-lg cursor-pointer bg-[#3a5a40] hover:bg-[#2c4731] border-[#1d3021]"
                                                onClick={handleApplyRetouch}
                                            >
                                                <Check size={18} /> Apply Changes
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                className="w-full text-xs font-bold uppercase tracking-wider text-muted-foreground cursor-pointer"
                                                onClick={() => setIsRetouching(false)}
                                            >
                                                Cancel
                                            </Button>
                                        </div>
                                    </div>
                                )}

                            </Card>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-foreground ml-1">Original</span>
                                    <div className="aspect-square overflow-hidden border-2 border-foreground bg-muted p-1">
                                        <img src={image} alt="original" className="w-full h-full object-contain filter sepia-[0.2]" />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-foreground ml-1">Result</span>
                                    <div className="aspect-square overflow-hidden border-2 border-foreground bg-[#E3DCD0] flex items-center justify-center relative p-1">
                                        {result ? (
                                            <>
                                                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/checkerboard.png')] opacity-10" />
                                                <img src={result} alt="result" className="w-full h-full object-contain relative z-10" />
                                            </>
                                        ) : (
                                            <ImageIcon className="text-muted-foreground/50 w-8 h-8" />
                                        )}
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </div>
            </div>
        </section>
    );
}