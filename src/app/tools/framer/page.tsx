import Framer from "../../../sections/tool/framer";

export default function FramerPage() {
  return (
    <div className="flex-1 bg-background flex flex-col">
      <Framer />
      
      <section className="flex-1 py-16 bg-muted/30 border-t-2 border-foreground">
        <div className="container-custom max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold font-serif mb-8 text-center text-foreground">How The Framer works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="space-y-4">
              <div className="text-2xl font-black text-primary font-mono">01</div>
              <h3 className="text-lg font-bold">Pick an Aspect Ratio</h3>
              <p className="text-muted-foreground text-sm font-sans">Choose from standard constraints like 1:1 Square, 16:9 Wide, or Passport dimensions to set your canvas frame.</p>
            </div>
            <div className="space-y-4">
              <div className="text-2xl font-black text-primary font-mono">02</div>
              <h3 className="text-lg font-bold">Pan and Zoom</h3>
              <p className="text-muted-foreground text-sm font-sans">Instead of dragging clunky corner handles, just drag the image underneath the frame window to align your subject perfectly.</p>
            </div>
            <div className="space-y-4">
              <div className="text-2xl font-black text-primary font-mono">03</div>
              <h3 className="text-lg font-bold">Smart Cropping</h3>
              <p className="text-muted-foreground text-sm font-sans">Click export to precisely slice the image according to your frame dimensions without any loss of quality.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
