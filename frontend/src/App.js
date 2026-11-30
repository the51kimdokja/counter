import { useEffect } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import LoveTree from "@/components/LoveTree";

function useSmoothScroll() {
  useEffect(() => {
    let lenis;
    let raf;
    let cancelled = false;

    (async () => {
      try {
        const mod = await import("@studio-freight/lenis");
        if (cancelled) return;
        const Lenis = mod.default || mod;
        lenis = new Lenis({
          duration: 1.2,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          smoothWheel: true,
          smoothTouch: false,
        });
        const loop = (time) => {
          lenis.raf(time);
          raf = requestAnimationFrame(loop);
        };
        raf = requestAnimationFrame(loop);
      } catch (e) {
        // silent
      }
    })();

    return () => {
      cancelled = true;
      if (raf) cancelAnimationFrame(raf);
      if (lenis && lenis.destroy) lenis.destroy();
    };
  }, []);
}

function App() {
  useSmoothScroll();
  return (
    <div className="App" data-testid="app-root">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LoveTree />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
