import BackgroundRemover from "../../../sections/tool/background-remover";

export default function RemoveBgPage() {
  return (
    <div className="flex-1 bg-background flex flex-col">
      <BackgroundRemover />
      
      <section className="flex-1 py-16 bg-muted/30 border-t-2 border-foreground">
        <div className="container-custom max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold font-serif mb-8 text-center text-foreground">How the Background Remover works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="space-y-4">
              <div className="text-2xl font-black text-primary font-mono">01</div>
              <h3 className="text-lg font-bold">Upload Image</h3>
              <p className="text-muted-foreground text-sm font-sans">Drop any image featuring a clear subject. We support JPG, PNG, and WebP.</p>
            </div>
            <div className="space-y-4">
              <div className="text-2xl font-black text-primary font-mono">02</div>
              <h3 className="text-lg font-bold">AI Processing</h3>
              <p className="text-muted-foreground text-sm font-sans">Our on-device AI model mathematically separates the foreground subject from the background instantly.</p>
            </div>
            <div className="space-y-4">
              <div className="text-2xl font-black text-primary font-mono">03</div>
              <h3 className="text-lg font-bold">Export Transparent</h3>
              <p className="text-muted-foreground text-sm font-sans">Download the result as a high-quality transparent PNG, perfectly primed for use in The Studio.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
