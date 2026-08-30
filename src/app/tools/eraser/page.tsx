import { EraserTool } from "../../../sections/tool/eraser";

export const metadata = {
    title: "The Eraser - Magic Object Removal | The Darkroom",
    description: "Magically remove unwanted objects from your photos entirely in your browser.",
};

export default function EraserPage() {
    return (
        <div className="flex-1 bg-background flex flex-col">
            <EraserTool />
            
            <section className="flex-1 py-16 bg-muted/30 border-t-2 border-foreground">
                <div className="max-w-4xl mx-auto px-4">
                    <h3 className="text-2xl font-bold font-serif mb-6 text-foreground text-center">How to use The Eraser</h3>
                    <div className="grid md:grid-cols-3 gap-8">
                        <div className="space-y-3 text-center">
                            <div className="w-12 h-12 rounded-full border-2 border-foreground flex items-center justify-center font-bold text-xl mx-auto bg-background">1</div>
                            <h4 className="font-bold text-foreground">Upload Photo</h4>
                            <p className="text-sm text-muted-foreground font-sans">Select any photo containing unwanted objects, people, or watermarks.</p>
                        </div>
                        <div className="space-y-3 text-center">
                            <div className="w-12 h-12 rounded-full border-2 border-foreground flex items-center justify-center font-bold text-xl mx-auto bg-background">2</div>
                            <h4 className="font-bold text-foreground">Paint the Mask</h4>
                            <p className="text-sm text-muted-foreground font-sans">Use the brush tool to paint completely over the object you want to erase.</p>
                        </div>
                        <div className="space-y-3 text-center">
                            <div className="w-12 h-12 rounded-full border-2 border-foreground flex items-center justify-center font-bold text-xl mx-auto bg-background">3</div>
                            <h4 className="font-bold text-foreground">Erase Locally</h4>
                            <p className="text-sm text-muted-foreground font-sans">The local AI will seamlessly fill in the background. Download your perfect photo.</p>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
