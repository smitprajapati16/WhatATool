import Studio from "../../../sections/tool/studio";

export default function StudioPage() {
  return (
    <div className="flex-1 bg-background flex flex-col">
      <Studio />
      
      <section className="flex-1 py-16 bg-muted/30 border-t-2 border-foreground">
        <div className="container-custom max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold font-serif mb-8 text-center text-foreground">How The Studio works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="space-y-4">
              <div className="text-2xl font-black text-primary font-mono">01</div>
              <h3 className="text-lg font-bold">Import a Subject</h3>
              <p className="text-muted-foreground text-sm font-sans">Upload a transparent image (like the ones exported from our Background Remover).</p>
            </div>
            <div className="space-y-4">
              <div className="text-2xl font-black text-primary font-mono">02</div>
              <h3 className="text-lg font-bold">Cast a Shadow</h3>
              <p className="text-muted-foreground text-sm font-sans">Use the lighting controls to dial in the exact blur, opacity, and offset of your drop shadow to create depth.</p>
            </div>
            <div className="space-y-4">
              <div className="text-2xl font-black text-primary font-mono">03</div>
              <h3 className="text-lg font-bold">Set the Scene</h3>
              <p className="text-muted-foreground text-sm font-sans">Pick a striking backdrop color using the presets or a custom HEX code, then download your professional product shot.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
