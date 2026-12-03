import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import ModuleHeader from '../../components/ModuleHeader';
import ModuleFooter from '../../components/ModuleFooter';

const T_MAX = 5.0;

export default function JerkPage() {
  const [coeff, setCoeff] = useState(1); // 1 -> x = t^3, 2 -> x = 2t^3 (Practice task)
  const [tProbe, setTProbe] = useState(3.0);

  const plots = useMemo(() => {
    const samples = Array.from({ length: 101 }, (_, i) => {
      const t = (i / 100) * T_MAX;
      return {
        t,
        x: coeff * t ** 3,
        v: 3 * coeff * t ** 2,
        a: 6 * coeff * t,
        j: 6 * coeff,
      };
    });

    const maxX = Math.max(1, coeff * T_MAX ** 3);
    const maxV = Math.max(1, 3 * coeff * T_MAX ** 2);
    const maxA = Math.max(1, 6 * coeff * T_MAX);
    const maxJ = Math.max(1, 6 * coeff * 1.4);

    const makePoly = (key, maxY) =>
      samples
        .map((s) => {
          const px = 38 + (s.t / T_MAX) * 232;
          const py = 132 - (s[key] / maxY) * 106;
          return `${px.toFixed(1)},${py.toFixed(1)}`;
        })
        .join(' ');

    return {
      samples,
      maxX,
      maxV,
      maxA,
      maxJ,
      polyX: makePoly('x', maxX),
      polyV: makePoly('v', maxV),
      polyA: makePoly('a', maxA),
      polyJ: makePoly('j', maxJ),
    };
  }, [coeff]);

  const probe = {
    x: coeff * tProbe ** 3,
    v: 3 * coeff * tProbe ** 2,
    a: 6 * coeff * tProbe,
    j: 6 * coeff,
  };

  const subplotConfigs = [
    {
      idx: 'ax[0, 0]',
      title: 'Position (m)',
      shape: 'Cubic (t³)',
      poly: plots.polyX,
      maxY: plots.maxX,
      val: probe.x,
      color: '#191714',
    },
    {
      idx: 'ax[0, 1]',
      title: 'Velocity (m/s)',
      shape: 'Quadratic (t²)',
      poly: plots.polyV,
      maxY: plots.maxV,
      val: probe.v,
      color: '#0F766E',
    },
    {
      idx: 'ax[1, 0]',
      title: 'Acceleration (m/s²)',
      shape: 'Linear (t)',
      poly: plots.polyA,
      maxY: plots.maxA,
      val: probe.a,
      color: '#B45309',
    },
    {
      idx: 'ax[1, 1]',
      title: 'Jerk (m/s³)',
      shape: 'Constant',
      poly: plots.polyJ,
      maxY: plots.maxJ,
      val: probe.j,
      color: '#C82337',
    },
  ];

  return (
    <div className="space-y-8">
      <ModuleHeader
        labLabel="Lab 2"
        step="03"
        title="Introduction to Jerk & 2×2 Subplot Grids"
        subtitle="Jerk j = da/dt (m/s³) measures how abruptly acceleration changes—critical in elevators, vehicles, and robotics. Test both x = t³ and the practice task x = 2t³."
        minutes={3}
      />

      {/* Derivative Chain Banner */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { sym: 'x(t)', eq: `${coeff === 1 ? '' : coeff}t³`, unit: 'm', name: 'Displacement (Cubic)' },
          { sym: 'v = dx/dt', eq: `${3 * coeff}t²`, unit: 'm/s', name: 'Velocity (Quadratic)' },
          { sym: 'a = dv/dt', eq: `${6 * coeff}t`, unit: 'm/s²', name: 'Acceleration (Linear)' },
          { sym: 'j = da/dt', eq: `${6 * coeff}`, unit: 'm/s³', name: 'Jerk (Constant)' },
        ].map((card) => (
          <div
            key={card.sym}
            className="bg-[#FDFBF6] border border-[#DDD5C5] rounded-lg p-4 shadow-[0_1px_2px_rgba(25,23,20,0.04)]"
          >
            <div className="text-[11px] font-mono text-[#7A7164]">{card.name}</div>
            <div className="font-mono text-base font-bold text-[#191714] mt-1">
              {card.sym} = <span className="text-[#C82337]">{card.eq}</span>{' '}
              <span className="text-xs font-normal text-[#5E574D]">{card.unit}</span>
            </div>
          </div>
        ))}
      </section>

      {/* Interactive Model Selector + 2x2 Subplot Grid */}
      <section className="bg-[#FDFBF6] border border-[#DDD5C5] rounded-lg p-5 sm:p-6 shadow-[0_1px_2px_rgba(25,23,20,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5 pb-4 border-b border-[#E5DEC9]">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCoeff(1)}
              className={`px-3 py-1.5 rounded-md font-mono text-xs border transition-colors ${
                coeff === 1
                  ? 'bg-[#191714] border-[#191714] text-[#FDFBF6] font-semibold'
                  : 'bg-[#F6F2E9] border-[#DDD5C5] text-[#5E574D] hover:text-[#191714]'
              }`}
            >
              Syllabus Model: x = t³
            </button>
            <button
              type="button"
              onClick={() => setCoeff(2)}
              className={`px-3 py-1.5 rounded-md font-mono text-xs border transition-colors ${
                coeff === 2
                  ? 'bg-[#C82337] border-[#C82337] text-white font-semibold'
                  : 'bg-[#F6F2E9] border-[#DDD5C5] text-[#5E574D] hover:text-[#191714]'
              }`}
            >
              Practice Task (Slide 26): x = 2t³
            </button>
          </div>

          <div className="w-full sm:w-64">
            <div className="flex justify-between text-xs font-mono mb-1">
              <span className="text-[#5E574D]">Inspect time t</span>
              <span className="text-[#191714] font-semibold tabular-nums">t = {tProbe.toFixed(2)} s</span>
            </div>
            <input
              type="range"
              min="0"
              max="5"
              step="0.05"
              value={tProbe}
              onChange={(e) => setTProbe(Number(e.target.value))}
              className="w-full"
            />
          </div>
        </div>

        {/* 2x2 Grid mirroring plt.subplots(2, 2) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {subplotConfigs.map((sp) => {
            const probeX = 38 + (tProbe / T_MAX) * 232;
            const probeY = 132 - (sp.val / sp.maxY) * 106;
            return (
              <div
                key={sp.idx}
                className="bg-[#F6F2E9] border border-[#DDD5C5] rounded-md p-3.5"
              >
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-mono text-[#7A7164]">{sp.idx}</span>
                  <span className="font-semibold text-[#191714]">{sp.title}</span>
                  <span className="font-mono text-xs font-semibold tabular-nums" style={{ color: sp.color }}>
                    {sp.val.toFixed(2)}
                  </span>
                </div>

                <svg viewBox="0 0 286 156" className="w-full h-auto bg-[#FDFBF6] rounded border border-[#E5DEC9]">
                  {[0, 1, 2, 3, 4, 5].map((t) => {
                    const gx = 38 + (t / 5) * 232;
                    return (
                      <g key={t}>
                        <line x1={gx} y1="18" x2={gx} y2="132" stroke="#EFE9DC" />
                        <text x={gx} y="144" textAnchor="middle" fill="#7A7164" fontSize="8" fontFamily="JetBrains Mono">
                          {t}
                        </text>
                      </g>
                    );
                  })}
                  <line x1="38" y1="132" x2="270" y2="132" stroke="#CBBFA9" />
                  <line x1="38" y1="18" x2="38" y2="132" stroke="#CBBFA9" />
                  <text x="33" y="25" textAnchor="end" fill="#7A7164" fontSize="8" fontFamily="JetBrains Mono">
                    {sp.maxY.toFixed(0)}
                  </text>
                  <text x="33" y="135" textAnchor="end" fill="#7A7164" fontSize="8" fontFamily="JetBrains Mono">
                    0
                  </text>

                  <polyline points={sp.poly} fill="none" stroke={sp.color} strokeWidth="2.2" />
                  <line x1={probeX} y1="18" x2={probeX} y2="132" stroke="#C82337" strokeDasharray="3 3" opacity="0.5" />
                  <circle cx={probeX} cy={probeY} r="4" fill={sp.color} stroke="#FDFBF6" strokeWidth="1.5" />
                  <text x="154" y="153" textAnchor="middle" fill="#5E574D" fontSize="8" fontFamily="Inter">
                    Time (s)
                  </text>
                </svg>
              </div>
            );
          })}
        </div>
      </section>

      {/* Code & Exam Traps */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-[#181614] border border-[#2E2A25] rounded-lg p-5">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[#9A8F7E] mb-2">
            Slides 13–14 · Exact NumPy + 2×2 Subplot Code
          </div>
          <pre className="font-mono text-xs text-[#F5F2EB] overflow-x-auto leading-relaxed">
            <code>{`import numpy as np
import matplotlib.pyplot as plt

t = np.linspace(0, 5, 101)
x = ${coeff === 1 ? 't**3' : `${coeff}*t**3`}
v = ${3 * coeff}*t**2
a = ${6 * coeff}*t
j = np.full_like(t, ${6 * coeff}.0)

fig, ax = plt.subplots(2, 2)
ax[0, 0].plot(t, x); ax[0, 0].set_title("Position (m)")
ax[0, 1].plot(t, v); ax[0, 1].set_title("Velocity (m/s)")
ax[1, 0].plot(t, a); ax[1, 0].set_title("Acceleration (m/s²)")
ax[1, 1].plot(t, j); ax[1, 1].set_title("Jerk (m/s³)")

for axis in ax.flat:
    axis.set_xlabel("Time (s)")
    axis.grid()

plt.tight_layout()
plt.show()`}</code>
          </pre>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="bg-[#FEF2F2] border border-[#C82337]/45 rounded-lg p-4 text-xs text-[#191714] leading-relaxed">
            <div className="flex items-center gap-1.5 font-mono font-semibold text-[#C82337] mb-1.5">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>Why `np.full_like(t, 6.0)` instead of `j = 6.0`?</span>
            </div>
            Because <code className="font-mono">ax[1, 1].plot(t, j)</code> requires{' '}
            <code className="font-mono">t</code> (length 101) and <code className="font-mono">j</code> to have the exact same array shape. <code className="font-mono">np.full_like(t, 6.0)</code> builds an array of 101 copies of <code className="font-mono">6.0</code>.
          </div>

          <div className="bg-[#ECFDF5] border border-[#0F766E]/40 rounded-lg p-4 text-xs text-[#191714] leading-relaxed space-y-2">
            <div className="flex items-center gap-1.5 font-mono font-semibold text-[#0F766E]">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>2×2 Indexing & `ax.flat`</span>
            </div>
            <p>
              <code className="font-mono">plt.subplots(2, 2)</code> returns a 2D array{' '}
              <code className="font-mono">ax[row, col]</code>. Looping{' '}
              <code className="font-mono">for axis in ax.flat:</code> iterates over all 4 subplots in one clean loop, and{' '}
              <code className="font-mono">plt.tight_layout()</code> prevents axis titles from overlapping!
            </p>
          </div>
        </div>
      </section>

      <ModuleFooter currentPath="/lab2/jerk" />
    </div>
  );
}
