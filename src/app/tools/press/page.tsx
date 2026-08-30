import Press from "../../../sections/tool/press";

export default function PressPage() {
  return (
    <div className="flex-1 bg-background flex flex-col">
      <Press />
      
      <section className="flex-1 py-16 bg-muted/30 border-t-2 border-foreground">
        <div className="container-custom max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold font-serif mb-8 text-center text-foreground">How The Press works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="space-y-4">
              <div className="text-2xl font-black text-primary font-mono">01</div>
              <h3 className="text-lg font-bold">Drop an Image</h3>
              <p className="text-muted-foreground text-sm font-sans">Upload massive photos that are slowing down your website or taking up too much space.</p>
            </div>
            <div className="space-y-4">
              <div className="text-2xl font-black text-primary font-mono">02</div>
              <h3 className="text-lg font-bold">Select Format & Quality</h3>
              <p className="text-muted-foreground text-sm font-sans">Convert between modern formats like WebP and fine-tune the compression quality slider.</p>
            </div>
            <div className="space-y-4">
              <div className="text-2xl font-black text-primary font-mono">03</div>
              <h3 className="text-lg font-bold">Shrink & Save</h3>
              <p className="text-muted-foreground text-sm font-sans">Instantly compress the image using your browser's native engine, stripping away unnecessary bloat.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
