"use client";

import { useState, useRef, useEffect } from "react";
import { Upload, Download, Settings2, Image as ImageIcon, Stamp, Layers, Type, Loader2 } from "lucide-react";
import { Button } from "../../components/ui/button";
import { Card, CardContent } from "../../components/ui/card";
import { KofiCta } from "../../components/kofi-cta";
import JSZip from "jszip";

type Position = 'center' | 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left' | 'tiled' | 'custom';

export default function Watermarker() {
    const [files, setFiles] = useState<File[]>([]);
    const [previewImage, setPreviewImage] = useState<string | null>(null);
    const sourceImageRef = useRef<HTMLImageElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    // Settings
    const [text, setText] = useState("DARKROOM");
    const [fontSize, setFontSize] = useState(48);
    const [color, setColor] = useState("#ffffff");
    const [opacity, setOpacity] = useState(50);
    const [position, setPosition] = useState<Position>('bottom-right');
    const [customX, setCustomX] = useState(50);
    const [customY, setCustomY] = useState(50);
    const [isProcessing, setIsProcessing] = useState(false);

    const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const uploadedFiles = Array.from(e.target.files || []);
        if (uploadedFiles.length === 0) return;

        setFiles(uploadedFiles);

        // Load first image as preview
        const reader = new FileReader();
        reader.onload = () => {
            const img = new Image();
            img.onload = () => {
                sourceImageRef.current = img;
                setPreviewImage(reader.result as string);
            };
            img.src = reader.result as string;
        };
        reader.readAsDataURL(uploadedFiles[0]);
    };

    const drawWatermark = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
        if (!text) return;

        const hex = color.replace('#', '');
        const r = parseInt(hex.substring(0, 2), 16) || 0;
        const g = parseInt(hex.substring(2, 4), 16) || 0;
        const b = parseInt(hex.substring(4, 6), 16) || 0;

        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${opacity / 100})`;
        // Scale font size based on image width to keep it somewhat proportional, or use fixed
        // Let's use fixed but scale it slightly based on image size so it's visible on 4k images too
        const actualFontSize = (fontSize / 1000) * Math.max(width, height);
        ctx.font = `bold ${actualFontSize}px Inter, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        if (position === 'tiled') {
            const stepX = actualFontSize * 5;
            const stepY = actualFontSize * 3;
            ctx.rotate(-Math.PI / 4);
            // Overshoot bounds to fill rotated canvas
            for (let x = -width; x < width * 2; x += stepX) {
                for (let y = -height; y < height * 2; y += stepY) {
                    ctx.fillText(text, x, y);
                }
            }
            ctx.rotate(Math.PI / 4);
            return;
        }

        let x = width / 2;
        let y = height / 2;
        const margin = actualFontSize;

        switch (position) {
            case 'bottom-right':
                ctx.textAlign = 'right';
                ctx.textBaseline = 'bottom';
                x = width - margin;
                y = height - margin;
                break;
            case 'bottom-left':
                ctx.textAlign = 'left';
                ctx.textBaseline = 'bottom';
                x = margin;
                y = height - margin;
                break;
            case 'top-right':
                ctx.textAlign = 'right';
                ctx.textBaseline = 'top';
                x = width - margin;
                y = margin;
                break;
            case 'top-left':
                ctx.textAlign = 'left';
                ctx.textBaseline = 'top';
                x = margin;
                y = margin;
                break;
            case 'custom':
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                x = (width * customX) / 100;
                y = (height * customY) / 100;
                break;
            case 'center':
            default:
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                x = width / 2;
                y = height / 2;
                break;
        }

        ctx.fillText(text, x, y);
    };

    const drawPreviewCanvas = () => {
        if (!sourceImageRef.current || !canvasRef.current) return;

        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const img = sourceImageRef.current;

        if (canvas.width !== img.width) canvas.width = img.width;
        if (canvas.height !== img.height) canvas.height = img.height;

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        drawWatermark(ctx, canvas.width, canvas.height);
    };

    useEffect(() => {
        drawPreviewCanvas();
    }, [previewImage, text, fontSize, color, opacity, position, customX, customY]);

    const processBatch = async () => {
        if (files.length === 0) return;
        setIsProcessing(true);

        const zip = new JSZip();

        for (let i = 0; i < files.length; i++) {
            const file = files[i];

            // Create a promise to load image and draw to offscreen canvas
            await new Promise<void>((resolve) => {
                const reader = new FileReader();
                reader.onload = () => {
                    const img = new Image();
                    img.onload = () => {
                        const canvas = document.createElement("canvas");
                        canvas.width = img.width;
                        canvas.height = img.height;
                        const ctx = canvas.getContext("2d");
                        if (ctx) {
                            ctx.drawImage(img, 0, 0);
                            drawWatermark(ctx, canvas.width, canvas.height);

                            // Convert back to blob
                            canvas.toBlob((blob) => {
                                if (blob) {
                                    const filename = file.name.replace(/\.[^/.]+$/, "") + "-watermarked.jpg";
                                    zip.file(filename, blob);
                                }
                                resolve();
                            }, "image/jpeg", 0.95);
                        } else {
                            resolve();
                        }
                    };
                    img.src = reader.result as string;
                };
                reader.readAsDataURL(file);
            });
        }

        const content = await zip.generateAsync({ type: "blob" });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(content);
        link.download = `watermarked-batch-${Date.now()}.zip`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        setIsProcessing(false);
    };

    return (
        <section className="w-full flex justify-center pt-10 pb-8 px-4 bg-muted/20 film-grain">
            <div className="w-full max-w-6xl relative z-10">
                <div className="text-center mb-10 border-b-2 border-foreground pb-8">
                    <h2 className="text-4xl font-bold tracking-tight font-serif text-foreground">The Watermarker</h2>
                    <p className="text-muted-foreground mt-3 font-sans italic">Batch process and brand your entire collection at once.</p>
                </div>

                <div className="grid lg:grid-cols-12 gap-8 items-stretch">
                    <div className="lg:col-span-8 h-full">
                        <Card className="overflow-hidden border-dashed border-2 border-foreground bg-background premium-transition relative h-full min-h-[500px] flex flex-col">
                            <CardContent className="p-0 flex-1 flex flex-col">
                                <input
                                    type="file"
                                    accept="image/*"
                                    multiple
                                    onChange={handleUpload}
                                    className="hidden"
                                    id="upload-watermarker"
                                    ref={(input) => {
                                        if (input) {
                                            (window as any)._fileInputWatermarker = input;
                                        }
                                    }}
                                />

                                {files.length === 0 ? (
                                    <div
                                        onClick={() => (window as any)._fileInputWatermarker?.click()}
                                        className="cursor-pointer flex flex-col items-center justify-center p-12 text-center h-full w-full"
                                    >
                                        <div className="w-20 h-20 rounded-full border-2 border-foreground bg-muted flex items-center justify-center mb-6 shadow-[4px_4px_0px_#2C2A25]">
                                            <Layers className="w-8 h-8 text-foreground" />
                                        </div>
                                        <h3 className="text-2xl font-bold mb-3 text-balance font-serif">
                                            Upload a batch of images
                                        </h3>
                                        <p className="text-sm text-muted-foreground max-w-xs mx-auto font-sans">
                                            Select 1 or 50 images. We'll watermark them all instantly.
                                        </p>
                                        <Button
                                            variant="outline"
                                            className="mt-8 relative z-10 cursor-pointer"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                (window as any)._fileInputWatermarker?.click();
                                            }}
                                        >
                                            Select Files
                                        </Button>
                                    </div>
                                ) : (
                                    <div className="relative w-full flex-1 flex flex-col">
                                        <div className="flex-1 flex items-center justify-center overflow-hidden min-h-[400px] bg-muted/30 p-8">
                                            <canvas
                                                ref={canvasRef}
                                                className="max-w-full max-h-full object-contain relative z-10 shadow-xl border-2 border-foreground"
                                            />
                                        </div>
                                        <div className="bg-foreground text-background font-mono text-xs p-3 font-bold flex justify-between items-center">
                                            <span>Live Preview</span>
                                            <span>{files.length} {files.length === 1 ? 'file' : 'files'} ready</span>
                                        </div>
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
                                        <Type size={14} /> Watermark Text
                                    </h4>

                                    <div className="space-y-4">
                                        <input
                                            type="text"
                                            value={text}
                                            onChange={(e) => setText(e.target.value)}
                                            className="w-full border-2 border-foreground rounded px-4 py-3 font-mono font-bold text-sm bg-background focus:outline-none focus:border-primary shadow-[2px_2px_0px_#2C2A25]"
                                            placeholder="Your Brand"
                                        />

                                        <div className="grid grid-cols-2 gap-4 pt-4 border-t-2 border-foreground/10">
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-bold uppercase tracking-wider text-foreground block">Color</label>
                                                <div className="flex gap-2 items-center">
                                                    <input
                                                        type="color"
                                                        value={color}
                                                        onChange={(e) => setColor(e.target.value)}
                                                        className="w-8 h-8 rounded border-2 border-foreground p-0 cursor-pointer"
                                                    />
                                                    <span className="text-xs font-mono">{color}</span>
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-bold uppercase tracking-wider text-foreground flex justify-between">
                                                    <span>Opacity</span>
                                                    <span className="text-muted-foreground">{opacity}%</span>
                                                </label>
                                                <input
                                                    type="range"
                                                    min="10"
                                                    max="100"
                                                    value={opacity}
                                                    onChange={(e) => setOpacity(Number(e.target.value))}
                                                    className="w-full accent-primary"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <h4 className="font-bold text-xs uppercase tracking-[0.2em] text-foreground mb-4 border-b-2 border-foreground pb-2 flex items-center gap-2">
                                        <Settings2 size={14} /> Placement
                                    </h4>

                                    <div className="space-y-5">
                                        <div className="grid grid-cols-2 gap-2">
                                            {[
                                                { label: 'Bottom R', val: 'bottom-right' },
                                                { label: 'Bottom L', val: 'bottom-left' },
                                                { label: 'Top R', val: 'top-right' },
                                                { label: 'Top L', val: 'top-left' },
                                                { label: 'Center', val: 'center' },
                                                { label: 'Tiled', val: 'tiled' },
                                                { label: 'Custom', val: 'custom' },
                                            ].map(pos => (
                                                <Button
                                                    key={pos.val}
                                                    variant={position === pos.val ? 'primary' : 'outline'}
                                                    className="text-[10px] uppercase font-bold py-1 h-auto"
                                                    onClick={() => setPosition(pos.val as Position)}
                                                >
                                                    {pos.label}
                                                </Button>
                                            ))}
                                        </div>

                                        <div className="space-y-2 pt-4 border-t-2 border-foreground/10">
                                            <div className="flex justify-between">
                                                <label className="text-[10px] font-bold uppercase tracking-wider text-foreground">Size Scale</label>
                                                <span className="text-[10px] font-bold font-sans text-muted-foreground">{fontSize}</span>
                                            </div>
                                            <input
                                                type="range"
                                                min="10"
                                                max="200"
                                                value={fontSize}
                                                onChange={(e) => setFontSize(Number(e.target.value))}
                                                className="w-full accent-primary"
                                            />
                                        </div>

                                        {position === 'custom' && (
                                            <div className="grid grid-cols-2 gap-4 pt-4 border-t-2 border-foreground/10">
                                                <div className="space-y-2">
                                                    <div className="flex justify-between">
                                                        <label className="text-[10px] font-bold uppercase tracking-wider text-foreground">X Axis</label>
                                                        <span className="text-[10px] font-bold font-sans text-muted-foreground">{customX}%</span>
                                                    </div>
                                                    <input
                                                        type="range"
                                                        min="0"
                                                        max="100"
                                                        value={customX}
                                                        onChange={(e) => setCustomX(Number(e.target.value))}
                                                        className="w-full accent-primary"
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <div className="flex justify-between">
                                                        <label className="text-[10px] font-bold uppercase tracking-wider text-foreground">Y Axis</label>
                                                        <span className="text-[10px] font-bold font-sans text-muted-foreground">{customY}%</span>
                                                    </div>
                                                    <input
                                                        type="range"
                                                        min="0"
                                                        max="100"
                                                        value={customY}
                                                        onChange={(e) => setCustomY(Number(e.target.value))}
                                                        className="w-full accent-primary"
                                                    />
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="pt-6 mt-8 border-t-2 border-foreground">
                                {files.length > 0 && !isProcessing ? (
                                    <div className="flex flex-col gap-2 w-full">
                                        <KofiCta />
                                        <Button
                                            className="w-full gap-2 py-6 text-lg cursor-pointer"
                                            onClick={processBatch}
                                        >
                                            <Download size={18} /> Export Batch ({files.length})
                                        </Button>
                                    </div>
                                ) : (
                                    <Button
                                        className="w-full gap-2 py-6 text-lg cursor-pointer"
                                        onClick={processBatch}
                                        disabled={files.length === 0 || isProcessing}
                                    >
                                        {isProcessing ? (
                                            <><Loader2 className="animate-spin" size={18} /> Packaging ZIP...</>
                                        ) : (
                                            <><Download size={18} /> Export Batch ({files.length})</>
                                        )}
                                    </Button>
                                )}
                                {files.length > 0 && !isProcessing && (
                                    <Button
                                        variant="ghost"
                                        className="w-full mt-2 text-xs font-bold uppercase tracking-wider text-muted-foreground cursor-pointer"
                                        onClick={() => {
                                            setFiles([]);
                                            setPreviewImage(null);
                                        }}
                                    >
                                        Clear Batch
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
