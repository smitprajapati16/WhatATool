import { UpscalerTool } from "../../../sections/tool/upscaler";

export const metadata = {
    title: "The Upscaler - AI Image Enhancer | The Darkroom",
    description: "Transform blurry, low-resolution photos into crisp, high-definition masterpieces.",
};

export default function UpscalerPage() {
    return (
        <div className="flex-1 bg-background flex flex-col">
            <UpscalerTool />
            
            <section className="flex-1 py-16 bg-muted/30 border-t-2 border-foreground">
                <div className="max-w-4xl mx-auto px-4">
                    <h3 className="text-2xl font-bold font-serif mb-6 text-foreground text-center">How to use The Upscaler</h3>
                    <div className="grid md:grid-cols-3 gap-8">
                        <div className="space-y-3 text-center">
                            <div className="w-12 h-12 rounded-full border-2 border-foreground flex items-center justify-center font-bold text-xl mx-auto bg-background">1</div>
                            <h4 className="font-bold text-foreground">Upload Photo</h4>
                            <p className="text-sm text-muted-foreground font-sans">Select any low-resolution, blurry, or pixelated photograph or illustration.</p>
                        </div>
                        <div className="space-y-3 text-center">
                            <div className="w-12 h-12 rounded-full border-2 border-foreground flex items-center justify-center font-bold text-xl mx-auto bg-background">2</div>
                            <h4 className="font-bold text-foreground">Enhance Locally</h4>
                            <p className="text-sm text-muted-foreground font-sans">The local Swin2SR AI model reconstructs missing details using your GPU.</p>
                        </div>
                        <div className="space-y-3 text-center">
                            <div className="w-12 h-12 rounded-full border-2 border-foreground flex items-center justify-center font-bold text-xl mx-auto bg-background">3</div>
                            <h4 className="font-bold text-foreground">Download HD</h4>
                            <p className="text-sm text-muted-foreground font-sans">Slide to compare the difference and download your crisp, 2x upscaled masterpiece.</p>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
