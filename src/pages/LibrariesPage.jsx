import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import ModuleHeader from '../components/ModuleHeader';
import ModuleFooter from '../components/ModuleFooter';

const BASE_ARRAY = [1, 2, 3, 4, 5];

const NUMPY_OPS = [
  {
    id: 'raw',
    label: 'x',
    code: 'x = np.array([1, 2, 3, 4, 5])',
    note: 'Creates a NumPy array—looks like a Python list, but supports instant math on every element.',
    fn: (v) => v,
  },
  {
    id: 'mul2',
    label: 'x * 2',
    code: 'y = x * 2',
    note: 'Multiplies every element by 2 simultaneously. Zero for-loops needed!',
    fn: (v) => v * 2,
  },
  {
    id: 'sq',
    label: 'x ** 2',
    code: 'y = x ** 2',
    note: 'Python uses ** for exponents (NOT ^). Computes squares element-by-element.',
    fn: (v) => v ** 2,
  },
  {
    id: 'poly',
    label: 'x**2 + 2*x + 1',
    code: 'y = x**2 + 2*x + 1',
    note: 'Full polynomial expressions run vectorized across the whole array in one line.',
    fn: (v) => v ** 2 + 2 * v + 1,
  },
];

export default function LibrariesPage() {
  const [selectedOpId, setSelectedOpId] = useState('raw');
  const [pulseKey, setPulseKey] = useState(0);

  const activeOp = NUMPY_OPS.find((o) => o.id === selectedOpId) || NUMPY_OPS[0];
  const outputArray = BASE_ARRAY.map(activeOp.fn);

  const handleSelectOp = (id) => {
    setSelectedOpId(id);
    setPulseKey((k) => k + 1);
  };

  // np.linspace state (defaults to exact syllabus example: 0, 4, 41)
  const [startVal, setStartVal] = useState(0);
  const [stopVal, setStopVal] = useState(4);
  const [numVal, setNumVal] = useState(41);

  const linspaceStats = useMemo(() => {
    const safeStop = stopVal <= startVal ? startVal + 1 : stopVal;
    const step = (safeStop - startVal) / (numVal - 1);
    const arr = Array.from({ length: numVal }, (_, i) => startVal + i * step);
    return { safeStop, step, arr };
  }, [startVal, stopVal, numVal]);

  // np.radians / trig state
  const [thetaDeg, setThetaDeg] = useState(60);
  const thetaRad = (thetaDeg * Math.PI) / 180;
  const correctCos = Math.cos(thetaRad);
  const correctSin = Math.sin(thetaRad);
  const wrongCos = Math.cos(thetaDeg);
  const wrongSin = Math.sin(thetaDeg);

  // Matplotlib Layer Builder state
  const [layers, setLayers] = useState({
    plot: true,
    xlabel: false,
    ylabel: false,
    title: false,
    grid: false,
    legend: false,
    facecolor: false,
  });

  const toggleLayer = (key) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const enableAllLayers = () => {
    setLayers({
      plot: true,
      xlabel: true,
      ylabel: true,
      title: true,
      grid: true,
      legend: true,
      facecolor: true,
    });
  };

  const previewPoints = useMemo(() => {
    const pts = [];
    for (let i = 0; i <= 40; i += 1) {
      const t = i * 0.1;
      const y = 20 * t - 4.9 * t * t;
      pts.push({ t, y });
    }
    return pts;
  }, []);

  const mapX = (t) => 56 + (t / 4) * 330;
  const mapY = (y) => 196 - (y / 22) * 160;
  const polylinePoints = previewPoints
    .map((p) => `${mapX(p.t).toFixed(1)},${mapY(p.y).toFixed(1)}`)
    .join(' ');

  return (
    <div className="space-y-10">
      <ModuleHeader
        step="02"
        title="Minimalist NumPy & Matplotlib Lab"
        subtitle="Only the exact functions tested in your syllabus—no extra clutter. Experiment with vectorized arrays, np.linspace(), radians, and layer-by-layer plotting."
        minutes={4}
      />

      {/* PART A: NUMPY PLAYGROUND */}
      <section className="space-y-6">
        <div className="flex items-baseline justify-between">
          <h2 className="text-lg font-semibold tracking-tight text-[#191714]">
            NumPy (<code className="text-sm font-mono text-[#C82337]">import numpy as np</code>)
          </h2>
          <span className="font-mono text-xs text-[#7A7164]">3 Syllabus Essentials</span>
        </div>

        {/* 1. Vectorized Element-Wise Math */}
        <div className="bg-[#FDFBF6] border border-[#DDD5C5] rounded-lg p-5 sm:p-6 shadow-[0_1px_2px_rgba(25,23,20,0.04)]">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-base font-semibold text-[#191714]">
                1. <code className="font-mono text-sm">np.array()</code> & Simultaneous Element-Wise Math
              </h3>
              <p className="text-xs text-[#5E574D] mt-0.5">
                Click an expression pill to watch NumPy transform all 5 elements at the exact same instant.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {NUMPY_OPS.map((op) => {
                const active = op.id === selectedOpId;
                return (
                  <button
                    key={op.id}
                    type="button"
                    onClick={() => handleSelectOp(op.id)}
                    className={`px-3 py-1.5 rounded-md font-mono text-xs border transition-colors ${
                      active
                        ? 'bg-[#191714] border-[#191714] text-[#FDFBF6] font-semibold'
                        : 'bg-[#F6F2E9] border-[#DDD5C5] text-[#5E574D] hover:border-[#191714] hover:text-[#191714]'
                    }`}
                  >
                    {op.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Code Cell */}
            <div className="lg:col-span-5 bg-[#181614] border border-[#2E2A25] rounded-md p-4 flex flex-col justify-between">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-[#9A8F7E] mb-2">
                  Python Cell
                </div>
                <pre className="font-mono text-xs sm:text-[13px] text-[#34D399] overflow-x-auto leading-relaxed">
                  <code>
                    {`import numpy as np\nx = np.array([1, 2, 3, 4, 5])\n${
                      selectedOpId === 'raw' ? '# click an operation pill →' : activeOp.code
                    }`}
                  </code>
                </pre>
              </div>
              <p className="mt-4 pt-3 border-t border-[#2E2A25] text-xs text-[#D6D0C4] leading-relaxed">
                {activeOp.note}
              </p>
            </div>

            {/* Parallel Animation Lanes */}
            <div className="lg:col-span-7 bg-[#F6F2E9] border border-[#DDD5C5] rounded-md p-4 flex flex-col justify-center">
              <div className="flex items-center justify-between text-[11px] font-mono text-[#7A7164] mb-3">
                <span>INPUT: x</span>
                <span className="text-[#C82337] font-medium">PARALLEL STEP (NO FOR-LOOP)</span>
                <span className="text-[#0F766E] font-medium">OUTPUT</span>
              </div>

              <div className="grid grid-cols-5 gap-2">
                {BASE_ARRAY.map((val, idx) => (
                  <div key={idx} className="flex flex-col items-center gap-2">
                    <div className="w-full py-1.5 text-center rounded bg-[#FDFBF6] border border-[#DDD5C5] font-mono text-xs text-[#5E574D]">
                      {val}
                    </div>
                    <motion.div
                      key={`${pulseKey}-${idx}`}
                      initial={{ scaleY: 0.3, opacity: 0.3 }}
                      animate={{ scaleY: 1, opacity: 1 }}
                      transition={{ duration: 0.24 }}
                      className="text-[10px] font-mono text-[#C82337] text-center truncate max-w-full"
                    >
                      ↓ {selectedOpId === 'raw' ? 'id' : activeOp.label}
                    </motion.div>
                    <motion.div
                      key={`out-${pulseKey}-${idx}`}
                      initial={{ scale: 0.88 }}
                      animate={{ scale: 1 }}
                      transition={{ duration: 0.24 }}
                      className="w-full py-2 text-center rounded bg-[#ECFDF5] border border-[#0F766E]/45 font-mono text-sm font-semibold text-[#191714]"
                    >
                      {outputArray[idx]}
                    </motion.div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 2. np.linspace + 3. np.radians */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* np.linspace */}
          <div className="bg-[#FDFBF6] border border-[#DDD5C5] rounded-lg p-5 sm:p-6 flex flex-col justify-between shadow-[0_1px_2px_rgba(25,23,20,0.04)]">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <h3 className="text-base font-semibold text-[#191714]">
                  2. <code className="font-mono text-sm">np.linspace(start, stop, num)</code>
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setStartVal(0);
                    setStopVal(4);
                    setNumVal(41);
                  }}
                  className="px-2.5 py-1 rounded bg-[#EFE9DC] border border-[#CBBFA9] text-[11px] font-mono font-medium text-[#191714] hover:border-[#0F766E] transition-colors"
                >
                  Preset: (0, 4, 41)
                </button>
              </div>
              <p className="text-xs text-[#5E574D] mb-4 leading-relaxed">
                Generates <code className="font-mono text-[#191714]">num</code> evenly spaced samples from <code className="font-mono text-[#191714]">start</code> to <code className="font-mono text-[#191714]">stop</code>. Note the denominator is <code className="font-mono font-semibold text-[#C82337]">num - 1</code>.
              </p>

              <div className="space-y-3 mb-5">
                <div>
                  <div className="flex justify-between text-xs font-mono mb-1">
                    <span className="text-[#5E574D]">start</span>
                    <span className="text-[#191714] font-semibold">{startVal}</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="2"
                    step="1"
                    value={startVal}
                    onChange={(e) => setStartVal(Number(e.target.value))}
                    className="w-full"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs font-mono mb-1">
                    <span className="text-[#5E574D]">stop</span>
                    <span className="text-[#191714] font-semibold">{linspaceStats.safeStop}</span>
                  </div>
                  <input
                    type="range"
                    min="2"
                    max="10"
                    step="1"
                    value={stopVal}
                    onChange={(e) => setStopVal(Number(e.target.value))}
                    className="w-full"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs font-mono mb-1">
                    <span className="text-[#5E574D]">num (points)</span>
                    <span className="text-[#0F766E] font-semibold">{numVal}</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="51"
                    step="1"
                    value={numVal}
                    onChange={(e) => setNumVal(Number(e.target.value))}
                    className="w-full emerald-slider"
                  />
                </div>
              </div>
            </div>

            <div className="bg-[#F6F2E9] border border-[#DDD5C5] rounded-md p-3.5 space-y-2">
              <div className="font-mono text-xs font-semibold text-[#191714]">
                t = np.linspace({startVal}, {linspaceStats.safeStop}, {numVal})
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono border-t border-[#E5DEC9] pt-2">
                <span className="text-[#5E574D]">
                  Δt = ({linspaceStats.safeStop} − {startVal}) / ({numVal} − 1)
                </span>
                <span className="px-2 py-0.5 rounded bg-[#0F766E] text-[#FDFBF6] font-semibold">
                  Δt = {linspaceStats.step.toFixed(4).replace(/\.?0+$/, '')} s
                </span>
              </div>
              <div className="text-[11px] font-mono text-[#5E574D] break-all">
                [{linspaceStats.arr.slice(0, 5).map((v) => v.toFixed(2)).join(', ')}, …,{' '}
                {linspaceStats.arr.slice(-2).map((v) => v.toFixed(2)).join(', ')}]
              </div>
            </div>
          </div>

          {/* np.radians + np.cos + np.sin */}
          <div className="bg-[#FDFBF6] border border-[#DDD5C5] rounded-lg p-5 sm:p-6 flex flex-col justify-between shadow-[0_1px_2px_rgba(25,23,20,0.04)]">
            <div>
              <h3 className="text-base font-semibold text-[#191714] mb-1">
                3. <code className="font-mono text-sm">np.radians()</code>, <code className="font-mono text-sm">np.cos()</code>, <code className="font-mono text-sm">np.sin()</code>
              </h3>
              <p className="text-xs text-[#5E574D] mb-4 leading-relaxed">
                NumPy trig functions require <strong className="text-[#191714]">radians</strong>. Forgetting <code className="font-mono text-[#0F766E]">np.radians()</code> is a classic exam bug.
              </p>

              <div className="flex flex-wrap gap-1.5 mb-4">
                {[0, 30, 45, 60, 90].map((deg) => (
                  <button
                    key={deg}
                    type="button"
                    onClick={() => setThetaDeg(deg)}
                    className={`px-2.5 py-1 rounded font-mono text-xs border transition-colors ${
                      thetaDeg === deg
                        ? 'bg-[#191714] border-[#191714] text-[#FDFBF6] font-semibold'
                        : 'bg-[#F6F2E9] border-[#DDD5C5] text-[#5E574D] hover:text-[#191714]'
                    }`}
                  >
                    {deg}°
                  </button>
                ))}
              </div>

              <div className="mb-5">
                <div className="flex justify-between text-xs font-mono mb-1">
                  <span className="text-[#5E574D]">theta_deg</span>
                  <span className="text-[#191714] font-semibold">
                    {thetaDeg}° = {thetaRad.toFixed(4)} rad
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="90"
                  step="1"
                  value={thetaDeg}
                  onChange={(e) => setThetaDeg(Number(e.target.value))}
                  className="w-full"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="bg-[#ECFDF5]/70 border border-[#0F766E]/40 rounded-md p-3">
                <div className="flex items-center gap-1.5 text-[11px] font-mono font-semibold text-[#0F766E] mb-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>RIGHT (Radians)</span>
                </div>
                <div className="font-mono text-xs text-[#191714] space-y-1">
                  <div>theta = np.radians({thetaDeg})</div>
                  <div>
                    np.cos(theta) → <strong>{correctCos.toFixed(4)}</strong>
                  </div>
                  <div>
                    np.sin(theta) → <strong>{correctSin.toFixed(4)}</strong>
                  </div>
                </div>
              </div>

              <div className="bg-[#FEF2F2]/80 border border-[#C82337]/35 rounded-md p-3">
                <div className="flex items-center gap-1.5 text-[11px] font-mono font-semibold text-[#C82337] mb-1.5">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>TRAP (Raw Degrees)</span>
                </div>
                <div className="font-mono text-xs text-[#191714] space-y-1">
                  <div className="text-[#7A7164]"># Forgot np.radians()</div>
                  <div>
                    np.cos({thetaDeg}) → <strong className="text-[#C82337]">{wrongCos.toFixed(4)}</strong>
                  </div>
                  <div>
                    np.sin({thetaDeg}) → <strong className="text-[#C82337]">{wrongSin.toFixed(4)}</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PART B: MATPLOTLIB LAYER BUILDER */}
      <section className="bg-[#FDFBF6] border border-[#DDD5C5] rounded-lg p-5 sm:p-6 shadow-[0_1px_2px_rgba(25,23,20,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-[#191714]">
              Interactive Matplotlib Layer Builder
            </h2>
            <p className="text-xs text-[#5E574D] mt-0.5">
              Toggle each syllabus command to watch how Matplotlib builds the figure layer by layer.
            </p>
          </div>
          <button
            type="button"
            onClick={enableAllLayers}
            className="px-3.5 py-1.5 rounded-md bg-[#0F766E] hover:bg-[#115E59] text-xs font-mono font-medium text-[#FDFBF6] transition-colors"
          >
            Enable All Layers
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Layer Toggles + Active Script */}
          <div className="lg:col-span-5 space-y-2.5">
            {[
              { key: 'plot', label: "plt.plot(t, y, label='y(t)')", desc: 'Draws the curve connecting (t, y) pairs' },
              { key: 'xlabel', label: "plt.xlabel('Time t (s)')", desc: 'Labels horizontal axis with units' },
              { key: 'ylabel', label: "plt.ylabel('Height y (m)')", desc: 'Labels vertical axis with units' },
              { key: 'title', label: "plt.title('Vertical Throw')", desc: 'Adds chart heading at top' },
              { key: 'grid', label: 'ax.grid(True, alpha=0.3)', desc: 'Adds reference grid lines behind data' },
              { key: 'legend', label: 'ax.legend()', desc: 'Displays curve label box (needs label=...)' },
              { key: 'facecolor', label: "ax.set_facecolor('#1a1a1a')", desc: 'Sets dark inner axes canvas' },
            ].map((item) => {
              const on = layers[item.key];
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => toggleLayer(item.key)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-md border flex items-center justify-between gap-3 transition-colors ${
                    on
                      ? 'bg-[#EFE9DC]/70 border-[#191714]/40'
                      : 'bg-[#F6F2E9]/70 border-[#DDD5C5] opacity-80 hover:opacity-100'
                  }`}
                >
                  <div>
                    <div className="font-mono text-xs font-medium text-[#191714]">{item.label}</div>
                    <div className="text-[11px] text-[#5E574D]">{item.desc}</div>
                  </div>
                  <div
                    className={`w-9 h-5 rounded-full p-0.5 transition-colors shrink-0 ${
                      on ? 'bg-[#0F766E]' : 'bg-[#CBBFA9]'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full bg-[#FDFBF6] shadow-xs transition-transform ${
                        on ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </div>
                </button>
              );
            })}

            <div className="bg-[#181614] border border-[#2E2A25] rounded-md p-3.5 mt-3">
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#9A8F7E] mb-1.5">
                Active Python Script
              </div>
              <pre className="font-mono text-[11px] leading-relaxed text-[#E7E2D8] overflow-x-auto">
                <code>
                  {[
                    'import matplotlib.pyplot as plt',
                    'fig, ax = plt.subplots()',
                    layers.facecolor ? "ax.set_facecolor('#1a1a1a')" : null,
                    layers.plot ? "plt.plot(t, y, label='y(t)')" : null,
                    layers.xlabel ? "plt.xlabel('Time t (s)')" : null,
                    layers.ylabel ? "plt.ylabel('Height y (m)')" : null,
                    layers.title ? "plt.title('Vertical Throw')" : null,
                    layers.grid ? 'ax.grid(True, alpha=0.3)' : null,
                    layers.legend ? 'ax.legend()' : null,
                    'plt.show()',
                  ]
                    .filter(Boolean)
                    .join('\n')}
                </code>
              </pre>
            </div>
          </div>

          {/* Live Matplotlib Viewport */}
          <div className="lg:col-span-7 bg-[#181614] border border-[#2E2A25] rounded-lg p-4">
            <div className="flex items-center justify-between mb-2.5 text-[11px] font-mono">
              <span className="text-[#9A8F7E]">MATPLOTLIB FIGURE WINDOW</span>
              <span className="text-[#34D399]">plt.show()</span>
            </div>

            <svg
              viewBox="0 0 420 240"
              className="w-full h-auto rounded border border-[#2E2A25]"
              style={{ backgroundColor: layers.facecolor ? '#121212' : '#FDFBF6' }}
            >
              {/* Inner axes background */}
              <rect
                x="56"
                y="36"
                width="330"
                height="160"
                fill={layers.facecolor ? '#1a1a1a' : '#FFFFFF'}
                stroke={layers.facecolor ? '#44403C' : '#CBBFA9'}
                strokeWidth="1"
              />

              {/* Grid */}
              {layers.grid && (
                <g
                  stroke={layers.facecolor ? '#33302E' : '#E5DEC9'}
                  strokeWidth="1"
                  strokeDasharray="3 3"
                >
                  {[0, 1, 2, 3, 4].map((t) => (
                    <line key={`gx-${t}`} x1={mapX(t)} y1="36" x2={mapX(t)} y2="196" />
                  ))}
                  {[0, 5, 10, 15, 20].map((y) => (
                    <line key={`gy-${y}`} x1="56" y1={mapY(y)} x2="386" y2={mapY(y)} />
                  ))}
                </g>
              )}

              {/* Ticks */}
              {[0, 1, 2, 3, 4].map((t) => (
                <text
                  key={`tx-${t}`}
                  x={mapX(t)}
                  y="210"
                  textAnchor="middle"
                  fill={layers.facecolor ? '#D6D0C4' : '#5E574D'}
                  fontSize="9"
                  fontFamily="JetBrains Mono"
                >
                  {t}
                </text>
              ))}
              {[0, 5, 10, 15, 20].map((y) => (
                <text
                  key={`ty-${y}`}
                  x="48"
                  y={mapY(y) + 3}
                  textAnchor="end"
                  fill={layers.facecolor ? '#D6D0C4' : '#5E574D'}
                  fontSize="9"
                  fontFamily="JetBrains Mono"
                >
                  {y}
                </text>
              ))}

              {/* Plotted curve */}
              {layers.plot && (
                <motion.polyline
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  points={polylinePoints}
                  fill="none"
                  stroke="#C82337"
                  strokeWidth="2.5"
                />
              )}

              {/* Title */}
              {layers.title && (
                <text
                  x="221"
                  y="22"
                  textAnchor="middle"
                  fill={layers.facecolor ? '#F5F2EB' : '#191714'}
                  fontSize="12"
                  fontWeight="600"
                  fontFamily="Inter"
                >
                  Vertical Throw
                </text>
              )}

              {/* X Label */}
              {layers.xlabel && (
                <text
                  x="221"
                  y="230"
                  textAnchor="middle"
                  fill={layers.facecolor ? '#D6D0C4' : '#191714'}
                  fontSize="10"
                  fontFamily="Inter"
                >
                  Time t (s)
                </text>
              )}

              {/* Y Label */}
              {layers.ylabel && (
                <text
                  x="16"
                  y="116"
                  textAnchor="middle"
                  fill={layers.facecolor ? '#D6D0C4' : '#191714'}
                  fontSize="10"
                  fontFamily="Inter"
                  transform="rotate(-90 16 116)"
                >
                  Height y (m)
                </text>
              )}

              {/* Legend */}
              {layers.legend && (
                <g transform="translate(292, 46)">
                  <rect
                    x="0"
                    y="0"
                    width="84"
                    height="24"
                    rx="3"
                    fill={layers.facecolor ? '#121110' : '#FDFBF6'}
                    fillOpacity="0.92"
                    stroke={layers.facecolor ? '#44403C' : '#CBBFA9'}
                  />
                  <line x1="8" y1="12" x2="24" y2="12" stroke="#C82337" strokeWidth="2.5" />
                  <text
                    x="30"
                    y="15"
                    fill={layers.facecolor ? '#F5F2EB' : '#191714'}
                    fontSize="9"
                    fontFamily="JetBrains Mono"
                  >
                    y(t)
                  </text>
                </g>
              )}
            </svg>

            <div className="mt-3 text-xs text-[#CBBFA9] flex flex-wrap gap-x-6 gap-y-1">
              <span>
                <strong className="text-[#F5F2EB] font-mono">plt.subplots()</strong> returns{' '}
                <code className="text-[#34D399]">fig, ax</code> for fine control.
              </span>
              <span>
                <strong className="text-[#F5F2EB] font-mono">ax.tick_params()</strong> sets tick text color on dark axes.
              </span>
            </div>
          </div>
        </div>
      </section>

      <ModuleFooter currentPath="/libraries" />
    </div>
  );
}
