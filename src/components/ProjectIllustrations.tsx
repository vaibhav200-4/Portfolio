import { useEffect, useRef } from 'react';
import type { ProjectVisualType } from '../data/content';

function HealthPulseVisual() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    let visible = true;
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    io.observe(canvas);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    let phase = 0;
    let raf = 0;

    const ecgSample = (t: number) => {
      const x = ((t % 1) + 1) % 1;
      if (x > 0.12 && x < 0.2) return -Math.sin(((x - 0.12) / 0.08) * Math.PI) * 0.12;
      if (x >= 0.28 && x < 0.32) return 0.15;
      if (x >= 0.32 && x < 0.36) return -0.95;
      if (x >= 0.36 && x < 0.4) return 0.32;
      if (x >= 0.5 && x < 0.64) return -Math.sin(((x - 0.5) / 0.14) * Math.PI) * 0.22;
      return 0;
    };

    const draw = () => {
      if (visible) {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        ctx.clearRect(0, 0, w, h);

        // Background clinical calendar hairline grid
        ctx.strokeStyle = 'rgba(241, 237, 228, 0.09)';
        ctx.lineWidth = 1;
        const cols = 7;
        const rows = 5;
        for (let c = 1; c < cols; c++) {
          const x = (w / cols) * c;
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, h);
          ctx.stroke();
        }
        for (let r = 1; r < rows; r++) {
          const y = (h / rows) * r;
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();
        }

        // Highlighted appointment blocks on calendar cells
        const slots = [
          [1, 1],
          [3, 1],
          [5, 2],
          [2, 3],
          [4, 3],
        ];
        const cw = w / cols;
        const ch = h / rows;
        slots.forEach(([sc, sr], i) => {
          ctx.fillStyle =
            i % 2 === 0
              ? 'rgba(200, 100, 59, 0.22)'
              : 'rgba(255, 122, 89, 0.14)';
          ctx.fillRect(sc * cw + 6, sr * ch + 6, cw - 12, ch - 12);
          ctx.strokeStyle = 'rgba(200, 100, 59, 0.55)';
          ctx.strokeRect(sc * cw + 6, sr * ch + 6, cw - 12, ch - 12);
        });

        // Live ECG waveform across middle
        const midY = h * 0.54;
        const amp = h * 0.26;
        ctx.beginPath();
        for (let x = 0; x <= w; x += 2) {
          const t = x / (w * 0.45) - phase;
          const y = midY + ecgSample(t) * amp;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = '#FF7A59';
        ctx.lineWidth = 2.2;
        ctx.shadowColor = 'rgba(255, 122, 89, 0.85)';
        ctx.shadowBlur = 12;
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Leading pulse dot
        const leadX = ((phase * 0.45 * w) % w + w) % w;
        const leadY = midY + ecgSample(leadX / (w * 0.45) - phase) * amp;
        ctx.fillStyle = '#F1EDE4';
        ctx.beginPath();
        ctx.arc(leadX, leadY, 3.5, 0, Math.PI * 2);
        ctx.fill();

        if (!prefersReduced) phase += 0.004;
      }

      if (!prefersReduced) {
        raf = requestAnimationFrame(draw);
      }
    };

    draw();
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div className="relative h-full w-full bg-[#121110]">
      <canvas ref={canvasRef} className="block h-full w-full" />
      <div className="pointer-events-none absolute top-4 left-4 flex items-center gap-4">
        <span className="editorial-label text-[#FF7A59]">ECG TELEMETRY</span>
        <span className="editorial-label text-[#F1EDE4]/45">SCHEDULE MATRIX</span>
      </div>
      <div className="pointer-events-none absolute right-4 bottom-4">
        <span className="editorial-label text-[#F1EDE4]/45">
          CLINICAL WORKFLOW · GEMINI + PINECONE
        </span>
      </div>
    </div>
  );
}

function CarbonVaultVisual() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    let visible = true;
    const io = new IntersectionObserver(
      (e) => {
        visible = e[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    io.observe(canvas);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    let t = 0;
    let raf = 0;

    const draw = () => {
      if (visible) {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        ctx.clearRect(0, 0, w, h);

        const cols = 14;
        const rows = 9;
        const pad = 28;
        const gw = (w - pad * 2) / cols;
        const gh = (h - pad * 2) / rows;

        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const val =
              0.5 +
              0.5 *
                Math.sin(c * 0.45 + t * 0.7) *
                Math.cos(r * 0.55 - t * 0.5) +
              0.25 * Math.sin((c + r) * 0.35 + t);
            const norm = Math.max(0, Math.min(1, val * 0.78));
            const x = pad + c * gw;
            const y = pad + r * gh;

            // Warm editorial satellite thermal palette (charcoal -> burnt orange -> coral glow)
            if (norm > 0.68) {
              ctx.fillStyle = `rgba(255, 122, 89, ${(0.35 + norm * 0.5).toFixed(2)})`;
            } else if (norm > 0.36) {
              ctx.fillStyle = `rgba(200, 100, 59, ${(0.22 + norm * 0.45).toFixed(2)})`;
            } else {
              ctx.fillStyle = `rgba(241, 237, 228, ${(0.04 + norm * 0.14).toFixed(2)})`;
            }

            ctx.fillRect(x + 2, y + 2, gw - 4, gh - 4);
            ctx.strokeStyle = 'rgba(241, 237, 228, 0.08)';
            ctx.strokeRect(x + 2, y + 2, gw - 4, gh - 4);
          }
        }

        // Crosshair orbital target
        const tx = pad + gw * 8.5;
        const ty = pad + gh * 4.5;
        ctx.strokeStyle = '#F1EDE4';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(tx - 18, ty);
        ctx.lineTo(tx + 18, ty);
        ctx.moveTo(tx, ty - 18);
        ctx.lineTo(tx, ty + 18);
        ctx.stroke();
        ctx.strokeRect(tx - 26, ty - 26, 52, 52);

        if (!prefersReduced) t += 0.015;
      }

      if (!prefersReduced) {
        raf = requestAnimationFrame(draw);
      }
    };

    draw();
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div className="relative h-full w-full bg-[#121110]">
      <canvas ref={canvasRef} className="block h-full w-full" />
      <div className="pointer-events-none absolute top-3 left-4 flex items-center gap-4">
        <span className="editorial-label text-[#FF7A59]">NDVI / LST MATRIX</span>
        <span className="editorial-label text-[#F1EDE4]/45">ORBITAL SCAN</span>
      </div>
      <div className="pointer-events-none absolute right-4 bottom-3">
        <span className="editorial-label text-[#F1EDE4]/45">
          ESG VERIFICATION · ANOMALY DETECTION
        </span>
      </div>
    </div>
  );
}

function GdprVisual() {
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#121110] p-6 sm:p-8">
      <div className="flex items-center justify-between border-b border-[#F1EDE4]/15 pb-3">
        <span className="editorial-label text-[#FF7A59]">
          GDPR COMPLIANCE DOSSIER
        </span>
        <span className="editorial-label text-[#F1EDE4]/55 tabular-nums">
          99 ARTICLES · 337 OBLIGATIONS
        </span>
      </div>

      {/* Ruled Legal Document Lines with Animated Coral Scanner Bar */}
      <div className="relative my-5 flex-1 border border-[#F1EDE4]/15 bg-[#0E0D0C] p-5">
        <div className="space-y-3">
          {[
            { art: 'ART. 05', w: '88%', flag: true },
            { art: 'ART. 06', w: '74%', flag: false },
            { art: 'ART. 17', w: '92%', flag: true },
            { art: 'ART. 25', w: '66%', flag: false },
            { art: 'ART. 32', w: '84%', flag: true },
            { art: 'ART. 33', w: '78%', flag: false },
            { art: 'ART. 44', w: '70%', flag: false },
          ].map((row) => (
            <div
              key={row.art}
              className="flex items-center gap-4 border-b border-[#F1EDE4]/10 pb-2.5"
            >
              <span className="editorial-label w-16 shrink-0 text-[#F1EDE4]/50">
                {row.art}
              </span>
              <div className="h-2 flex-1 bg-[#F1EDE4]/8">
                <div
                  className={row.flag ? 'h-full bg-[#C8643B]' : 'h-full bg-[#F1EDE4]/25'}
                  style={{ width: row.w }}
                />
              </div>
              <span
                className={`editorial-label text-[10px] ${
                  row.flag ? 'text-[#FF7A59]' : 'text-[#F1EDE4]/35'
                }`}
              >
                {row.flag ? 'MATCH' : 'INDEXED'}
              </span>
            </div>
          ))}
        </div>

        {/* Sweeping Coral Scan Highlight Bar */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-transparent via-[#FF7A59]/30 to-transparent"
          style={{
            animation: 'gdpr-scan 3.4s ease-in-out infinite',
            borderBottom: '1px solid #FF7A59',
          }}
        />
      </div>

      <div className="flex items-center justify-between text-[#F1EDE4]/50">
        <span className="editorial-label">PINECONE VECTOR RETRIEVAL</span>
        <span className="editorial-label text-[#C8643B]">RAG ENGINE</span>
      </div>

      <style>{`
        @keyframes gdpr-scan {
          0%, 100% { transform: translateY(0%); }
          50% { transform: translateY(420%); }
        }
        @media (prefers-reduced-motion: reduce) {
          @keyframes gdpr-scan { 0%, 100% { transform: translateY(150%); } }
        }
      `}</style>
    </div>
  );
}

function YouTubeVisual() {
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#121110] p-6 sm:p-8">
      <div className="flex items-center justify-between border-b border-[#F1EDE4]/15 pb-3">
        <span className="editorial-label text-[#FF7A59]">
          MULTILINGUAL TRANSCRIPT RAG
        </span>
        <span className="editorial-label text-[#F1EDE4]/55">
          FAISS · LANGCHAIN
        </span>
      </div>

      {/* Central Play Emblem + Multilingual Speech Cards */}
      <div className="relative my-4 flex flex-1 flex-col items-center justify-center gap-5">
        {/* Sharp Swiss Play Frame */}
        <div className="relative flex h-24 w-36 items-center justify-center border border-[#C8643B] bg-[#0E0D0C]">
          <div
            aria-hidden="true"
            className="h-0 w-0 border-y-[15px] border-l-[24px] border-y-transparent border-l-[#FF7A59] translate-x-1"
            style={{ filter: 'drop-shadow(0 0 14px rgba(255,122,89,0.75))' }}
          />
          <span className="editorial-label absolute -top-2.5 right-2 bg-[#121110] px-1.5 text-[10px] text-[#F1EDE4]/70">
            STREAM
          </span>
        </div>

        {/* Multilingual Speech Bubbles: EN / हिंदी / Hinglish */}
        <div className="grid w-full grid-cols-3 gap-3">
          {[
            { lang: 'EN', text: 'Summarize key concepts' },
            { lang: 'हिंदी', text: 'मुख्य बिंदु समझाएं' },
            { lang: 'HINGLISH', text: 'Short notes bana do' },
          ].map((b, i) => (
            <div
              key={b.lang}
              className="border border-[#F1EDE4]/20 bg-[#0E0D0C] p-3"
              style={{
                borderTopColor: i === 1 ? '#FF7A59' : 'rgba(200,100,59,0.7)',
                borderTopWidth: '2px',
              }}
            >
              <span className="editorial-label block text-[10px] text-[#FF7A59]">
                {b.lang}
              </span>
              <p className="mt-1.5 text-xs leading-snug text-[#F1EDE4]/85">
                {b.text}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between text-[#F1EDE4]/50">
        <span className="editorial-label">EN · हिंदी · HINGLISH</span>
        <span className="editorial-label text-[#C8643B]">VECTOR QA</span>
      </div>
    </div>
  );
}

function KochiMetroVisual() {
  const stations = ['ALUVA', 'KALAMASSERY', 'EDAPPALLY', 'MG ROAD', 'VYTTILA', 'PETTA'];

  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#121110] p-6 sm:p-8">
      <div className="flex items-center justify-between border-b border-[#F1EDE4]/15 pb-3">
        <span className="editorial-label text-[#FF7A59]">
          KOCHI METRO CORRIDOR
        </span>
        <span className="editorial-label text-[#F1EDE4]/55">
          PREDICTIVE SCHEDULING
        </span>
      </div>

      {/* Schematic Animated Metro Line with Moving Glowing Train Dots */}
      <div className="relative my-auto py-8">
        <svg viewBox="0 0 600 180" className="h-auto w-full overflow-visible">
          {/* Upper & Lower Rail Tracks */}
          <line
            x1="28"
            y1="72"
            x2="572"
            y2="72"
            stroke="rgba(241,237,228,0.28)"
            strokeWidth="2"
          />
          <line
            x1="28"
            y1="106"
            x2="572"
            y2="106"
            stroke="rgba(200,100,59,0.55)"
            strokeWidth="2"
          />

          {/* Station Nodes & Labels */}
          {stations.map((st, idx) => {
            const x = 28 + (idx / (stations.length - 1)) * 544;
            return (
              <g key={st}>
                <line
                  x1={x}
                  y1="62"
                  x2={x}
                  y2="116"
                  stroke="rgba(241,237,228,0.22)"
                  strokeWidth="1"
                />
                <rect
                  x={x - 4}
                  y="68"
                  width="8"
                  height="8"
                  fill="#0E0D0C"
                  stroke="#F1EDE4"
                  strokeWidth="1.5"
                />
                <rect
                  x={x - 4}
                  y="102"
                  width="8"
                  height="8"
                  fill="#0E0D0C"
                  stroke="#C8643B"
                  strokeWidth="1.5"
                />
                <text
                  x={x}
                  y={idx % 2 === 0 ? 44 : 144}
                  textAnchor="middle"
                  fill="rgba(241,237,228,0.72)"
                  fontSize="10"
                  letterSpacing="1.6"
                  fontFamily="Inter Tight, sans-serif"
                >
                  {st}
                </text>
              </g>
            );
          })}

          {/* Moving Train Dots */}
          <circle r="6" cy="72" fill="#FF7A59">
            <animate
              attributeName="cx"
              values="28;572;28"
              dur="7s"
              repeatCount="indefinite"
            />
          </circle>
          <circle r="5" cy="106" fill="#F1EDE4">
            <animate
              attributeName="cx"
              values="572;28;572"
              dur="5.8s"
              repeatCount="indefinite"
            />
          </circle>
          <circle r="4.5" cy="106" fill="#C8643B">
            <animate
              attributeName="cx"
              values="240;572;28;240"
              dur="8.2s"
              repeatCount="indefinite"
            />
          </circle>
        </svg>
      </div>

      <div className="flex items-center justify-between text-[#F1EDE4]/50">
        <span className="editorial-label">DEMAND FORECASTING</span>
        <span className="editorial-label text-[#C8643B]">HEADWAY OPTIMIZER</span>
      </div>
    </div>
  );
}

export default function ProjectIllustration({
  type,
}: {
  type: ProjectVisualType;
}) {
  switch (type) {
    case 'healthpulse':
      return <HealthPulseVisual />;
    case 'carbonvault':
      return <CarbonVaultVisual />;
    case 'gdpr':
      return <GdprVisual />;
    case 'youtube':
      return <YouTubeVisual />;
    case 'kochi':
      return <KochiMetroVisual />;
  }
}
