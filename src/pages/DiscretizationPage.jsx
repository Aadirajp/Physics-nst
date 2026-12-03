import React, { useMemo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import ModuleHeader from '../components/ModuleHeader';
import ModuleFooter from '../components/ModuleFooter';

const U = 20;
const G = 9.8;
const T_END = 4.0;
const TRUE_PEAK_Y = (U * U) / (2 * G);
const TRUE_PEAK_T = U / G;

const MINI_CHECK_ITEMS = [
  {
    id: 'dt',
    label: 'Time step spacing Δt = (stop − start) / (num − 1)',
    correct: 'changes',
    reason: 'More samples shrink Δt (e.g. num=5 → Δt=1.0 s, num=41 → Δt=0.1 s).',
  },
  {
    id: 'formula',
    label: 'Physics equation y(t) = u·t − 0.5·g·t² and constants u, g',
    correct: 'same',
    reason: 'The physical law and launch constants are independent of sampling resolution.',
  },
  {
    id: 'smoothness',
    label: 'Curve smoothness & sampled peak accuracy max(y)',
    correct: 'changes',
    reason: 'Coarse sampling (num=5) creates sharp corners and can miss the true peak t = 2.04 s.',
  },
  {
    id: 'window',
    label: 'Total simulated time interval [0, 4] s',
    correct: 'same',
    reason: 'Start (0 s) and stop (4 s) stay fixed; only the number of bins inside changes.',
  },
];

export default function DiscretizationPage() {
  const [numPoints, setNumPoints] = useState(41);
  const [showContinuous, setShowContinuous] = useState(true);
  const [answers, setAnswers] = useState({});

  const { dt, samples, sampledMaxY, continuousPath, polylineStr } = useMemo(() => {
    const step = T_END / (numPoints - 1);
    const pts = Array.from({ length: numPoints }, (_, i) => {
      const t = i * step;
      const y = U * t - 0.5 * G * t * t;
      return { idx: i, t, y };
    });

    const maxSample = Math.max(...pts.map((p) => p.y));
    const mapX = (t) => 52 + (t / T_END) * 508;
    const mapY = (y) => 236 - ((y + 1) / 24) * 208;

    const poly = pts.map((p) => `${mapX(p.t).toFixed(1)},${mapY(p.y).toFixed(1)}`).join(' ');

    const refPts = [];
    for (let i = 0; i <= 200; i += 1) {
      const t = (i / 200) * T_END;
      const y = U * t - 0.5 * G * t * t;
      refPts.push(`${i === 0 ? 'M' : 'L'} ${mapX(t).toFixed(1)} ${mapY(y).toFixed(1)}`);
    }

    return {
      dt: step,
      samples: pts,
      sampledMaxY: maxSample,
      continuousPath: refPts.join(' '),
      polylineStr: poly,
    };
  }, [numPoints]);

  const mapX = (t) => 52 + (t / T_END) * 508;
  const mapY = (y) => 236 - ((y + 1) / 24) * 208;
  const peakError = Math.abs(TRUE_PEAK_Y - sampledMaxY);

  const handleAnswer = (id, choice) => {
    setAnswers((prev) => ({ ...prev, [id]: choice }));
  };

  return (
    <div className="space-y-8">
      <ModuleHeader
        step="03"
        title="Continuous World vs. Discrete Computer"
        subtitle="Nature flows through infinitely many instants. Computers store finite arrays. Drag the sample slider to watch discrete points snap onto the continuous vertical-throw parabola."
        minutes={3}
      />

      {/* Top Controls + Readouts */}
      <div className="bg-[#FDFBF6] border border-[#DDD5C5] rounded-lg p-5 sm:p-6 shadow-[0_1px_2px_rgba(25,23,20,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <div className="text-xs font-mono text-[#7A7164] uppercase tracking-wider">
              Vertical Throw · u = 20 m/s, g = 9.8 m/s²
            </div>
            <div className="font-mono text-sm sm:text-base text-[#191714] mt-1">
              t = np.linspace(0, 4, <span className="text-[#C82337] font-bold">{numPoints}</span>)
              <span className="text-[#7A7164] ml-3 hidden sm:inline">
                → y = u*t - 0.5*g*t**2
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { label: 'num=5', val: 5 },
              { label: 'num=11', val: 11 },
              { label: 'num=41 (Δt=0.1s)', val: 41 },
              { label: 'num=200', val: 200 },
            ].map((preset) => (
              <button
                key={preset.val}
                type="button"
                onClick={() => setNumPoints(preset.val)}
                className={`px-2.5 py-1 rounded-md font-mono text-xs border transition-colors ${
                  numPoints === preset.val
                    ? 'bg-[#191714] border-[#191714] text-[#FDFBF6] font-semibold'
                    : 'bg-[#F6F2E9] border-[#DDD5C5] text-[#5E574D] hover:text-[#191714]'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
          <div className="md:col-span-6">
            <div className="flex justify-between text-xs font-mono mb-1.5">
              <span className="text-[#5E574D]">num samples (5 to 200)</span>
              <span className="text-[#191714] font-semibold">{numPoints} points</span>
            </div>
            <input
              type="range"
              min="5"
              max="200"
              step="1"
              value={numPoints}
              onChange={(e) => setNumPoints(Number(e.target.value))}
              className="w-full"
            />
          </div>

          <div className="md:col-span-6 grid grid-cols-3 gap-2.5">
            <div className="bg-[#F6F2E9] border border-[#DDD5C5] rounded-md px-3 py-2">
              <div className="text-[10px] font-mono text-[#7A7164] uppercase">Spacing Δt</div>
              <div className="font-mono text-sm font-semibold text-[#0F766E] tabular-nums">
                {dt.toFixed(3)} s
              </div>
            </div>
            <div className="bg-[#F6F2E9] border border-[#DDD5C5] rounded-md px-3 py-2">
              <div className="text-[10px] font-mono text-[#7A7164] uppercase">Sampled Peak</div>
              <div className="font-mono text-sm font-semibold text-[#191714] tabular-nums">
                {sampledMaxY.toFixed(2)} m
              </div>
            </div>
            <div className="bg-[#F6F2E9] border border-[#DDD5C5] rounded-md px-3 py-2">
              <div className="text-[10px] font-mono text-[#7A7164] uppercase">Peak Error</div>
              <div
                className={`font-mono text-sm font-semibold tabular-nums ${
                  peakError < 0.05 ? 'text-[#0F766E]' : 'text-[#C82337]'
                }`}
              >
                {peakError.toFixed(3)} m
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Split: Graph + Live (t, y) Data Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Paper Graph Canvas */}
        <div className="lg:col-span-8 bg-[#FDFBF6] border border-[#DDD5C5] rounded-lg p-5 shadow-[0_1px_2px_rgba(25,23,20,0.04)]">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <span className="text-sm font-semibold text-[#191714]">
              Continuous Curve vs. Discrete Samples
            </span>
            <label className="inline-flex items-center gap-2 text-xs font-mono text-[#5E574D] cursor-pointer">
              <input
                type="checkbox"
                checked={showContinuous}
                onChange={(e) => setShowContinuous(e.target.checked)}
                className="accent-[#0F766E]"
              />
              Show true continuous parabola
            </label>
          </div>

          <svg
            viewBox="0 0 600 265"
            className="w-full h-auto bg-[#F6F2E9] rounded-md border border-[#DDD5C5]"
          >
            {[0, 1, 2, 3, 4].map((t) => (
              <g key={`gx-${t}`}>
                <line x1={mapX(t)} y1="28" x2={mapX(t)} y2="236" stroke="#E5DEC9" strokeWidth="1" />
                <text
                  x={mapX(t)}
                  y="252"
                  textAnchor="middle"
                  fill="#7A7164"
                  fontSize="10"
                  fontFamily="JetBrains Mono"
                >
                  {t}.0s
                </text>
              </g>
            ))}
            {[0, 5, 10, 15, 20].map((y) => (
              <g key={`gy-${y}`}>
                <line
                  x1="52"
                  y1={mapY(y)}
                  x2="560"
                  y2={mapY(y)}
                  stroke={y === 0 ? '#B8AC96' : '#E5DEC9'}
                  strokeWidth={y === 0 ? '1.5' : '1'}
                />
                <text
                  x="44"
                  y={mapY(y) + 3}
                  textAnchor="end"
                  fill="#7A7164"
                  fontSize="10"
                  fontFamily="JetBrains Mono"
                >
                  {y}m
                </text>
              </g>
            ))}

            {showContinuous && (
              <path
                d={continuousPath}
                fill="none"
                stroke="#0F766E"
                strokeWidth="2"
                strokeDasharray="5 4"
                opacity="0.8"
              />
            )}

            <polyline points={polylineStr} fill="none" stroke="#C82337" strokeWidth="2" />

            {samples.map((pt) => (
              <circle
                key={pt.idx}
                cx={mapX(pt.t)}
                cy={mapY(pt.y)}
                r={numPoints > 90 ? 2 : numPoints > 45 ? 2.8 : 4}
                fill="#FDFBF6"
                stroke="#C82337"
                strokeWidth="1.5"
              />
            ))}

            <circle cx={mapX(TRUE_PEAK_T)} cy={mapY(TRUE_PEAK_Y)} r="4" fill="#0F766E" />
            <text
              x={mapX(TRUE_PEAK_T) + 8}
              y={mapY(TRUE_PEAK_Y) - 6}
              fill="#0F766E"
              fontSize="10"
              fontFamily="JetBrains Mono"
              fontWeight="600"
            >
              True Peak ({TRUE_PEAK_T.toFixed(2)}s, {TRUE_PEAK_Y.toFixed(2)}m)
            </text>
          </svg>

          <div className="mt-3 flex flex-wrap gap-5 text-xs font-mono text-[#5E574D]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3.5 h-0.5 bg-[#0F766E] inline-block" /> Continuous physics curve
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#FDFBF6] border-2 border-[#C82337] inline-block" />
              Discrete NumPy samples ({numPoints})
            </span>
          </div>
        </div>

        {/* Live (t, y) Data Table */}
        <div className="lg:col-span-4 bg-[#FDFBF6] border border-[#DDD5C5] rounded-lg p-5 shadow-[0_1px_2px_rgba(25,23,20,0.04)] flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-semibold text-[#191714]">Live (t, y) Table</span>
            <span className="text-[11px] font-mono text-[#7A7164]">len = {samples.length}</span>
          </div>
          <div className="flex-1 max-h-[300px] overflow-y-auto border border-[#DDD5C5] rounded-md bg-[#F6F2E9]">
            <table className="w-full text-left font-mono text-xs tabular-nums">
              <thead className="sticky top-0 bg-[#EFE9DC] border-b border-[#DDD5C5] text-[#5E574D]">
                <tr>
                  <th className="py-2 px-3">idx</th>
                  <th className="py-2 px-3">t (s)</th>
                  <th className="py-2 px-3">y (m)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5DEC9]">
                {samples.map((row) => (
                  <tr key={row.idx} className="hover:bg-[#FDFBF6]">
                    <td className="py-1.5 px-3 text-[#7A7164]">{row.idx}</td>
                    <td className="py-1.5 px-3 text-[#191714]">{row.t.toFixed(2)}</td>
                    <td className="py-1.5 px-3 text-[#0F766E] font-medium">{row.y.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Built-in Mini Check */}
      <section className="bg-[#FDFBF6] border border-[#DDD5C5] rounded-lg p-5 sm:p-6 shadow-[0_1px_2px_rgba(25,23,20,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-base font-semibold text-[#191714]">
            Quick Check: What Changes vs. Stays the Same When Changing <code className="font-mono text-sm">num</code>?
          </h2>
          <button
            type="button"
            onClick={() => {
              const revealed = {};
              MINI_CHECK_ITEMS.forEach((item) => {
                revealed[item.id] = item.correct;
              });
              setAnswers(revealed);
            }}
            className="text-xs font-mono font-medium text-[#0F766E] hover:underline"
          >
            Reveal All
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {MINI_CHECK_ITEMS.map((item) => {
            const chosen = answers[item.id];
            const isCorrect = chosen === item.correct;
            return (
              <div
                key={item.id}
                className="bg-[#F6F2E9] border border-[#DDD5C5] rounded-md p-4 flex flex-col justify-between gap-3"
              >
                <div className="text-sm font-medium text-[#191714]">{item.label}</div>
                <div className="flex items-center gap-2">
                  {['changes', 'same'].map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleAnswer(item.id, opt)}
                      className={`px-3 py-1 rounded font-mono text-xs border transition-colors ${
                        chosen === opt
                          ? opt === item.correct
                            ? 'bg-[#ECFDF5] border-[#0F766E] text-[#0F766E] font-semibold'
                            : 'bg-[#FEF2F2] border-[#C82337] text-[#C82337] font-semibold'
                          : 'bg-[#FDFBF6] border-[#DDD5C5] text-[#5E574D] hover:text-[#191714]'
                      }`}
                    >
                      {opt === 'changes' ? 'Changes' : 'Stays the Same'}
                    </button>
                  ))}
                </div>
                {chosen && (
                  <div
                    className={`text-xs flex items-start gap-1.5 ${
                      isCorrect ? 'text-[#0F766E]' : 'text-[#C82337]'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>
                      <strong>{item.correct === 'changes' ? 'Changes:' : 'Stays the same:'}</strong>{' '}
                      {item.reason}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <ModuleFooter currentPath="/discretization" />
    </div>
  );
}
