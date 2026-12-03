import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import ModuleHeader from '../../components/ModuleHeader';
import ModuleFooter from '../../components/ModuleFooter';

const A_CONST = 2.0;
const T_LIMIT = 5.0;

const EULER_CODE_BLOCKS = [
  {
    id: 'init',
    label: '01 · Initialize Parameters & Empty Lists',
    code: `import numpy as np
import matplotlib.pyplot as plt

a = 2.0
t = 0.0
x = 0.0
v = 0.0
dt = 0.1
T, X, V = [], [], []`,
    note: 'Python lists T, X, V start empty and store the state at every time step inside the while loop.',
    trap: null,
  },
  {
    id: 'loop',
    label: '02 · Forward Euler While Loop',
    code: `while t <= 5:
    T.append(t)
    X.append(x)
    V.append(v)
    print(f"t = {t:.2f}, x = {x:.2f}, v = {v:.2f}")
    x = x + v * dt
    v = v + a * dt
    t = t + dt`,
    note: 'append() records the current state BEFORE updating. :.2f formats numbers to 2 decimal places.',
    trap: 'EXAM TRAP: Floating-point accumulation (e.g. adding 0.1 fifty times) can make t = 5.000000000000001, causing `while t <= 5:` to stop at 4.9 instead of 5.0! Always compare error at matching times.',
  },
  {
    id: 'exact',
    label: '03 · Exact Solution via NumPy Array',
    code: `T_exact = np.array(T)
X_exact = 0.5 * a * T_exact**2
V_exact = a * T_exact
error = np.abs(X_exact - np.array(X))`,
    note: 'Converts list T to a NumPy array so analytical expressions and np.abs() evaluate at the exact same times.',
    trap: 'You cannot subtract a Python list from a NumPy array without converting X via np.array(X) or keeping matching types.',
  },
  {
    id: 'plots',
    label: '04 · Separate Figures: Position & Velocity',
    code: `plt.figure()
plt.plot(T, X, 'o-', label="Euler method")
plt.plot(T_exact, X_exact, '--', label="Exact solution")
plt.xlabel("Time (s)"); plt.ylabel("Position (m)")
plt.title("Position vs Time"); plt.legend(); plt.grid()

plt.figure()
plt.plot(T, V, 'o-', label="Euler method")
plt.plot(T_exact, V_exact, '--', label="Exact solution")
plt.xlabel("Time (s)"); plt.ylabel("Velocity (m/s)")
plt.title("Velocity vs Time"); plt.legend(); plt.grid(); plt.show()`,
    note: "plt.figure() opens two separate windows. `'o-'` draws circle markers + solid lines; `'--'` draws a dashed exact reference curve.",
    trap: 'In the starter lab template, uncomment the Exact solution plt.plot(...) line to overlay both curves.',
  },
];

function runEuler(dt) {
  const steps = Math.round(T_LIMIT / dt);
  const rows = [];
  let x = 0;
  let v = 0;
  for (let i = 0; i <= steps; i += 1) {
    const t = i * dt;
    if (t > T_LIMIT + 1e-9) break;
    const xExact = 0.5 * A_CONST * t * t;
    const vExact = A_CONST * t;
    rows.push({
      t,
      xEuler: x,
      vEuler: v,
      xExact,
      vExact,
      errX: Math.abs(xExact - x),
    });
    x = x + v * dt;
    v = v + A_CONST * dt;
  }
  return rows;
}

export default function EulerCodePage() {
  const [dt, setDt] = useState(0.5);
  const [showExact, setShowExact] = useState(true);
  const [activeCodeId, setActiveCodeId] = useState('loop');

  const data = useMemo(() => runEuler(dt), [dt]);
  const lastPoint = data[data.length - 1];

  const exactCurve = useMemo(() => {
    const pts = [];
    for (let i = 0; i <= 100; i += 1) {
      const t = (i / 100) * T_LIMIT;
      pts.push({ t, x: 0.5 * A_CONST * t * t, v: A_CONST * t });
    }
    return pts;
  }, []);

  // SVG mapping helpers (340 x 210)
  const mapX = (t) => 42 + (t / 5) * 280;
  const mapPosY = (x) => 180 - (x / 26) * 155;
  const mapVelY = (v) => 180 - (v / 11) * 155;

  const eulerPosPoly = data.map((d) => `${mapX(d.t).toFixed(1)},${mapPosY(d.xEuler).toFixed(1)}`).join(' ');
  const exactPosPoly = exactCurve.map((d) => `${mapX(d.t).toFixed(1)},${mapPosY(d.x).toFixed(1)}`).join(' ');
  const eulerVelPoly = data.map((d) => `${mapX(d.t).toFixed(1)},${mapVelY(d.vEuler).toFixed(1)}`).join(' ');
  const exactVelPoly = exactCurve.map((d) => `${mapX(d.t).toFixed(1)},${mapVelY(d.v).toFixed(1)}`).join(' ');

  const activeBlock = EULER_CODE_BLOCKS.find((b) => b.id === activeCodeId) || EULER_CODE_BLOCKS[0];

  return (
    <div className="space-y-8">
      <ModuleHeader
        labLabel="Lab 2"
        step="02"
        title="Euler Loop, Step-Size Convergence & Exact Comparison"
        subtitle="See how shrinking Δt makes Euler converge linearly toward the exact parabola, compare Position vs. Velocity plots, and inspect every line of the Python loop."
        minutes={4}
      />

      {/* Step Size Controls & Convergence Readout */}
      <section className="bg-[#FDFBF6] border border-[#DDD5C5] rounded-lg p-5 sm:p-6 shadow-[0_1px_2px_rgba(25,23,20,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="text-lg font-semibold text-[#191714]">
              Step Size Δt & Convergence Explorer
            </h2>
            <p className="text-xs text-[#5E574D] mt-0.5">
              Compare the syllabus presets (Slides 10 & 26): Δt = 1.0, 0.5, 0.1, and 0.01 s.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[1.0, 0.5, 0.1, 0.01].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setDt(preset)}
                className={`px-3 py-1.5 rounded-md font-mono text-xs border transition-colors ${
                  Math.abs(dt - preset) < 1e-6
                    ? 'bg-[#191714] border-[#191714] text-[#FDFBF6] font-semibold'
                    : 'bg-[#F6F2E9] border-[#DDD5C5] text-[#5E574D] hover:text-[#191714]'
                }`}
              >
                dt = {preset}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center mb-5">
          <div className="md:col-span-5">
            <div className="flex justify-between text-xs font-mono mb-1">
              <span className="text-[#5E574D]">Step size dt</span>
              <span className="text-[#191714] font-semibold">{dt.toFixed(2)} s ({data.length} samples)</span>
            </div>
            <input
              type="range"
              min="0.01"
              max="1.0"
              step="0.01"
              value={dt}
              onChange={(e) => setDt(Number(e.target.value))}
              className="w-full"
            />
          </div>

          <div className="md:col-span-7 grid grid-cols-3 gap-2.5">
            <div className="bg-[#F6F2E9] border border-[#DDD5C5] rounded-md px-3 py-2">
              <div className="text-[10px] font-mono text-[#7A7164] uppercase">x_exact (t=5s)</div>
              <div className="font-mono text-sm font-semibold text-[#0F766E] tabular-nums">
                {lastPoint.xExact.toFixed(2)} m
              </div>
            </div>
            <div className="bg-[#F6F2E9] border border-[#DDD5C5] rounded-md px-3 py-2">
              <div className="text-[10px] font-mono text-[#7A7164] uppercase">x_Euler (t=5s)</div>
              <div className="font-mono text-sm font-semibold text-[#191714] tabular-nums">
                {lastPoint.xEuler.toFixed(2)} m
              </div>
            </div>
            <div className="bg-[#F6F2E9] border border-[#DDD5C5] rounded-md px-3 py-2">
              <div className="text-[10px] font-mono text-[#7A7164] uppercase">Abs Error |Δx|</div>
              <div
                className={`font-mono text-sm font-semibold tabular-nums ${
                  lastPoint.errX <= 0.5 ? 'text-[#0F766E]' : 'text-[#C82337]'
                }`}
              >
                {lastPoint.errX.toFixed(2)} m
              </div>
            </div>
          </div>
        </div>

        {/* Toggle Exact Line */}
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-mono text-[#5E574D]">
            Figure 1 & Figure 2 Side-by-Side (Slides 8 & 9)
          </span>
          <label className="inline-flex items-center gap-2 text-xs font-mono text-[#191714] cursor-pointer">
            <input
              type="checkbox"
              checked={showExact}
              onChange={(e) => setShowExact(e.target.checked)}
              className="accent-[#0F766E]"
            />
            Plot Exact Solution (`--`)
          </label>
        </div>

        {/* Dual Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Position vs Time */}
          <div className="bg-[#F6F2E9] border border-[#DDD5C5] rounded-md p-4">
            <div className="text-xs font-semibold text-[#191714] mb-2 text-center">
              Position vs Time
            </div>
            <svg viewBox="0 0 340 210" className="w-full h-auto bg-[#FDFBF6] rounded border border-[#E5DEC9]">
              {[0, 1, 2, 3, 4, 5].map((t) => (
                <g key={`px-${t}`}>
                  <line x1={mapX(t)} y1="20" x2={mapX(t)} y2="180" stroke="#EFE9DC" />
                  <text x={mapX(t)} y="196" textAnchor="middle" fill="#7A7164" fontSize="9" fontFamily="JetBrains Mono">
                    {t}
                  </text>
                </g>
              ))}
              {[0, 5, 10, 15, 20, 25].map((x) => (
                <g key={`py-${x}`}>
                  <line x1="42" y1={mapPosY(x)} x2="322" y2={mapPosY(x)} stroke="#EFE9DC" />
                  <text x="36" y={mapPosY(x) + 3} textAnchor="end" fill="#7A7164" fontSize="9" fontFamily="JetBrains Mono">
                    {x}
                  </text>
                </g>
              ))}
              {showExact && (
                <polyline
                  points={exactPosPoly}
                  fill="none"
                  stroke="#0F766E"
                  strokeWidth="2"
                  strokeDasharray="5 4"
                />
              )}
              <polyline points={eulerPosPoly} fill="none" stroke="#C82337" strokeWidth="2" />
              {data.length <= 60 &&
                data.map((d, idx) => (
                  <circle
                    key={idx}
                    cx={mapX(d.t)}
                    cy={mapPosY(d.xEuler)}
                    r={data.length > 25 ? 2 : 3.2}
                    fill="#C82337"
                  />
                ))}
              <text x="182" y="207" textAnchor="middle" fill="#5E574D" fontSize="9" fontFamily="Inter">
                Time (s)
              </text>
            </svg>
          </div>

          {/* Velocity vs Time */}
          <div className="bg-[#F6F2E9] border border-[#DDD5C5] rounded-md p-4">
            <div className="text-xs font-semibold text-[#191714] mb-2 text-center">
              Velocity vs Time
            </div>
            <svg viewBox="0 0 340 210" className="w-full h-auto bg-[#FDFBF6] rounded border border-[#E5DEC9]">
              {[0, 1, 2, 3, 4, 5].map((t) => (
                <g key={`vx-${t}`}>
                  <line x1={mapX(t)} y1="20" x2={mapX(t)} y2="180" stroke="#EFE9DC" />
                  <text x={mapX(t)} y="196" textAnchor="middle" fill="#7A7164" fontSize="9" fontFamily="JetBrains Mono">
                    {t}
                  </text>
                </g>
              ))}
              {[0, 2, 4, 6, 8, 10].map((v) => (
                <g key={`vy-${v}`}>
                  <line x1="42" y1={mapVelY(v)} x2="322" y2={mapVelY(v)} stroke="#EFE9DC" />
                  <text x="36" y={mapVelY(v) + 3} textAnchor="end" fill="#7A7164" fontSize="9" fontFamily="JetBrains Mono">
                    {v}
                  </text>
                </g>
              ))}
              {showExact && (
                <polyline
                  points={exactVelPoly}
                  fill="none"
                  stroke="#0F766E"
                  strokeWidth="2"
                  strokeDasharray="5 4"
                />
              )}
              <polyline points={eulerVelPoly} fill="none" stroke="#C82337" strokeWidth="2" />
              {data.length <= 60 &&
                data.map((d, idx) => (
                  <circle
                    key={idx}
                    cx={mapX(d.t)}
                    cy={mapVelY(d.vEuler)}
                    r={data.length > 25 ? 2 : 3.2}
                    fill="#C82337"
                  />
                ))}
              <text x="182" y="207" textAnchor="middle" fill="#5E574D" fontSize="9" fontFamily="Inter">
                Time (s)
              </text>
            </svg>
          </div>
        </div>

        {/* Convergence Benchmark Strip (Slide 10) */}
        <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono text-xs">
          {[
            { d: 1.0, val: '20.0 m', err: '5.0 m' },
            { d: 0.5, val: '22.5 m', err: '2.5 m' },
            { d: 0.1, val: '24.5 m', err: '0.5 m' },
            { d: 0.01, val: '24.95 m', err: '0.05 m' },
          ].map((row) => (
            <button
              key={row.d}
              type="button"
              onClick={() => setDt(row.d)}
              className={`text-left rounded-md border p-3 transition-colors ${
                Math.abs(dt - row.d) < 1e-6
                  ? 'bg-[#ECFDF5] border-[#0F766E]'
                  : 'bg-[#F6F2E9] border-[#DDD5C5] hover:border-[#B8AC96]'
              }`}
            >
              <div className="text-[#7A7164]">Δt = {row.d} s</div>
              <div className="text-[#191714] font-semibold">x_Euler = {row.val}</div>
              <div className="text-[#C82337]">error = {row.err}</div>
            </button>
          ))}
        </div>
      </section>

      {/* Clickable Euler Code Decoder */}
      <section className="bg-[#FDFBF6] border border-[#DDD5C5] rounded-lg p-5 sm:p-6 shadow-[0_1px_2px_rgba(25,23,20,0.04)]">
        <h2 className="text-lg font-semibold text-[#191714] mb-1">
          Euler Simulation Script Decoder
        </h2>
        <p className="text-xs text-[#5E574D] mb-4">
          Click each code section to see how initialization, the while loop, and Matplotlib figure comparison work.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 space-y-2.5">
            {EULER_CODE_BLOCKS.map((blk) => {
              const selected = blk.id === activeCodeId;
              return (
                <button
                  key={blk.id}
                  type="button"
                  onClick={() => setActiveCodeId(blk.id)}
                  className={`w-full text-left rounded-md border p-3.5 transition-colors ${
                    selected
                      ? 'bg-[#181614] border-[#C82337] text-[#F5F2EB]'
                      : 'bg-[#F6F2E9] border-[#DDD5C5] text-[#191714] hover:border-[#B8AC96]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-mono text-xs font-semibold text-[#C82337]">
                      {blk.label}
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
              {activeBlock.label}
            </div>
            <p className="text-sm text-[#191714] leading-relaxed">{activeBlock.note}</p>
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
                <span>Clean setup block—watch variable types when converting lists to NumPy arrays.</span>
              </div>
            )}
          </div>
        </div>
      </section>

      <ModuleFooter currentPath="/lab2/euler-code" />
    </div>
  );
}
