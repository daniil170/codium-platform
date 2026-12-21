"use client";

import { useEffect, useRef } from "react";

interface NeuronBackgroundProps {
  dark?: boolean;
}

interface Node {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  pulse: number;
  pulseSpeed: number;
}

export function NeuronBackground({ dark = false }: NeuronBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const nodeCount = Math.min(
      52,
      Math.max(22, Math.floor((width * height) / 28000))
    );
    const maxDist = 165;
    const mouse = { x: -9999, y: -9999 };

    const nodes: Node[] = Array.from({ length: nodeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      radius: 2 + Math.random() * 2,
      pulse: Math.random() * Math.PI * 2,
      pulseSpeed: 0.02 + Math.random() * 0.02,
    }));

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    const handleMouseLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseleave", handleMouseLeave);

    let animId = 0;

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      const lineIndigo = dark ? "129, 140, 248" : "99, 102, 241";
      const lineOrange = dark ? "251, 146, 60" : "249, 115, 22";
      const nodeNeutral = dark
        ? "rgba(244, 244, 245, 0.35)"
        : "rgba(39, 39, 42, 0.25)";

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];

        if (!prefersReducedMotion) {
          a.x += a.vx;
          a.y += a.vy;
          a.pulse += a.pulseSpeed;

          if (a.x < 0 || a.x > width) a.vx *= -1;
          if (a.y < 0 || a.y > height) a.vy *= -1;

          const dxM = mouse.x - a.x;
          const dyM = mouse.y - a.y;
          const distM = Math.hypot(dxM, dyM);
          if (distM < 180 && distM > 1) {
            a.x += (dxM / distM) * 0.22;
            a.y += (dyM / distM) * 0.22;
          }
        }

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * (dark ? 0.26 : 0.16);
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle =
              (i + j) % 4 === 0
                ? `rgba(${lineOrange}, ${alpha * 1.15})`
                : `rgba(${lineIndigo}, ${alpha})`;
            ctx.lineWidth = 1.2;
            ctx.stroke();
          }
        }

        const pulseScale = 1 + Math.sin(a.pulse) * 0.25;
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.radius * pulseScale, 0, Math.PI * 2);
        ctx.fillStyle =
          i % 4 === 0 ? `rgba(${lineOrange}, 0.55)` : nodeNeutral;
        ctx.fill();
      }

      if (!prefersReducedMotion) {
        animId = requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [dark]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    />
  );
}
