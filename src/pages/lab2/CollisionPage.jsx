import React, { useEffect, useMemo, useState } from 'react';
import { Play, Pause, RotateCcw, AlertTriangle, CheckCircle2 } from 'lucide-react';
import ModuleHeader from '../../components/ModuleHeader';
import ModuleFooter from '../../components/ModuleFooter';

const RADIUS_1 = 0.3;
const RADIUS_2 = 0.3;
const X1_INIT = 2.0;
const X2_INIT = 8.0;
const TOTAL_TIME = 5.0;

const COLLISION_CODE_BLOCKS = [
  {
    step: '01',
    title: 'Parameters, Radii & Initial Conditions',
    code: `import numpy as np
import matplotlib.pyplot as plt
from matplotlib.animation import FuncAnimation

m1, m2 = 1000.0, 2.0
radius1, radius2 = 0.3, 0.3
x1, x2 = 2.0, 8.0
v1, v2 = 3.0, 1.0`,
    summary: 'Notice the direct import `from matplotlib.animation import FuncAnimation`. Both balls have equal radii (0.3 m) even when m1 >> m2.',
    trap: null,
  },
  {
    step: '02',
    title: 'Discretize Time with np.arange',
    code: `dt = 0.01
total_time = 5.0
time = np.arange(0, total_time, dt)
X1, X2 = [], []`,
    summary: 'Generates 500 time samples from 0 up to (excluding) 5.0 s in steps of 0.01 s.',
    trap: 'EXAM TRAP: Unlike np.linspace(0, 5, N) which includes the endpoint, np.arange(0, 5.0, 0.01) EXCLUDES 5.0 (last value is 4.99).',
  },
  {
    step: '03',
    title: 'Position Update & Contact Guard',
    code: `for t in time:
    X1.append(x1); X2.append(x2)
    x1 = x1 + v1 * dt
    x2 = x2 + v2 * dt
    distance = x2 - x1
    if distance <= radius1 + radius2 and v1 > v2:
        u1, u2 = v1, v2`,
    summary: 'Checks if center separation is <= sum of radii AND ball 1 is still approaching ball 2 (v1 > v2).',
    trap: 'CRITICAL EXAM TRAP: Without `and v1 > v2`, if the balls still slightly overlap on the next frame (dt=0.01), the collision equations would fire AGAIN and reverse them back!',
  },
  {
    step: '04',
    title: 'Save Old Velocities & Apply Elastic Equations',
    code: `        v1 = ((m1 - m2)/(m1 + m2)) * u1 + ((2*m2)/(m1 + m2)) * u2
        v2 = ((2*m1)/(m1 + m2)) * u1 + ((m2 - m1)/(m1 + m2)) * u2`,
    summary: 'Computes post-collision velocities from saved pre-collision u1, u2—conserving both momentum and kinetic energy.',
    trap: 'EXAM TRAP: You MUST save `u1 = v1; u2 = v2` before overwriting `v1`. Using the newly updated `v1` inside the `v2` formula corrupts conservation!',
  },
  {
    step: '05',
    title: 'Equal-Aspect Window & Horizontal Track',
    code: `fig, ax = plt.subplots()
ax.set_xlim(0, 18)
ax.set_ylim(-1.5, 1.5)
ax.set_aspect("equal")
ax.axhline(0, color="black")`,
    summary: 'axhline(0) draws the 1D horizontal track; set_aspect("equal") keeps 1 m in x equal to 1 m in y.',
    trap: 'Without `ax.set_aspect("equal")`, unequal axis scales stretch the circular balls into tall or flat ovals!',
  },
  {
    step: '06',
    title: 'Circle Patches & Blitted Animation',
    code: `ball1 = plt.Circle((X1[0], 0), radius1, color="red")
ball2 = plt.Circle((X2[0], 0), radius2, color="blue")
ax.add_patch(ball1); ax.add_patch(ball2)

def animate(frame):
    ball1.center = (X1[frame], 0)
    ball2.center = (X2[frame], 0)
    return ball1, ball2

animation = FuncAnimation(fig, animate, frames=range(len(time)), interval=10, blit=True)
plt.show()`,
    summary: 'Creates graphical Circle patches, adds them with add_patch(), updates `.center`, and runs with interval=10 ms and blit=True.',
    trap: 'When `blit=True`, `animate(frame)` MUST return a tuple of modified artists (`return ball1, ball2`) so Matplotlib knows which patches to redraw!',
  },
];

function simulateCollision({ m1, m2, u1Init, u2Init, dt }) {
  const numSteps = Math.max(2, Math.floor(TOTAL_TIME / dt));
  let x1 = X1_INIT;
  let x2 = X2_INIT;
  let v1 = u1Init;
  let v2 = u2Init;

  let collided = false;
  let collisionFrame = -1;
  let minDistance = x2 - x1;
  let postV1 = v1;
  let postV2 = v2;

  const frames = [];
  for (let i = 0; i < numSteps; i += 1) {
    const t = i * dt;
    frames.push({ t, x1, x2, v1, v2 });
    x1 = x1 + v1 * dt;
    x2 = x2 + v2 * dt;
    const distance = x2 - x1;
    if (distance < minDistance) minDistance = distance;

    if (distance <= RADIUS_1 + RADIUS_2 && v1 > v2) {
      const oldU1 = v1;
      const oldU2 = v2;
      v1 = ((m1 - m2) / (m1 + m2)) * oldU1 + ((2 * m2) / (m1 + m2)) * oldU2;
      v2 = ((2 * m1) / (m1 + m2)) * oldU1 + ((m2 - m1) / (m1 + m2)) * oldU2;
      collided = true;
      collisionFrame = i;
      postV1 = v1;
      postV2 = v2;
    }
  }

  const pBefore = m1 * u1Init + m2 * u2Init;
  const kBefore = 0.5 * m1 * u1Init ** 2 + 0.5 * m2 * u2Init ** 2;
  const pAfter = m1 * postV1 + m2 * postV2;
  const kAfter = 0.5 * m1 * postV1 ** 2 + 0.5 * m2 * postV2 ** 2;

  return {
    frames,
    collided,
    collisionFrame,
    minDistance,
    postV1,
    postV2,
    pBefore,
    pAfter,
    kBefore,
    kAfter,
  };
}

export default function CollisionPage() {
  const [m1, setM1] = useState(1000);
  const [m2, setM2] = useState(2);
  const [u1Init, setU1Init] = useState(3);
  const [u2Init, setU2Init] = useState(1);
  const [dt, setDt] = useState(0.01);
  const [frameIdx, setFrameIdx] = useState(120);
  const [isPlaying, setIsPlaying] = useState(true);
  const [activeCodeStep, setActiveCodeStep] = useState(2); // step 03 contact guard

  const sim = useMemo(
    () => simulateCollision({ m1, m2, u1Init, u2Init, dt }),
    [m1, m2, u1Init, u2Init, dt]
  );

  useEffect(() => {
    setFrameIdx((f) => Math.min(f, sim.frames.length - 1));
  }, [sim.frames.length]);

  useEffect(() => {
    if (!isPlaying) return undefined;
    const ms = Math.max(10, Math.round(dt * 1000));
    const id = setInterval(() => {
      setFrameIdx((f) => (f + 1) % sim.frames.length);
    }, ms);
    return () => clearInterval(id);
  }, [isPlaying, dt, sim.frames.length]);

  const current = sim.frames[frameIdx] || sim.frames[0];

  // Map x in [0..18] -> SVG [30..690]
  const mapX = (x) => 30 + (x / 18) * 660;
  const rPx = (RADIUS_1 / 18) * 660;
  const trackY = 92;

  const activeBlock = COLLISION_CODE_BLOCKS[activeCodeStep];

  const applyPreset = (preset) => {
    if (preset === 'default') {
      setM1(1000);
      setM2(2);
      setU1Init(3);
      setU2Init(1);
    } else if (preset === 'equal') {
      setM1(5);
      setM2(5);
      setU1Init(3);
      setU2Init(1);
    } else if (preset === 'light-heavy') {
      setM1(2);
      setM2(1000);
      setU1Init(3);
      setU2Init(0);
    }
    setFrameIdx(0);
    setIsPlaying(true);
  };

  return (
    <div className="space-y-8">
      <ModuleHeader
        labLabel="Lab 2"
        step="04"
        title="1D Elastic Collision Simulator & FuncAnimation X-Ray"
        subtitle="Test equal masses, heavy-hits-light, and light-hits-heavy regimes while verifying momentum & kinetic energy conservation—then decode the Circle patch animation script."
        minutes={5}
      />

      {/* TOP HALF: LIVE COLLISION SIMULATOR */}
      <section className="bg-[#FDFBF6] border border-[#DDD5C5] rounded-lg p-5 sm:p-6 shadow-[0_1px_2px_rgba(25,23,20,0.04)]">
        {/* Preset Buttons (Slides 16, 25, 26) */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5 pb-4 border-b border-[#E5DEC9]">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => applyPreset('default')}
              className="px-3 py-1.5 rounded-md bg-[#F6F2E9] border border-[#DDD5C5] hover:border-[#191714] font-mono text-xs text-[#191714]"
            >
              Heavy → Light (Default: m₁=1000, m₂=2)
            </button>
            <button
              type="button"
              onClick={() => applyPreset('equal')}
              className="px-3 py-1.5 rounded-md bg-[#F6F2E9] border border-[#DDD5C5] hover:border-[#0F766E] font-mono text-xs text-[#0F766E]"
            >
              Equal Masses (Exchange v)
            </button>
            <button
              type="button"
              onClick={() => applyPreset('light-heavy')}
              className="px-3 py-1.5 rounded-md bg-[#F6F2E9] border border-[#DDD5C5] hover:border-[#C82337] font-mono text-xs text-[#C82337]"
            >
              Light → Heavy Stationary (Reverses)
            </button>
          </div>

          <div className="flex items-center gap-1.5 font-mono text-xs">
            <span className="text-[#5E574D]">dt:</span>
            {[0.005, 0.01, 0.05].map((stepVal) => (
              <button
                key={stepVal}
                type="button"
                onClick={() => setDt(stepVal)}
                className={`px-2 py-1 rounded border ${
                  dt === stepVal
                    ? 'bg-[#191714] border-[#191714] text-[#FDFBF6]'
                    : 'bg-[#F6F2E9] border-[#DDD5C5] text-[#5E574D]'
                }`}
              >
                {stepVal}s
              </button>
            ))}
          </div>
        </div>

        {/* Sliders */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
          <div>
            <div className="flex justify-between text-xs font-mono mb-1">
              <span className="text-[#C82337] font-semibold">m₁ (Red)</span>
              <span className="tabular-nums">{m1} kg</span>
            </div>
            <input
              type="range"
              min="1"
              max="1000"
              step="1"
              value={m1}
              onChange={(e) => setM1(Number(e.target.value))}
              className="w-full"
            />
          </div>
          <div>
            <div className="flex justify-between text-xs font-mono mb-1">
              <span className="text-[#1D4ED8] font-semibold">m₂ (Blue)</span>
              <span className="tabular-nums">{m2} kg</span>
            </div>
            <input
              type="range"
              min="1"
              max="1000"
              step="1"
              value={m2}
              onChange={(e) => setM2(Number(e.target.value))}
              className="w-full emerald-slider"
            />
          </div>
          <div>
            <div className="flex justify-between text-xs font-mono mb-1">
              <span className="text-[#5E574D]">u₁ initial</span>
              <span className="tabular-nums">{u1Init.toFixed(1)} m/s</span>
            </div>
            <input
              type="range"
              min="0"
              max="6"
              step="0.5"
              value={u1Init}
              onChange={(e) => setU1Init(Number(e.target.value))}
              className="w-full"
            />
          </div>
          <div>
            <div className="flex justify-between text-xs font-mono mb-1">
              <span className="text-[#5E574D]">u₂ initial</span>
              <span className="tabular-nums">{u2Init.toFixed(1)} m/s</span>
            </div>
            <input
              type="range"
              min="-2"
              max="4"
              step="0.5"
              value={u2Init}
              onChange={(e) => setU2Init(Number(e.target.value))}
              className="w-full emerald-slider"
            />
          </div>
        </div>

        {/* 1D Track SVG */}
        <div className="bg-[#F6F2E9] border border-[#DDD5C5] rounded-lg p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono mb-2">
            <span className="text-[#5E574D]">1D Elastic Collision Track (xlim: 0 to 18 m, equal aspect)</span>
            <span className="tabular-nums text-[#191714]">
              t = <strong>{current.t.toFixed(2)}s</strong> &nbsp;|&nbsp;{' '}
              <span className="text-[#C82337]">v₁ = {current.v1.toFixed(2)} m/s</span> &nbsp;|&nbsp;{' '}
              <span className="text-[#1D4ED8]">v₂ = {current.v2.toFixed(2)} m/s</span>
            </span>
          </div>

          <svg viewBox="0 0 720 175" className="w-full h-auto bg-[#FDFBF6] rounded border border-[#E5DEC9]">
            {[0, 3, 6, 9, 12, 15, 18].map((pos) => (
              <g key={pos}>
                <line x1={mapX(pos)} y1="20" x2={mapX(pos)} y2="145" stroke="#EFE9DC" />
                <text
                  x={mapX(pos)}
                  y="162"
                  textAnchor="middle"
                  fill="#7A7164"
                  fontSize="10"
                  fontFamily="JetBrains Mono"
                >
                  {pos}m
                </text>
              </g>
            ))}

            {/* Horizontal Track axhline(0) */}
            <line x1="30" y1={trackY} x2="690" y2={trackY} stroke="#191714" strokeWidth="1.5" />

            {/* Ball 1 (Red) */}
            <circle cx={mapX(current.x1)} cy={trackY} r={rPx} fill="#C82337" />
            <text
              x={mapX(current.x1)}
              y={trackY - rPx - 8}
              textAnchor="middle"
              fill="#C82337"
              fontSize="10"
              fontFamily="JetBrains Mono"
              fontWeight="600"
            >
              m₁ ({current.v1.toFixed(2)})
            </text>

            {/* Ball 2 (Blue) */}
            <circle cx={mapX(current.x2)} cy={trackY} r={rPx} fill="#1D4ED8" />
            <text
              x={mapX(current.x2)}
              y={trackY - rPx - 8}
              textAnchor="middle"
              fill="#1D4ED8"
              fontSize="10"
              fontFamily="JetBrains Mono"
              fontWeight="600"
            >
              m₂ ({current.v2.toFixed(2)})
            </text>
          </svg>
        </div>

        {/* Playback Controls */}
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#191714] hover:bg-[#C82337] text-xs font-semibold text-[#FDFBF6] transition-colors"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setFrameIdx(0);
                setIsPlaying(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#F6F2E9] border border-[#DDD5C5] text-xs font-mono text-[#5E574D] hover:text-[#191714]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restart
            </button>
          </div>

          <div className="flex-1 min-w-[200px]">
            <div className="flex justify-between text-xs font-mono mb-1">
              <span className="text-[#5E574D]">Scrub Frame</span>
              <span className="tabular-nums text-[#191714]">
                frame = {frameIdx} / {sim.frames.length - 1}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max={sim.frames.length - 1}
              step="1"
              value={frameIdx}
              onChange={(e) => {
                setIsPlaying(false);
                setFrameIdx(Number(e.target.value));
              }}
              className="w-full"
            />
          </div>
        </div>

        {/* Conservation & Discrete Overlap Ledger (Slide 25) */}
        <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-3 font-mono text-xs">
          <div className="bg-[#F6F2E9] border border-[#DDD5C5] rounded-md p-3">
            <div className="text-[10px] text-[#7A7164] uppercase">Total Momentum (Σmv)</div>
            <div className="text-[#191714] mt-1">
              Before: <strong>{sim.pBefore.toFixed(2)}</strong> kg·m/s
            </div>
            <div className="text-[#0F766E]">
              After: <strong>{sim.pAfter.toFixed(2)}</strong> kg·m/s
            </div>
          </div>
          <div className="bg-[#F6F2E9] border border-[#DDD5C5] rounded-md p-3">
            <div className="text-[10px] text-[#7A7164] uppercase">Kinetic Energy (Σ½mv²)</div>
            <div className="text-[#191714] mt-1">
              Before: <strong>{sim.kBefore.toFixed(2)}</strong> J
            </div>
            <div className="text-[#0F766E]">
              After: <strong>{sim.kAfter.toFixed(2)}</strong> J
            </div>
          </div>
          <div className="bg-[#F6F2E9] border border-[#DDD5C5] rounded-md p-3">
            <div className="text-[10px] text-[#7A7164] uppercase">Discrete Contact Timing</div>
            <div className="text-[#191714] mt-1">
              Sum of radii: <strong>0.600 m</strong>
            </div>
            <div className={sim.minDistance < 0.59 ? 'text-[#C82337]' : 'text-[#0F766E]'}>
              Min gap: <strong>{sim.minDistance.toFixed(3)} m</strong>{' '}
              {sim.collided ? `(frame ${sim.collisionFrame})` : '(no contact)'}
            </div>
          </div>
        </div>
      </section>

      {/* BOTTOM HALF: CLICKABLE COLLISION SCRIPT DECODER */}
      <section className="bg-[#FDFBF6] border border-[#DDD5C5] rounded-lg p-5 sm:p-6 shadow-[0_1px_2px_rgba(25,23,20,0.04)]">
        <h2 className="text-lg font-semibold text-[#191714] mb-1">
          1D Elastic Collision Script Decoder
        </h2>
        <p className="text-xs text-[#5E574D] mb-4">
          Click any step on the left to examine contact detection, conservation math, and Circle patch animation.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 space-y-2">
            {COLLISION_CODE_BLOCKS.map((blk, idx) => {
              const selected = idx === activeCodeStep;
              return (
                <button
                  key={blk.step}
                  type="button"
                  onClick={() => setActiveCodeStep(idx)}
                  className={`w-full text-left rounded-md border p-3 transition-colors ${
                    selected
                      ? 'bg-[#181614] border-[#C82337] text-[#F5F2EB]'
                      : 'bg-[#F6F2E9] border-[#DDD5C5] text-[#191714] hover:border-[#B8AC96]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-mono text-xs">
                      <span className="text-[#C82337] font-semibold mr-2">STEP {blk.step}</span>
                      {blk.title}
                    </span>
                    {blk.trap && (
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#C82337] text-white">
                        TRAP
                      </span>
                    )}
                  </div>
                  <pre className="font-mono text-xs overflow-x-auto leading-relaxed">
                    <code>{blk.code}</code>
                  </pre>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-5 bg-[#F6F2E9] border border-[#DDD5C5] rounded-lg p-5 lg:sticky lg:top-24 space-y-4">
            <div className="text-xs font-mono font-semibold text-[#0F766E]">
              STEP {activeBlock.step} · {activeBlock.title}
            </div>
            <p className="text-sm text-[#191714] leading-relaxed">{activeBlock.summary}</p>
            {activeBlock.trap ? (
              <div className="bg-[#FEF2F2] border border-[#C82337]/45 rounded-md p-3.5 text-xs text-[#191714] leading-relaxed">
                <div className="flex items-center gap-1.5 font-mono font-semibold text-[#C82337] mb-1">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>EXAM TRAP</span>
                </div>
                {activeBlock.trap}
              </div>
            ) : (
              <div className="bg-[#ECFDF5] border border-[#0F766E]/35 rounded-md p-3.5 text-xs text-[#191714] flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
                <span>Note: this Lab 2 animation imports `FuncAnimation` directly from `matplotlib.animation`.</span>
              </div>
            )}
          </div>
        </div>
      </section>

      <ModuleFooter currentPath="/lab2/collision" />
    </div>
  );
}
