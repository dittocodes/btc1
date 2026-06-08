import { useRef, useEffect } from "react";
import { useLandingBootState } from "@/contexts/LandingBootContext";

type WireframeGlobeProps = {
  variant?: "dark" | "light";
  className?: string;
};

export function WireframeGlobe({ variant = "dark", className = "" }: WireframeGlobeProps) {
  const { paused } = useLandingBootState();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>();

  useEffect(() => {
    if (paused) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const isLight = variant === "light";
    let angle = isLight ? 0.85 : 0;
    const latLines = 14;
    const lngLines = 20;

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      if (rect) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        canvas.style.width = `${rect.width}px`;
        canvas.style.height = `${rect.height}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };
    resize();
    window.addEventListener("resize", resize);

    const project3D = (lat: number, lng: number, rotY: number, radius: number, cx: number, cy: number) => {
      const φ = (lat * Math.PI) / 180;
      const λ = (lng * Math.PI) / 180 + rotY;
      const x = radius * Math.cos(φ) * Math.cos(λ);
      const y = radius * Math.sin(φ);
      const z = radius * Math.cos(φ) * Math.sin(λ);
      return { x: cx + x, y: cy - y, z };
    };

    const draw = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const RADIUS = Math.min(w, h) * 0.42;
      const CX = w / 2;
      const CY = h / 2;

      ctx.clearRect(0, 0, w, h);

      if (!isLight) {
        ctx.fillStyle = "#000000";
        ctx.fillRect(0, 0, w, h);
        const grd = ctx.createRadialGradient(CX, CY, 0, CX, CY, RADIUS * 1.2);
        grd.addColorStop(0, "rgba(124,58,237,0.15)");
        grd.addColorStop(0.5, "rgba(124,58,237,0.08)");
        grd.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, w, h);
      }

      const lineDim = isLight ? "rgba(255,255,255,0.35)" : "#7C3AED44";
      const equator = isLight ? "rgba(255,255,255,0.55)" : "#A78BFA88";

      if (isLight) {
        for (let lat = -90; lat <= 90; lat += 5) {
          for (let lng = 0; lng < 360; lng += 5) {
            const { x, y, z } = project3D(lat, lng, angle, RADIUS, CX, CY);
            const depth = z / RADIUS;
            if (depth > -0.2) {
              const size = depth > 0.15 ? 1.6 : depth > 0 ? 1.1 : 0.7;
              const alpha = depth > 0.15 ? 0.92 : depth > 0 ? 0.65 : 0.3;
              ctx.beginPath();
              ctx.arc(x, y, size, 0, Math.PI * 2);
              ctx.fillStyle = `rgba(255,255,255,${alpha})`;
              ctx.fill();
            }
          }
        }
      }

      for (let i = 0; i <= latLines; i++) {
        const lat = -90 + (180 / latLines) * i;
        ctx.beginPath();
        let first = true;
        for (let j = 0; j <= 360; j += 3) {
          const { x, y, z } = project3D(lat, j, angle, RADIUS, CX, CY);
          const visible = z > 0;
          if (first || !visible) {
            ctx.moveTo(x, y);
            first = !visible;
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.strokeStyle = lat === 0 ? equator : lineDim;
        ctx.lineWidth = isLight ? 0.5 : 0.6;
        ctx.stroke();
      }

      for (let i = 0; i < lngLines; i++) {
        const lng = (360 / lngLines) * i;
        ctx.beginPath();
        let first = true;
        for (let j = -90; j <= 90; j += 2) {
          const { x, y, z } = project3D(j, lng, angle, RADIUS, CX, CY);
          const visible = z > 0;
          if (first || !visible) {
            ctx.moveTo(x, y);
            first = !visible;
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.strokeStyle = lineDim;
        ctx.lineWidth = isLight ? 0.75 : 0.6;
        ctx.stroke();
      }

      if (!isLight) {
        ctx.beginPath();
        ctx.arc(CX, CY, RADIUS, 0, Math.PI * 2);
        ctx.strokeStyle = "#7C3AED99";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      angle += 0.004;
      animRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener("resize", resize);
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [variant, paused]);

  return <canvas ref={canvasRef} className={`w-full h-full block ${className}`} aria-hidden />;
}
