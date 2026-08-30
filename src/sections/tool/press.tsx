"use client";

import { useState, useRef, useEffect } from "react";
import { Upload, Download, Settings2, FileImage, Image as ImageIcon } from "lucide-react";
import { Button } from "../../components/ui/button";
import { Card, CardContent } from "../../components/ui/card";
import { KofiCta } from "../../components/kofi-cta";

export default function Press() {
    const [image, setImage] = useState<string | null>(null);
    const [fileName, setFileName] = useState("image");
    const [originalSize, setOriginalSize] = useState(0);
    const [originalFormat, setOriginalFormat] = useState("");

    // Settings
    const [outputFormat, setOutputFormat] = useState<"image/jpeg" | "image/png" | "image/webp">("image/webp");
    const [quality, setQuality] = useState(80);

    // Result
    const [result, setResult] = useState<string | null>(null);
    const [estimatedSize, setEstimatedSize] = useState(0);

    const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setFileName(file.name.split('.')[0] || "image");
        setOriginalSize(file.size);
        setOriginalFormat(file.type);

        const reader = new FileReader();
        reader.onload = () => {
            setImage(reader.result as string);
        };
        reader.readAsDataURL(file);
    };

    const processImage = () => {
        if (!image) return;

        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement("canvas");
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext("2d");
            if (!ctx) return;

            // If converting to JPEG, fill with white background first (since JPEG doesn't support alpha)
            if (outputFormat === "image/jpeg") {
                ctx.fillStyle = "#FFFFFF";
                ctx.fillRect(0, 0, canvas.width, canvas.height);
            }

            ctx.drawImage(img, 0, 0);

            // Compress
            const dataUrl = canvas.toDataURL(outputFormat, quality / 100);
            setResult(dataUrl);

            // Estimate size (base64 length * 0.75)
            setEstimatedSize(Math.round(dataUrl.length * 0.75));
        };
        img.src = image;
    };

    useEffect(() => {
        if (image) {
            processImage();
        }
    }, [image, outputFormat, quality]);

    const handleDownload = () => {
        if (!result) return;
        const link = document.createElement("a");
        link.href = result;
        const ext = outputFormat === "image/jpeg" ? "jpg" : outputFormat === "image/png" ? "png" : "webp";
        link.download = `${fileName}-compressed.${ext}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const formatBytes = (bytes: number) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    return (
        <section className="w-full flex justify-center pt-10 pb-8 px-4 bg-muted/20 film-grain">
            <div className="w-full max-w-5xl relative z-10">
                <div className="text-center mb-10 border-b-2 border-foreground pb-8">
                    <h2 className="text-4xl font-bold tracking-tight font-serif text-foreground">The Press</h2>
                    <p className="text-muted-foreground mt-3 font-sans italic">Format conversion and premium compression.</p>
                </div>

                <div className="grid lg:grid-cols-12 gap-8 items-start">
                    <div className="lg:col-span-8">
                        <Card className="overflow-hidden border-dashed border-2 border-foreground bg-background premium-transition relative min-h-[400px]">
                            <CardContent className="p-0 h-full">
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleUpload}
                                    className="hidden"
                                    id="upload-press"
                                    ref={(input) => {
                                        if (input) {
                                            (window as any)._fileInputPress = input;
                                        }
                                    }}
                                />

                                {!image ? (
                                    <div
                                        onClick={() => (window as any)._fileInputPress?.click()}
                                        className="cursor-pointer flex flex-col items-center justify-center min-h-[500px] p-12 text-center"
                                    >
                                        <div className="w-20 h-20 rounded-full border-2 border-foreground bg-muted flex items-center justify-center mb-6 shadow-[4px_4px_0px_#2C2A25]">
                                            <FileImage className="w-8 h-8 text-foreground" />
                                        </div>
                                        <h3 className="text-2xl font-bold mb-3 text-balance font-serif">
                                            Drop any image file here
                                        </h3>
                                        <p className="text-sm text-muted-foreground max-w-xs mx-auto font-sans">
                                            Supports WebP, AVIF, PNG, JPG and more.
                                        </p>
                                        <Button
                                            variant="outline"
                                            className="mt-8 relative z-10 cursor-pointer"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                (window as any)._fileInputPress?.click();
                                            }}
                                        >
                                            Select File
                                        </Button>
                                    </div>
                                ) : (
                                    <div className="relative w-full aspect-square md:aspect-video flex flex-col items-center justify-center p-8 bg-muted/30">
                                        <img src={image} className="max-w-full max-h-[300px] object-contain shadow-md border-2 border-foreground bg-background" alt="Preview" />

                                        <div className="mt-8 flex flex-col md:flex-row gap-4 md:gap-8 w-full justify-center">
                                            <div className="text-center p-4 border-2 border-foreground bg-background shadow-[4px_4px_0px_#2C2A25] flex-1">
                                                <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1">Original Size</div>
                                                <div className="text-2xl font-bold font-serif text-red-600">{formatBytes(originalSize)}</div>
                                            </div>
                                            <div className="text-center p-4 border-2 border-foreground bg-background shadow-[4px_4px_0px_#2C2A25] flex-1">
                                                <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1">Compressed Size</div>
                                                <div className="text-2xl font-bold font-serif text-green-600">{formatBytes(estimatedSize)}</div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    <div className="lg:col-span-4 space-y-6">
                        <Card className="p-6 space-y-8 bg-background border-2 border-foreground premium-shadow">
                            <div>
                                <h4 className="font-bold text-xs uppercase tracking-[0.2em] text-foreground mb-4 border-b-2 border-foreground pb-2 flex items-center gap-2">
                                    <Settings2 size={14} /> Output Settings
                                </h4>

                                <div className="space-y-6">
                                    <div className="space-y-3">
                                        <label className="text-[10px] font-bold uppercase tracking-wider text-foreground">Format</label>
                                        <div className="flex flex-col sm:flex-row gap-2">
                                            <Button
                                                variant={outputFormat === 'image/webp' ? 'primary' : 'outline'}
                                                className="flex-1"
                                                onClick={() => setOutputFormat('image/webp')}
                                            >WEBP</Button>
                                            <Button
                                                variant={outputFormat === 'image/jpeg' ? 'primary' : 'outline'}
                                                className="flex-1"
                                                onClick={() => setOutputFormat('image/jpeg')}
                                            >JPG</Button>
                                            <Button
                                                variant={outputFormat === 'image/png' ? 'primary' : 'outline'}
                                                className="flex-1"
                                                onClick={() => setOutputFormat('image/png')}
                                            >PNG</Button>
                                        </div>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            {outputFormat === 'image/webp' && "Best compression, modern web standard."}
                                            {outputFormat === 'image/jpeg' && "Standard format, drops transparency."}
                                            {outputFormat === 'image/png' && "Lossless quality, keeps transparency."}
                                        </p>
                                    </div>

                                    {outputFormat !== 'image/png' && (
                                        <div className="space-y-2 pt-4 border-t-2 border-foreground/10">
                                            <div className="flex justify-between">
                                                <label className="text-[10px] font-bold uppercase tracking-wider text-foreground">Quality</label>
                                                <span className="text-[10px] font-bold font-sans text-muted-foreground">{quality}%</span>
                                            </div>
                                            <input
                                                type="range"
                                                min="1"
                                                max="100"
                                                value={quality}
                                                onChange={(e) => setQuality(Number(e.target.value))}
                                                className="w-full accent-primary"
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="pt-6 border-t-2 border-foreground">
                                <div className="flex flex-col gap-2 w-full">
                                    <KofiCta />
                                    <Button 
                                        className="w-full gap-2 py-6 text-lg bg-secondary text-secondary-foreground border-2 border-foreground hover:bg-secondary/90 shadow-[2px_2px_0px_#2C2A25]"
                                        onClick={handleDownload}
                                        disabled={!image}
                                    >
                                        <Download size={18} /> Export Image
                                    </Button>
                                </div>
                                {image && (
                                    <Button
                                        variant="ghost"
                                        className="w-full mt-2 text-xs font-bold uppercase tracking-wider text-muted-foreground cursor-pointer"
                                        onClick={() => {
                                            setImage(null);
                                            setResult(null);
                                        }}
                                    >
                                        Process Another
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
