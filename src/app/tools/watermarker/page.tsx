import Watermarker from "../../../sections/tool/watermarker";

export default function WatermarkerPage() {
  return (
    <div className="flex-1 bg-background flex flex-col">
      <Watermarker />
      
      <section className="flex-1 py-16 bg-muted/30 border-t-2 border-foreground">
        <div className="container-custom max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold font-serif mb-8 text-center text-foreground">How The Watermarker works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="space-y-4">
              <div className="text-2xl font-black text-primary font-mono">01</div>
              <h3 className="text-lg font-bold">Upload a Batch</h3>
              <p className="text-muted-foreground text-sm font-sans">Select one or dozens of images at once. The first image will immediately load as your live preview canvas.</p>
            </div>
            <div className="space-y-4">
              <div className="text-2xl font-black text-primary font-mono">02</div>
              <h3 className="text-lg font-bold">Design the Brand</h3>
              <p className="text-muted-foreground text-sm font-sans">Input your text, choose a color and opacity, and position it perfectly using our presets or manual X/Y sliders.</p>
            </div>
            <div className="space-y-4">
              <div className="text-2xl font-black text-primary font-mono">03</div>
              <h3 className="text-lg font-bold">Zip & Export</h3>
              <p className="text-muted-foreground text-sm font-sans">Click export to process the entire batch locally in your browser. You'll receive a neat ZIP file containing all your branded images.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
