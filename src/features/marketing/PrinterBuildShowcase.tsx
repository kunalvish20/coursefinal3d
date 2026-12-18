'use client';

import { useEffect, useState } from 'react';

const BUILD_STAGES = [
  { id: '01', label: 'Design & Slice', detail: 'Model prepared', tone: 'cyan' },
  { id: '02', label: '3D Printing', detail: 'Layer by layer', tone: 'amber' },
  { id: '03', label: 'Finished Product', detail: 'Ready to sell', tone: 'emerald' },
] as const;

const CYCLE_MS = 12000;

function getStageFromElapsed(ms: number): number {
  const t = ms % CYCLE_MS;
  if (t < 3500) return 0;
  if (t < 8500) return 1;
  return 2;
}

export function PrinterBuildShowcase() {
  const [stageIndex, setStageIndex] = useState(1);

  useEffect(() => {
    const start = performance.now() - 4200;
    const sync = () => {
      setStageIndex(getStageFromElapsed(performance.now() - start));
    };
    sync();
    const timer = setInterval(sync, 250);
    return () => clearInterval(timer);
  }, []);

  const currentStage = BUILD_STAGES[stageIndex];

  return (
    <div className="sw5-founder-visual">
      <div
        className={`sw5-printer-stage is-stage-${currentStage.tone}`}
        aria-label="Animated CoreXY 3D printer manufacturing process"
      >
        {/* Top Machine Telemetry HUD */}
        <div className="sw5-printer-hud">
          <span className="sw5-printer-status">
            <i aria-hidden="true" />
            COMPLETE PRODUCTION WORKFLOW
          </span>
          <span className="sw5-printer-temps">
            IDEA <i aria-hidden="true">→</i> FINISHED PRODUCT
          </span>
        </div>
        <div className="sw5-printer-progress-track" aria-hidden="true">
          <span className="sw5-printer-progress-fill" />
        </div>

        <div className="sw5-workflow-intro">
          <div>
            <small>END-TO-END PRODUCTION</small>
            <h3>From digital idea to a finished product.</h3>
          </div>
          <p>One connected workflow. Three clear stages.</p>
        </div>

        <div className="sw5-production-line" role="list" aria-label="Complete 3D printing process">
          {[
            { number: '01', eyebrow: 'PREPARE', title: 'Design & Slice', detail: 'Model prepared into printable layers', status: 'FILE READY', tone: 'cyan' },
            { number: '02', eyebrow: 'PRODUCE', title: '3D Printing', detail: 'Object built precisely, layer by layer', status: 'PRINTING', tone: 'amber' },
            { number: '03', eyebrow: 'DELIVER', title: 'Finished Product', detail: 'A real product, ready to sell', status: 'READY TO SELL', tone: 'emerald' },
          ].map((stage, index) => (
            <div className={`sw5-process-card sw5-process-${stage.tone}${index === stageIndex ? ' is-active' : ''}`} role="listitem" key={stage.number}>
              <div className="sw5-process-label">
                <span>{stage.number}</span>
                <small>{stage.eyebrow}</small>
              </div>
              <div className="sw5-mini-printer" aria-hidden="true">
                <div className="sw5-mini-printer-top"><i /><i /></div>
                <div className="sw5-mini-chamber">
                  <span className="sw5-mini-light" />
                  <span className="sw5-mini-gantry"><i /></span>
                  <span className={`sw5-mini-object sw5-mini-object-${index + 1}`} />
                  <span className="sw5-mini-bed" />
                </div>
                <div className="sw5-mini-console"><i /><span /></div>
              </div>
              <div className="sw5-process-copy">
                <strong>{stage.title}</strong>
                <small>{stage.detail}</small>
                <span><i aria-hidden="true" />{stage.status}</span>
              </div>
              {index < 2 && <span className="sw5-process-arrow" aria-hidden="true">→</span>}
            </div>
          ))}
        </div>

        {/* Enclosed CoreXY 3D Printer Viewport */}
        <div className="sw5-printer-viewport">
          <svg
            className="sw5-printer-svg"
            viewBox="0 0 440 326"
            fill="none"
            role="img"
            aria-label="Enclosed CoreXY 3D printer building a colorful designer product from CAD to finished print"
          >
            <defs>
              <linearGradient id="sw5Chassis" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#353028" />
                <stop offset="100%" stopColor="#171410" />
              </linearGradient>
              <linearGradient id="sw5ChamberBg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1e1b18" />
                <stop offset="100%" stopColor="#0d0c0b" />
              </linearGradient>
              <linearGradient id="sw5GoldGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#fae39c" />
                <stop offset="50%" stopColor="#dca742" />
                <stop offset="100%" stopColor="#a3701c" />
              </linearGradient>
              <linearGradient id="sw5ProductGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="35%" stopColor="#a78bfa" />
                <stop offset="70%" stopColor="#fb7185" />
                <stop offset="100%" stopColor="#fbbf24" />
              </linearGradient>
              <linearGradient id="sw5ProductShade" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.32" />
                <stop offset="45%" stopColor="#ffffff" stopOpacity="0.04" />
                <stop offset="100%" stopColor="#000000" stopOpacity="0.28" />
              </linearGradient>
              <linearGradient id="sw5SpoolGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#fb7185" />
                <stop offset="50%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#38bdf8" />
              </linearGradient>
              <linearGradient id="sw5PeiBed" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#26221b" />
                <stop offset="50%" stopColor="#463c2b" />
                <stop offset="100%" stopColor="#26221b" />
              </linearGradient>
              <linearGradient id="sw5ChamberLight" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fde68a" stopOpacity="0.24" />
                <stop offset="100%" stopColor="#fde68a" stopOpacity="0" />
              </linearGradient>
              <radialGradient id="sw5NozzleGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#fef3c7" stopOpacity="1" />
                <stop offset="45%" stopColor="#fb7185" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="sw5FinishAura" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#34d399" stopOpacity="0.35" />
                <stop offset="55%" stopColor="#f59e0b" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#34d399" stopOpacity="0" />
              </radialGradient>
              <clipPath id="sw5BuildClip">
                <rect className="sw5-build-mask" x="148" y="132" width="144" height="114" />
              </clipPath>
            </defs>

            {/* Multi-Color 4-Spool AMS Rack (Right Side) */}
            <g transform="translate(390, 96)">
              <rect x="-14" y="-34" width="14" height="84" rx="3" fill="#2d2820" stroke="#4f4739" strokeWidth="1" />
              <circle cx="0" cy="-22" r="11" fill="#1d1a14" stroke="#38bdf8" strokeWidth="3.5" />
              <circle cx="0" cy="4" r="11" fill="#1d1a14" stroke="#a78bfa" strokeWidth="3.5" />
              <circle cx="0" cy="30" r="11" fill="#1d1a14" stroke="#fb7185" strokeWidth="3.5" />
              <g className="sw5-spool-spin" transform="translate(0, 62)">
                <circle cx="0" cy="0" r="16" fill="#1d1a14" stroke="#4f4739" strokeWidth="1.8" />
                <circle cx="0" cy="0" r="11" fill="none" stroke="url(#sw5SpoolGrad)" strokeWidth="5.5" strokeDasharray="10 3" />
                <circle cx="0" cy="0" r="4" fill="#0f0d0a" stroke="#6d6352" strokeWidth="1.4" />
              </g>
            </g>

            {/* Enclosed CoreXY Outer Chassis */}
            <rect x="64" y="28" width="312" height="274" rx="14" fill="url(#sw5Chassis)" stroke="#554d3e" strokeWidth="1.5" />
            {/* Top Glass Lid */}
            <path d="M78 28 H362 L352 18 H88 Z" fill="#2b261f" stroke="#5e5544" strokeWidth="1.2" />
            {/* Top Angled Touchscreen */}
            <rect x="284" y="20" width="54" height="13" rx="3" fill="#0e0c0a" stroke="#d4a142" strokeWidth="1" />
            <rect x="290" y="24" width="24" height="2.2" rx="1" fill="#38bdf8" />
            <rect x="290" y="28" width="16" height="1.8" rx="1" fill="#34d399" />

            {/* Interior Print Chamber */}
            <rect x="80" y="44" width="280" height="222" rx="8" fill="url(#sw5ChamberBg)" stroke="#3e382d" strokeWidth="1.2" />

            {/* Top Chamber LED Bar & Soft Downward Light */}
            <rect x="110" y="48" width="220" height="3.5" rx="1.75" fill="#fde68a" opacity="0.88" />
            <polygon points="110,51 330,51 356,220 84,220" fill="url(#sw5ChamberLight)" />

            {/* Blueprint Grid Inside Chamber */}
            <g opacity="0.16" stroke="#38bdf8" strokeWidth="0.6">
              <path d="M90 80H350M90 120H350M90 160H350M90 200H350M90 240H350" />
              <path d="M120 54V258M170 54V258M220 54V258M270 54V258M320 54V258" />
            </g>

            {/* Auxiliary Part Cooling Fan (Left Chamber Wall) */}
            <g transform="translate(86, 152)">
              <rect x="0" y="0" width="12" height="54" rx="3" fill="#231f18" stroke="#474034" strokeWidth="1" />
              <line x1="3" y1="10" x2="9" y2="10" stroke="#756b58" strokeWidth="1.5" />
              <line x1="3" y1="18" x2="9" y2="18" stroke="#756b58" strokeWidth="1.5" />
              <line x1="3" y1="26" x2="9" y2="26" stroke="#756b58" strokeWidth="1.5" />
              <line x1="3" y1="34" x2="9" y2="34" stroke="#756b58" strokeWidth="1.5" />
              <line x1="3" y1="42" x2="9" y2="42" stroke="#756b58" strokeWidth="1.5" />
            </g>

            {/* Dual Z-Axis Lead Screws */}
            <line x1="104" y1="54" x2="104" y2="256" stroke="#6c6250" strokeWidth="2.4" strokeDasharray="3 2.5" />
            <line x1="336" y1="54" x2="336" y2="256" stroke="#6c6250" strokeWidth="2.4" strokeDasharray="3 2.5" />

            {/* Heated Aluminum Bed + Magnetic Textured PEI Plate */}
            <rect x="116" y="248" width="208" height="8" rx="2.5" fill="#262119" stroke="#534a3b" strokeWidth="1" />
            <rect x="122" y="242" width="196" height="6.5" rx="2" fill="url(#sw5PeiBed)" stroke="#7c6c52" strokeWidth="1" />
            <rect x="200" y="248" width="40" height="4" rx="1.5" fill="#d4a142" opacity="0.8" />

            {/* Stage 4 Completion Aura Behind Product */}
            <ellipse className="sw5-finish-aura" cx="220" cy="194" rx="76" ry="62" fill="url(#sw5FinishAura)" />

            {/* Stage 1 & 2: CAD Wireframe + Dimension Guides */}
            <g className="sw5-cad-wireframe" stroke="#38bdf8" strokeWidth="1.2" strokeDasharray="3.5 3">
              <path d="M188 242 L176 204 Q172 178 192 162 L198 144 L242 144 L248 162 Q268 178 264 204 L252 242 Z" />
              <ellipse cx="220" cy="144" rx="22" ry="5" />
              <line x1="176" y1="194" x2="264" y2="194" opacity="0.65" />
            </g>

            {/* Stage 2: Violet Slicer Scan Plane */}
            <g className="sw5-slice-plane">
              <line x1="154" y1="242" x2="286" y2="242" stroke="#a78bfa" strokeWidth="2.2" />
              <rect x="154" y="234" width="132" height="8" fill="#a78bfa" opacity="0.24" />
            </g>

            {/* Stage 3 & 4: Sculpted Ribbed Designer Lamp / Vase Product */}
            <g clipPath="url(#sw5BuildClip)">
              {/* Main Sculpted Silhouette */}
              <path
                d="M188 242 L176 204 Q172 178 192 162 L198 144 L242 144 L248 162 Q268 178 264 204 L252 242 Z"
                fill="url(#sw5ProductGrad)"
              />
              {/* 3D Dimensional Lighting Overlay */}
              <path
                d="M188 242 L176 204 Q172 178 192 162 L198 144 L242 144 L248 162 Q268 178 264 204 L252 242 Z"
                fill="url(#sw5ProductShade)"
              />
              {/* Vertical Architectural Flutes */}
              <g stroke="#fff8e6" strokeWidth="1.1" opacity="0.32">
                <path d="M196 241 Q188 198 202 145" />
                <path d="M208 241 Q204 196 211 145" />
                <path d="M220 241 L220 145" />
                <path d="M232 241 Q236 196 229 145" />
                <path d="M244 241 Q252 198 238 145" />
              </g>
              {/* Glossy Top Rim */}
              <ellipse cx="220" cy="144" rx="22" ry="5" fill="#fef08a" stroke="#fffbeb" strokeWidth="1" />
              <ellipse cx="220" cy="144" rx="14" ry="2.6" fill="#7c2d12" opacity="0.55" />
            </g>

            {/* Stage 4 Floating Product Complete Tag */}
            <g className="sw5-finish-badge">
              <rect x="150" y="106" width="140" height="22" rx="11" fill="#064e3b" stroke="#34d399" strokeWidth="1.1" />
              <circle cx="163" cy="117" r="3.5" fill="#34d399" />
              <text
                x="225"
                y="120.5"
                textAnchor="middle"
                fill="#ecfdf5"
                fontSize="8.5"
                fontWeight="700"
                letterSpacing="0.8"
              >
                READY TO SHIP
              </text>
            </g>

            {/* CoreXY Carbon-Fiber X-Axis Gantry + Direct-Drive Toolhead */}
            <g className="sw5-printer-gantry">
              <rect x="96" y="102" width="248" height="4" rx="2" fill="#2d2922" stroke="#5a5143" strokeWidth="0.8" />
              <rect x="96" y="110" width="248" height="4" rx="2" fill="#2d2922" stroke="#5a5143" strokeWidth="0.8" />

              <g className="sw5-printer-head">
                <path
                  d="M220 88 C220 60, 290 54, 342 84"
                  stroke="#fb7185"
                  strokeWidth="2.2"
                  opacity="0.78"
                />
                <rect x="200" y="88" width="40" height="38" rx="7" fill="#1e1b16" stroke="#d4a142" strokeWidth="1.4" />
                <circle cx="220" cy="105" r="9.5" fill="#2c271f" stroke="#584f40" strokeWidth="1" />
                <circle cx="220" cy="105" r="3" fill="#38bdf8" />
                <rect x="193" y="106" width="7" height="14" rx="2" fill="#2a251d" stroke="#d4a142" strokeWidth="0.9" />
                <path d="M214 126 H226 L222 138 H218 Z" fill="url(#sw5GoldGrad)" />
                <g className="sw5-nozzle-spark">
                  <circle cx="220" cy="139" r="13" fill="url(#sw5NozzleGlow)" />
                  <circle cx="220" cy="139" r="2.5" fill="#fffbeb" />
                </g>
              </g>
            </g>

            {/* Bottom Chassis Brand Strip */}
            <rect x="170" y="278" width="100" height="10" rx="5" fill="#242019" stroke="#473f33" strokeWidth="1" />
            <circle cx="182" cy="283" r="2.5" fill="#34d399" />
            <rect x="191" y="281.5" width="66" height="3" rx="1.5" fill="#d4a142" opacity="0.7" />
          </svg>
        </div>

        {/* 4-Stage Color-Coded Building Process Stepper */}
        <div className="sw5-printer-steps" role="list" aria-label="3D printing workflow stages">
          {BUILD_STAGES.map((stage, i) => (
            <div
              key={stage.id}
              role="listitem"
              className={`sw5-printer-step sw5-step-${stage.tone}${i === stageIndex ? ' is-active' : ''}`}
            >
              <span className="sw5-printer-step-num">{stage.id}</span>
              <div>
                <strong>{stage.label}</strong>
                <small>{stage.detail}</small>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Clean Non-Overlapping Proof Footer */}
      <div className="sw5-founder-proof">
        <div className="sw5-revenue-pill">
          <small>YEARLY REVENUE</small>
          <strong>₹2 Cr</strong>
          <span>from 1 printer, in 1 year</span>
        </div>
        <div className="sw5-funding-pill">
          <span className="sw5-funding-dot" aria-hidden="true" />
          <span>No funding. No investors.</span>
        </div>
      </div>
    </div>
  );
}
