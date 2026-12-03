import React, { useEffect, useMemo, useState } from 'react';
import { Play, Pause, RotateCcw, AlertTriangle, CheckCircle2 } from 'lucide-react';
import ModuleHeader from '../components/ModuleHeader';
import ModuleFooter from '../components/ModuleFooter';

const NUM_FRAMES = 200;
const VELOCITY_SCALE = 0.3;

const LAB3_STEPS = [
  {
    step: '01',
    title: 'Import Syllabus Libraries',
    code: `import numpy as np
import matplotlib.pyplot as plt
import matplotlib.animation as animation`,
    summary:
      'Loads NumPy for array math & trig, Pyplot for figures, and FuncAnimation for frame-by-frame playback.',
    trap: null,
  },
  {
    step: '02',
    title: 'Launch Parameters & Constants',
    code: `u = 20.0          # launch speed (m/s)
theta_deg = 45.0  # launch angle (degrees)
g = 9.81          # gravity (m/s^2)`,
    summary: 'Defines the three physical inputs of the projectile system.',
    trap: null,
  },
  {
    step: '03',
    title: 'Degree-to-Radian Conversion & Components',
    code: `theta = np.radians(theta_deg)
ux = u * np.cos(theta)
uy = u * np.sin(theta)`,
    summary: 'Splits speed u into constant horizontal ux and initial vertical uy using radians.',
    trap: 'EXAM TRAP: Calling np.cos(theta_deg) without np.radians() treats 45 as 45 radians (~2578°), giving completely wrong components.',
  },
  {
    step: '04',
    title: 'Analytical Totals (T, H, R)',
    code: `T = 2 * uy / g
H = (uy ** 2) / (2 * g)
R = ux * T`,
    summary:
      'Computes exact Flight Time T, Peak Height H, and Horizontal Range R to lock axis limits and validate numerical output.',
    trap: null,
  },
  {
    step: '05',
    title: 'Discretize Time Into 200 Frames',
    code: `t = np.linspace(0, T, 200)`,
    summary: 'Creates 200 evenly spaced instants from launch (t = 0) to landing (t = T). Indices run 0..199.',
    trap: null,
  },
  {
    step: '06',
    title: 'Compute Trajectory Arrays Without Loops',
    code: `x_points = ux * t
y_points = uy * t - 0.5 * g * (t ** 2)
vx_points = np.full_like(t, ux)
vy_points = uy - g * t`,
    summary:
      'Evaluates all 200 (x, y) positions and (vx, vy) velocities ahead of time so update(frame) only slices/reads.',
    trap: 'Note: vx stays constant (= ux) throughout flight; vy decreases linearly and flips sign (negative) after peak H.',
  },
  {
    step: '07',
    title: 'Create Dark-Mode Figure & Axes',
    code: `fig, ax = plt.subplots(figsize=(10, 6))
fig.patch.set_facecolor('#121212')
ax.set_facecolor('#1a1a1a')`,
    summary:
      'fig.patch colors the outer figure frame; ax.set_facecolor colors the inner plotting canvas.',
    trap: 'EXAM TRAP: Setting only ax.set_facecolor leaves a bright white outer border unless fig.patch.set_facecolor is also set.',
  },
  {
    step: '08',
    title: 'Lock Axis Limits, Grid & Tick Styling',
    code: `ax.set_xlim(0, R * 1.1)
ax.set_ylim(0, H * 1.25)
ax.grid(True, alpha=0.25)
ax.tick_params(colors='#e5e5e5')`,
    summary:
      'Locks axes with headroom (1.1×R, 1.25×H) so the plot never jumps during playback, and styles tick labels for dark mode.',
    trap: 'Without fixed set_xlim / set_ylim, empty artists start on [0, 1] and clip the flight.',
  },
  {
    step: '09',
    title: 'Trailing-Comma Unpacking for Trail & Ball',
    code: `trail_line, = ax.plot([], [], color='#ff3366', lw=2, label='Trajectory')
ball = ax.scatter([], [], color='white', s=70, zorder=5)`,
    summary: 'Initializes an empty trajectory line and scatter marker updated on every frame.',
    trap: 'CRITICAL EXAM TRAP: ax.plot() returns a 1-element Python LIST [Line2D]. The trailing comma in trail_line, = ... unpacks the Line2D object. Without the comma, trail_line.set_data() crashes with AttributeError.',
  },
  {
    step: '10',
    title: 'Zero-Vector Quiver Initialization',
    code: `quiver_vx = ax.quiver([0], [0], [0], [0], color='#00ffcc',
                      angles='xy', scale_units='xy', scale=1, label='Vx')
quiver_vy = ax.quiver([0], [0], [0], [0], color='#ff9900',
                      angles='xy', scale_units='xy', scale=1, label='Vy')`,
    summary:
      'Creates two velocity arrows starting at zero length. angles="xy", scale_units="xy", scale=1 keeps arrow lengths in plot units.',
    trap: 'EXAM TRAP: Pass 4 non-empty 1-element lists ([0], [0], [0], [0])—not empty []—so Matplotlib initializes one arrow to update later.',
  },
  {
    step: '11',
    title: 'Pinned Telemetry HUD with transAxes',
    code: `hud_text = ax.text(0.02, 0.96, '', transform=ax.transAxes,
                   va='top', family='monospace', color='white')
ax.legend(loc='upper right')`,
    summary: 'Places the telemetry box at (2% from left, 96% from bottom) inside the axes.',
    trap: 'EXAM TRAP: transform=ax.transAxes uses normalized 0..1 axes coordinates. Without it, (0.02, 0.96) sits at (0.02 m, 0.96 m) near the launch point.',
  },
  {
    step: '12',
    title: 'Update Trail & Ball Inside update(frame)',
    code: `def update(frame):
    x, y = x_points[frame], y_points[frame]
    trail_line.set_data(x_points[:frame + 1], y_points[:frame + 1])
    ball.set_offsets([x, y])`,
    summary: 'Draws the growing trail up to the current frame and moves the scatter dot to (x, y).',
    trap: 'EXAM TRAP: Slice is [:frame + 1], not [:frame], because Python upper bounds are exclusive. Also: scatter uses set_offsets([x, y]) while line uses set_data(xs, ys).',
  },
  {
    step: '13',
    title: 'Move & Resize Velocity Arrows (0.3 Scale)',
    code: `    scale = 0.3
    quiver_vx.set_offsets([x, y])
    quiver_vx.set_UVC(ux * scale, 0)
    quiver_vy.set_offsets([x, y])
    quiver_vy.set_UVC(0, vy_points[frame] * scale)`,
    summary:
      'Moves arrow tails to the ball via set_offsets([x, y]), then sets vector lengths via set_UVC().',
    trap: 'EXAM TRAP: 0.3 is strictly a visual scaling factor so 20 m/s arrows fit cleanly on a 40 m plot—it does NOT alter telemetry! Remember: set_offsets moves the tail; set_UVC changes vector direction/length.',
  },
  {
    step: '14',
    title: 'Update Telemetry Text & Return Artists',
    code: `    hud_text.set_text(
        f'u={u} m/s  θ={theta_deg}°\\n'
        f't={t[frame]:.2f}/{T:.2f}s  Vx={ux:.2f}  Vy={vy_points[frame]:.2f}'
    )
    return trail_line, ball, quiver_vx, quiver_vy, hud_text`,
    summary: 'Refreshes the HUD string via set_text() on each frame and returns modified artists.',
    trap: null,
  },
  {
    step: '15',
    title: 'Launch FuncAnimation & Show Window',
    code: `ani = animation.FuncAnimation(
    fig, update, frames=len(t),
    interval=25, blit=False, repeat=True
)
plt.show()`,
    summary: 'Calls update(0)..update(199) every 25 ms (~40 fps), looping continuously.',
    trap: 'EXAM TRAP: interval=25 is playback delay in milliseconds (200 × 25 ms = 5.0 s screen runtime), NOT physical flight time T! Keep blit=False so text + quiver update cleanly.',
  },
];

function computeProjectile(u, thetaDeg, g) {
  const rad = (thetaDeg * Math.PI) / 180;
  const ux = u * Math.cos(rad);
  const uy = u * Math.sin(rad);
  const T = uy > 0 ? (2 * uy) / g : 0;
  const H = (uy * uy) / (2 * g);
  const R = ux * T;
  return { ux, uy, T, H, R };
}

export default function ProjectilePage() {
  const [u, setU] = useState(20);
  const [thetaDeg, setThetaDeg] = useState(45);
  const [g, setG] = useState(9.81);
  const [frame, setFrame] = useState(65);
  const [isPlaying, setIsPlaying] = useState(true);
  const [compareOverlay, setCompareOverlay] = useState(false);
  const [activeStepIdx, setActiveStepIdx] = useState(8);

  const sim = useMemo(() => {
    const { ux, uy, T, H, R } = computeProjectile(u, thetaDeg, g);
    const points = Array.from({ length: NUM_FRAMES }, (_, i) => {
      const t = T > 0 ? (i / (NUM_FRAMES - 1)) * T : 0;
      const x = ux * t;
      const y = Math.max(0, uy * t - 0.5 * g * t * t);
      const vy = uy - g * t;
      return { t, x, y, vx: ux, vy };
    });

    const compAngles = [30, 45, 60].map((deg) => {
      const stats = computeProjectile(u, deg, g);
      const pts = Array.from({ length: 100 }, (_, i) => {
        const t = (i / 99) * stats.T;
        return {
          x: stats.ux * t,
          y: Math.max(0, stats.uy * t - 0.5 * g * t * t),
        };
      });
      return { deg, ...stats, pts };
    });

    return { ux, uy, T, H, R, points, compAngles };
  }, [u, thetaDeg, g]);

  useEffect(() => {
    if (!isPlaying) return undefined;
    const id = setInterval(() => {
      setFrame((f) => (f + 1) % NUM_FRAMES);
    }, 25);
    return () => clearInterval(id);
  }, [isPlaying]);

  const current = sim.points[frame] || sim.points[0];

  const maxCompR = compareOverlay ? Math.max(...sim.compAngles.map((c) => c.R), sim.R) : sim.R;
  const maxCompH = compareOverlay ? Math.max(...sim.compAngles.map((c) => c.H), sim.H) : sim.H;
  const xLimit = Math.max(10, maxCompR * 1.15);
  const yLimit = Math.max(8, maxCompH * 1.32);

  const mapX = (xVal) => 64 + (xVal / xLimit) * 622;
  const mapY = (yVal) => 314 - (yVal / yLimit) * 286;

  const ballSvgX = mapX(current.x);
  const ballSvgY = mapY(current.y);
  const vxTipX = mapX(current.x + current.vx * VELOCITY_SCALE);
  const vyTipY = mapY(current.y + current.vy * VELOCITY_SCALE);

  const trailPolyline = sim.points
    .slice(0, frame + 1)
    .map((p) => `${mapX(p.x).toFixed(1)},${mapY(p.y).toFixed(1)}`)
    .join(' ');

  const activeStep = LAB3_STEPS[activeStepIdx];

  return (
    <div className="space-y-8">
      <ModuleHeader
        step="04"
        title="Interactive Projectile Simulator & FuncAnimation X-Ray"
        subtitle="Test the live physics simulator above, then click any block of the exact 15-step Lab 3 script below to inspect every Matplotlib call and exam trap."
        minutes={6}
      />

      {/* TOP HALF: LIVE PROJECTILE SIMULATOR */}
      <section className="bg-[#FDFBF6] border border-[#DDD5C5] rounded-lg p-5 sm:p-6 shadow-[0_1px_2px_rgba(25,23,20,0.04)]">
        {/* Controls Row */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-5 pb-5 border-b border-[#E5DEC9]">
          <div>
            <div className="flex justify-between text-xs font-mono mb-1">
              <span className="text-[#5E574D]">Launch Speed u</span>
              <span className="text-[#191714] font-semibold tabular-nums">{u} m/s</span>
            </div>
            <input
              type="range"
              min="5"
              max="35"
              step="1"
              value={u}
              onChange={(e) => setU(Number(e.target.value))}
              className="w-full"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-mono mb-1">
              <span className="text-[#5E574D]">Angle θ</span>
              <span className="text-[#191714] font-semibold tabular-nums">{thetaDeg}°</span>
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

          <div>
            <div className="flex justify-between text-xs font-mono mb-1">
              <span className="text-[#5E574D]">Gravity g</span>
              <span className="text-[#191714] font-semibold tabular-nums">{g.toFixed(2)} m/s²</span>
            </div>
            <input
              type="range"
              min="1.62"
              max="20"
              step="0.01"
              value={g}
              onChange={(e) => setG(Number(e.target.value))}
              className="w-full emerald-slider"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 md:justify-end">
            <button
              type="button"
              onClick={() => setCompareOverlay((v) => !v)}
              className={`px-3 py-1.5 rounded-md font-mono text-xs border transition-colors ${
                compareOverlay
                  ? 'bg-[#0F766E] border-[#0F766E] text-[#FDFBF6] font-semibold'
                  : 'bg-[#F6F2E9] border-[#DDD5C5] text-[#191714] hover:border-[#0F766E]'
              }`}
            >
              Compare 30°, 45°, 60°
            </button>
            <button
              type="button"
              onClick={() => {
                setU(20);
                setThetaDeg(45);
                setG(9.81);
              }}
              className="px-2.5 py-1.5 rounded-md bg-[#F6F2E9] border border-[#DDD5C5] text-xs font-mono text-[#5E574D] hover:text-[#191714]"
            >
              Defaults
            </button>
          </div>
        </div>

        {/* Authentic Dark Matplotlib Simulation Viewport framed on Cream */}
        <div className="relative bg-[#181614] border border-[#2E2A25] rounded-lg overflow-hidden">
          {/* transAxes Telemetry HUD */}
          <div className="sm:absolute sm:top-3 sm:left-3 z-10 bg-[#121110]/90 border border-[#2E2A25] rounded px-3 py-2 font-mono text-[11px] leading-relaxed text-[#E7E2D8] backdrop-blur-xs">
            <div className="text-[#9A8F7E] text-[10px] mb-0.5">
              ax.text(0.02, 0.96, transform=ax.transAxes)
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-0.5 tabular-nums">
              <span>
                u = <strong className="text-white">{u.toFixed(1)}</strong> m/s
              </span>
              <span>
                θ = <strong className="text-white">{thetaDeg}°</strong>
              </span>
              <span>
                t/T = <strong className="text-[#34D399]">{current.t.toFixed(2)}/{sim.T.toFixed(2)}s</strong>
              </span>
              <span>
                Range = <strong className="text-white">{sim.R.toFixed(2)} m</strong>
              </span>
              <span>
                Peak = <strong className="text-white">{sim.H.toFixed(2)} m</strong>
              </span>
              <span>
                <span className="text-[#00ffcc]">Vx={current.vx.toFixed(1)}</span>{' '}
                <span className="text-[#ff9900]">Vy={current.vy.toFixed(1)}</span>
              </span>
            </div>
          </div>

          <svg viewBox="0 0 720 360" className="w-full h-auto block" style={{ backgroundColor: '#1a1a1a' }}>
            <defs>
              <marker id="arrow-vx" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                <path d="M 0 1 L 7 4 L 0 7 z" fill="#00ffcc" />
              </marker>
              <marker id="arrow-vy" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                <path d="M 0 1 L 7 4 L 0 7 z" fill="#ff9900" />
              </marker>
            </defs>

            {[0.25, 0.5, 0.75, 1].map((frac) => {
              const xVal = xLimit * frac;
              const yVal = yLimit * frac;
              return (
                <g key={frac}>
                  <line x1={mapX(xVal)} y1="28" x2={mapX(xVal)} y2="314" stroke="#292624" strokeWidth="1" />
                  <text
                    x={mapX(xVal)}
                    y="332"
                    textAnchor="middle"
                    fill="#9A8F7E"
                    fontSize="10"
                    fontFamily="JetBrains Mono"
                  >
                    {xVal.toFixed(0)}m
                  </text>
                  <line x1="64" y1={mapY(yVal)} x2="686" y2={mapY(yVal)} stroke="#292624" strokeWidth="1" />
                  <text
                    x="56"
                    y={mapY(yVal) + 3}
                    textAnchor="end"
                    fill="#9A8F7E"
                    fontSize="10"
                    fontFamily="JetBrains Mono"
                  >
                    {yVal.toFixed(0)}m
                  </text>
                </g>
              );
            })}

            <line x1="64" y1="314" x2="686" y2="314" stroke="#57534E" strokeWidth="1.5" />
            <line x1="64" y1="28" x2="64" y2="314" stroke="#57534E" strokeWidth="1.5" />

            {compareOverlay &&
              sim.compAngles.map((comp) => {
                const colors = { 30: '#38bdf8', 45: '#34D399', 60: '#c084fc' };
                const poly = comp.pts
                  .map((p) => `${mapX(p.x).toFixed(1)},${mapY(p.y).toFixed(1)}`)
                  .join(' ');
                return (
                  <g key={comp.deg}>
                    <polyline
                      points={poly}
                      fill="none"
                      stroke={colors[comp.deg]}
                      strokeWidth="1.75"
                      strokeDasharray={comp.deg === 45 ? undefined : '5 4'}
                      opacity="0.88"
                    />
                    <text
                      x={mapX(comp.R * 0.5)}
                      y={mapY(comp.H) - 6}
                      textAnchor="middle"
                      fill={colors[comp.deg]}
                      fontSize="10"
                      fontFamily="JetBrains Mono"
                    >
                      {comp.deg}° (R={comp.R.toFixed(2)}m)
                    </text>
                  </g>
                );
              })}

            {trailPolyline && (
              <polyline points={trailPolyline} fill="none" stroke="#ff3366" strokeWidth="2.5" />
            )}

            {Math.abs(vxTipX - ballSvgX) > 2 && (
              <line
                x1={ballSvgX}
                y1={ballSvgY}
                x2={vxTipX}
                y2={ballSvgY}
                stroke="#00ffcc"
                strokeWidth="2.5"
                markerEnd="url(#arrow-vx)"
              />
            )}

            {Math.abs(vyTipY - ballSvgY) > 2 && (
              <line
                x1={ballSvgX}
                y1={ballSvgY}
                x2={ballSvgX}
                y2={vyTipY}
                stroke="#ff9900"
                strokeWidth="2.5"
                markerEnd="url(#arrow-vy)"
              />
            )}

            <circle cx={ballSvgX} cy={ballSvgY} r="6" fill="#ffffff" stroke="#ff3366" strokeWidth="2" />
          </svg>
        </div>

        {/* Playback & Frame Scrubber */}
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
                setFrame(0);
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
              <span className="text-[#5E574D]">Scrub Frame (interval=25ms)</span>
              <span className="text-[#191714] font-semibold tabular-nums">
                frame = {frame} / {NUM_FRAMES - 1}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max={NUM_FRAMES - 1}
              step="1"
              value={frame}
              onChange={(e) => {
                setIsPlaying(false);
                setFrame(Number(e.target.value));
              }}
              className="w-full"
            />
          </div>

          <div className="flex items-center gap-3 text-xs font-mono tabular-nums">
            <span className="inline-flex items-center gap-1.5 text-[#0F766E] font-medium">
              <span className="w-2.5 h-1 bg-[#00ffcc] border border-[#191714]/30" /> Vx = {current.vx.toFixed(2)}
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#B45309] font-medium">
              <span className="w-2.5 h-1 bg-[#ff9900] border border-[#191714]/30" /> Vy = {current.vy.toFixed(2)}
            </span>
          </div>
        </div>

        {compareOverlay && (
          <div className="mt-4 bg-[#ECFDF5] border border-[#0F766E]/35 rounded-md px-4 py-3 text-xs text-[#191714]">
            <strong className="text-[#0F766E] font-mono mr-1.5">COMPLEMENTARY ANGLE PROOF:</strong>
            At u={u} m/s, g={g.toFixed(2)} m/s²: <strong>30°</strong> and <strong>60°</strong>{' '}
            (30° + 60° = 90°) land at the exact same range{' '}
            <code className="font-mono font-semibold">{sim.compAngles[0].R.toFixed(2)} m</code>, while{' '}
            <strong>45°</strong> maximizes range at{' '}
            <code className="font-mono font-semibold text-[#0F766E]">
              {sim.compAngles[1].R.toFixed(2)} m
            </code>
            .
          </div>
        )}
      </section>

      {/* BOTTOM HALF: CLICKABLE 15-STEP FUNCANIMATION CODE DECODER */}
      <section className="bg-[#FDFBF6] border border-[#DDD5C5] rounded-lg p-5 sm:p-6 shadow-[0_1px_2px_rgba(25,23,20,0.04)]">
        <div className="flex flex-wrap items-baseline justify-between gap-3 mb-5">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-[#191714]">
              15-Step Lab 3 <code className="font-mono text-base">FuncAnimation</code> Code Decoder
            </h2>
            <p className="text-xs text-[#5E574D] mt-0.5">
              Click any step on the left to decode its exact role and reveal exam traps.
            </p>
          </div>
          <span className="text-xs font-mono font-medium text-[#C82337]">
            {LAB3_STEPS.filter((s) => s.trap).length} exam traps flagged
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Code Script Blocks */}
          <div className="lg:col-span-7 space-y-2 max-h-[520px] overflow-y-auto pr-1">
            {LAB3_STEPS.map((item, idx) => {
              const selected = idx === activeStepIdx;
              const hasTrap = Boolean(item.trap);
              return (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => setActiveStepIdx(idx)}
                  className={`w-full text-left rounded-md border p-3 transition-colors ${
                    selected
                      ? 'bg-[#181614] border-[#C82337] text-[#F5F2EB]'
                      : 'bg-[#F6F2E9] border-[#DDD5C5] text-[#191714] hover:border-[#B8AC96]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span
                      className={`text-[11px] font-mono ${
                        selected ? 'text-[#D6D0C4]' : 'text-[#5E574D]'
                      }`}
                    >
                      <span className="text-[#C82337] font-semibold mr-2">STEP {item.step}</span>
                      {item.title}
                    </span>
                    {hasTrap && (
                      <span
                        className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold ${
                          selected
                            ? 'bg-[#C82337] text-white'
                            : 'bg-[#FEF2F2] border border-[#C82337]/40 text-[#C82337]'
                        }`}
                      >
                        <AlertTriangle className="w-2.5 h-2.5" />
                        TRAP
                      </span>
                    )}
                  </div>
                  <pre
                    className={`font-mono text-xs overflow-x-auto leading-relaxed ${
                      selected ? 'text-[#F5F2EB]' : 'text-[#191714]'
                    }`}
                  >
                    <code>{item.code}</code>
                  </pre>
                </button>
              );
            })}
          </div>

          {/* Sticky Decoder Card */}
          <div className="lg:col-span-5 bg-[#F6F2E9] border border-[#DDD5C5] rounded-lg p-5 lg:sticky lg:top-24">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-mono font-semibold text-[#0F766E]">
                STEP {activeStep.step} DECODER
              </span>
              <span className="text-xs font-mono text-[#7A7164]">
                {activeStepIdx + 1} / {LAB3_STEPS.length}
              </span>
            </div>

            <h3 className="text-base font-semibold text-[#191714] mb-2">{activeStep.title}</h3>
            <p className="text-sm text-[#5E574D] leading-relaxed mb-4">{activeStep.summary}</p>

            <div className="bg-[#181614] border border-[#2E2A25] rounded-md p-3.5 mb-4">
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#9A8F7E] mb-1">
                Code Block
              </div>
              <pre className="font-mono text-xs text-[#F5F2EB] overflow-x-auto leading-relaxed">
                <code>{activeStep.code}</code>
              </pre>
            </div>

            {activeStep.trap ? (
              <div className="bg-[#FEF2F2] border border-[#C82337]/45 rounded-md p-3.5 text-xs text-[#191714] leading-relaxed">
                <div className="flex items-center gap-1.5 font-mono font-semibold text-[#C82337] mb-1">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>EXAM TRAP WARNING</span>
                </div>
                {activeStep.trap}
              </div>
            ) : (
              <div className="bg-[#ECFDF5] border border-[#0F766E]/35 rounded-md p-3.5 text-xs text-[#191714] flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
                <span>Straightforward setup step—just keep it in sequence before animation starts.</span>
              </div>
            )}

            <div className="mt-4 pt-3 border-t border-[#DDD5C5] flex justify-between">
              <button
                type="button"
                disabled={activeStepIdx === 0}
                onClick={() => setActiveStepIdx((i) => Math.max(0, i - 1))}
                className="px-3 py-1.5 rounded-md bg-[#FDFBF6] border border-[#DDD5C5] text-xs font-mono text-[#5E574D] disabled:opacity-40 hover:text-[#191714]"
              >
                ← Prev Step
              </button>
              <button
                type="button"
                disabled={activeStepIdx === LAB3_STEPS.length - 1}
                onClick={() => setActiveStepIdx((i) => Math.min(LAB3_STEPS.length - 1, i + 1))}
                className="px-3 py-1.5 rounded-md bg-[#191714] hover:bg-[#C82337] text-xs font-mono text-[#FDFBF6] disabled:opacity-40 transition-colors"
              >
                Next Step →
              </button>
            </div>
          </div>
        </div>
      </section>

      <ModuleFooter currentPath="/projectile" />
    </div>
  );
}
