"use client";

import { useState, useRef, useEffect } from "react";
import { Upload, Download, Settings2, Image as ImageIcon, Scissors, Move } from "lucide-react";
import { Button } from "../../components/ui/button";
import { Card, CardContent } from "../../components/ui/card";
import { KofiCta } from "../../components/kofi-cta";
import { motion } from "framer-motion";

const aspectRatios = [
    { name: "1:1 Square", width: 1080, height: 1080 },
    { name: "4:5 Portrait", width: 1080, height: 1350 },
    { name: "16:9 Wide", width: 1920, height: 1080 },
    { name: "9:16 Story", width: 1080, height: 1920 },
    { name: "Passport", width: 600, height: 600 },
];

export default function Framer() {
    const [image, setImage] = useState<string | null>(null);
    const sourceImageRef = useRef<HTMLImageElement | null>(null);

    const [selectedRatio, setSelectedRatio] = useState(aspectRatios[0]);
    const [zoom, setZoom] = useState(100);
    const [position, setPosition] = useState({ x: 0, y: 0 });

    // Drag state
    const [isDragging, setIsDragging] = useState(false);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

    // Result
    const [result, setResult] = useState<string | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = () => {
            const img = new Image();
            img.onload = () => {
                sourceImageRef.current = img;
                setImage(reader.result as string);
                setZoom(100);
                setPosition({ x: 0, y: 0 });
                setResult(null);
            };
            img.src = reader.result as string;
        };
        reader.readAsDataURL(file);
    };

    const handleMouseDown = (e: React.MouseEvent | React.TouchEvent) => {
        if (!image) return;
        setIsDragging(true);
        const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
        const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;
        setDragStart({ x: clientX - position.x, y: clientY - position.y });
    };

    const handleMouseMove = (e: React.MouseEvent | React.TouchEvent) => {
        if (!isDragging || !image) return;
        const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
        const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;
        setPosition({
            x: clientX - dragStart.x,
            y: clientY - dragStart.y
        });
    };

    const handleMouseUp = () => {
        setIsDragging(false);
    };

    // Global mouse up to prevent sticking
    useEffect(() => {
        window.addEventListener('mouseup', handleMouseUp);
        window.addEventListener('touchend', handleMouseUp);
        return () => {
            window.removeEventListener('mouseup', handleMouseUp);
            window.removeEventListener('touchend', handleMouseUp);
        };
    }, []);

    const handleDownload = () => {
        if (!sourceImageRef.current || !containerRef.current) return;

        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        // Set output dimensions to the actual ratio dimensions for high quality
        canvas.width = selectedRatio.width;
        canvas.height = selectedRatio.height;

        const img = sourceImageRef.current;
        const container = containerRef.current;

        // Calculate scaling factors between DOM and actual high-res canvas
        const domWidth = container.offsetWidth;
        const domHeight = container.offsetHeight;

        const scaleX = canvas.width / domWidth;
        const scaleY = canvas.height / domHeight;

        // Image dimensions in the DOM
        const imgDomWidth = domWidth * (zoom / 100);
        // Assuming object-fit contain naturally on an img tag, but we are using absolute positioning
        // Let's accurately calculate how the image is scaled in the DOM
        const imgAspect = img.width / img.height;
        let baseImgDomWidth, baseImgDomHeight;

        if (domWidth / domHeight > imgAspect) {
            // Container is wider than image
            baseImgDomHeight = domHeight;
            baseImgDomWidth = domHeight * imgAspect;
        } else {
            // Container is taller than image
            baseImgDomWidth = domWidth;
            baseImgDomHeight = domWidth / imgAspect;
        }

        const currentImgDomWidth = baseImgDomWidth * (zoom / 100);
        const currentImgDomHeight = baseImgDomHeight * (zoom / 100);

        // Position in DOM relative to center
        const imgDomX = (domWidth - currentImgDomWidth) / 2 + position.x;
        const imgDomY = (domHeight - currentImgDomHeight) / 2 + position.y;

        // Scale everything up to the high-res canvas
        const finalX = imgDomX * scaleX;
        const finalY = imgDomY * scaleY;
        const finalW = currentImgDomWidth * scaleX;
        const finalH = currentImgDomHeight * scaleY;

        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, finalX, finalY, finalW, finalH);

        const dataUrl = canvas.toDataURL("image/jpeg", 0.9);

        const link = document.createElement("a");
        link.href = dataUrl;
        link.download = `framed-${selectedRatio.name.replace(/\s+/g, '-').toLowerCase()}.jpg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <section className="w-full flex justify-center pt-10 pb-8 px-4 bg-muted/20 film-grain">
            <div className="w-full max-w-6xl relative z-10">
                <div className="text-center mb-10 border-b-2 border-foreground pb-8">
                    <h2 className="text-4xl font-bold tracking-tight font-serif text-foreground">The Framer</h2>
                    <p className="text-muted-foreground mt-3 font-sans italic">Smart auto-cropper for social media and perfect framing.</p>
                </div>

                <div className="grid lg:grid-cols-12 gap-8 items-stretch">
                    <div className="lg:col-span-8 h-full">
                        <Card className="overflow-hidden border-dashed border-2 border-foreground bg-background premium-transition relative h-full min-h-[500px] flex flex-col">
                            <CardContent className="p-0 flex-1 flex flex-col items-center justify-center relative overflow-hidden bg-muted/30">
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleUpload}
                                    className="hidden"
                                    id="upload-framer"
                                    ref={(input) => {
                                        if (input) {
                                            (window as any)._fileInputFramer = input;
                                        }
                                    }}
                                />

                                {!image ? (
                                    <div
                                        onClick={() => (window as any)._fileInputFramer?.click()}
                                        className="cursor-pointer flex flex-col items-center justify-center p-12 text-center h-full w-full"
                                    >
                                        <div className="w-20 h-20 rounded-full border-2 border-foreground bg-muted flex items-center justify-center mb-6 shadow-[4px_4px_0px_#2C2A25]">
                                            <Scissors className="w-8 h-8 text-foreground" />
                                        </div>
                                        <h3 className="text-2xl font-bold mb-3 text-balance font-serif">
                                            Upload an image to frame
                                        </h3>
                                        <Button
                                            variant="outline"
                                            className="mt-8 relative z-10 cursor-pointer"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                (window as any)._fileInputFramer?.click();
                                            }}
                                        >
                                            Select File
                                        </Button>
                                    </div>
                                ) : (
                                    <div className="flex items-center justify-center w-full h-full p-8 relative">
                                        <div
                                            ref={containerRef}
                                            className="relative overflow-hidden shadow-2xl border-2 border-foreground bg-[url('https://www.transparenttextures.com/patterns/checkerboard.png')] cursor-move"
                                            style={{
                                                aspectRatio: `${selectedRatio.width} / ${selectedRatio.height}`,
                                                width: selectedRatio.width >= selectedRatio.height ? '100%' : 'auto',
                                                height: selectedRatio.height > selectedRatio.width ? '100%' : 'auto',
                                                maxHeight: '100%',
                                                maxWidth: '100%'
                                            }}
                                            onMouseDown={handleMouseDown}
                                            onMouseMove={handleMouseMove}
                                            onTouchStart={handleMouseDown}
                                            onTouchMove={handleMouseMove}
                                        >
                                            <div
                                                className="absolute inset-0 flex items-center justify-center pointer-events-none"
                                            >
                                                <img
                                                    src={image}
                                                    alt="Source"
                                                    style={{
                                                        transform: `translate(${position.x}px, ${position.y}px) scale(${zoom / 100})`,
                                                        transformOrigin: 'center',
                                                        maxWidth: '100%',
                                                        maxHeight: '100%',
                                                        objectFit: 'contain'
                                                    }}
                                                    className="pointer-events-none"
                                                    draggable={false}
                                                />
                                            </div>

                                            {/* Helper Overlay Lines */}
                                            <div className="absolute inset-0 pointer-events-none opacity-20 border border-foreground/50 grid grid-cols-3 grid-rows-3">
                                                <div className="border-r border-b border-foreground/50"></div>
                                                <div className="border-r border-b border-foreground/50"></div>
                                                <div className="border-b border-foreground/50"></div>
                                                <div className="border-r border-b border-foreground/50"></div>
                                                <div className="border-r border-b border-foreground/50"></div>
                                                <div className="border-b border-foreground/50"></div>
                                                <div className="border-r border-foreground/50"></div>
                                                <div className="border-r border-foreground/50"></div>
                                                <div></div>
                                            </div>
                                        </div>

                                        <div className="absolute top-4 right-4 bg-background border-2 border-foreground px-3 py-1 text-xs font-bold font-mono shadow-[2px_2px_0px_#2C2A25]">
                                            {selectedRatio.name}
                                        </div>
                                        <div className="absolute bottom-4 left-4 right-4 flex justify-center pointer-events-none">
                                            <div className="bg-background border-2 border-foreground px-4 py-2 text-xs font-bold flex items-center gap-2 shadow-[2px_2px_0px_#2C2A25] pointer-events-auto">
                                                <Move size={14} /> Drag to pan
                                            </div>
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
                                        <Scissors size={14} /> Aspect Ratio
                                    </h4>

                                    <div className="grid grid-cols-2 gap-2">
                                        {aspectRatios.map(ratio => (
                                            <Button
                                                key={ratio.name}
                                                variant={selectedRatio.name === ratio.name ? 'primary' : 'outline'}
                                                className="text-xs py-1 h-auto"
                                                onClick={() => {
                                                    setSelectedRatio(ratio);
                                                    setPosition({ x: 0, y: 0 }); // Reset position on ratio change
                                                }}
                                            >
                                                {ratio.name}
                                            </Button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <h4 className="font-bold text-xs uppercase tracking-[0.2em] text-foreground mb-4 border-b-2 border-foreground pb-2 flex items-center gap-2">
                                        <Settings2 size={14} /> Zoom
                                    </h4>

                                    <div className="space-y-2">
                                        <div className="flex justify-between">
                                            <label className="text-[10px] font-bold uppercase tracking-wider text-foreground">Scale</label>
                                            <span className="text-[10px] font-bold font-sans text-muted-foreground">{zoom}%</span>
                                        </div>
                                        <input
                                            type="range"
                                            min="10"
                                            max="300"
                                            value={zoom}
                                            onChange={(e) => setZoom(Number(e.target.value))}
                                            className="w-full accent-primary"
                                        />
                                    </div>
                                    <div className="flex justify-center mt-4">
                                        <Button
                                            variant="ghost"
                                            className="text-[10px] uppercase font-bold tracking-wider"
                                            onClick={() => {
                                                setZoom(100);
                                                setPosition({ x: 0, y: 0 });
                                            }}
                                        >
                                            Reset Position
                                        </Button>
                                    </div>
                                </div>
                            </div>

                            <div className="pt-6 mt-8 border-t-2 border-foreground">
                                {!image ? (
                                    <Button className="w-full gap-2 py-6 text-lg cursor-pointer" disabled>
                                        <Download size={18} /> Crop & Download
                                    </Button>
                                ) : (
                                    <div className="flex flex-col gap-2 w-full">
                                        <KofiCta />
                                        <Button 
                                            className="w-full gap-2 py-6 text-lg bg-secondary text-secondary-foreground border-2 border-foreground hover:bg-secondary/90 shadow-[2px_2px_0px_#2C2A25]"
                                            onClick={handleDownload}
                                        >
                                            <Download size={18} /> Crop & Download
                                        </Button>
                                    </div>
                                )}
                                {image && (
                                    <Button
                                        variant="ghost"
                                        className="w-full mt-2 text-xs font-bold uppercase tracking-wider text-muted-foreground cursor-pointer"
                                        onClick={() => {
                                            setImage(null);
                                        }}
                                    >
                                        Load New Image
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
