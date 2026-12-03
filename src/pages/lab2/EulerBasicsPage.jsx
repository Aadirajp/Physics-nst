import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, CheckCircle2, ChevronRight } from 'lucide-react';
import ModuleHeader from '../../components/ModuleHeader';
import ModuleFooter from '../../components/ModuleFooter';

const DERIVATION_STEPS = [
  {
    id: 0,
    badge: 'Step 01 · Position Update',
    title: 'From dx/dt = v to Finite Difference',
    math: 'dx/dt = v   →   (x₂ − x₁) / Δt ≈ v₁   →   xₙ₊₁ = xₙ + vₙ · Δt',
    detail:
      'Replace the instantaneous derivative dx/dt with a small finite step Δt. Multiply both sides by Δt and solve for the next position xₙ₊₁.',
  },
  {
    id: 1,
    badge: 'Step 02 · Velocity Update',
    title: 'Apply the Same Approximation to dv/dt = a',
    math: 'dv/dt = a   →   (v₂ − v₁) / Δt ≈ a₁   →   vₙ₊₁ = vₙ + aₙ · Δt',
    detail:
      'Acceleration tells velocity how much to change over Δt. For constant acceleration a, v grows linearly each step.',
  },
  {
    id: 2,
    badge: 'Step 03 · Time Update & Critical Order',
    title: 'Forward Euler Update Sequence',
    math: 'xₙ₊₁ = xₙ + vₙ·Δt   |   vₙ₊₁ = vₙ + aₙ·Δt   |   tₙ₊₁ = tₙ + Δt',
    detail:
      'Always use the current velocity vₙ to update x BEFORE updating v! Using the already-updated vₙ₊₁ switches the algorithm to semi-implicit Euler.',
  },
];

const HAND_TRACE = [
  {
    step: 0,
    t: 0.0,
    xEuler: 0.0,
    vEuler: 0.0,
    xExact: 0.0,
    vExact: 0.0,
    calcNote: 'Initial state before the loop runs: x₀ = 0 m, v₀ = 0 m/s.',
  },
  {
    step: 1,
    t: 0.1,
    xEuler: 0.0,
    vEuler: 0.2,
    xExact: 0.01,
    vExact: 0.2,
    calcNote: 'x₁ = 0 + (0)(0.1) = 0.00 m  |  v₁ = 0 + (2)(0.1) = 0.20 m/s',
  },
  {
    step: 2,
    t: 0.2,
    xEuler: 0.02,
    vEuler: 0.4,
    xExact: 0.04,
    vExact: 0.4,
    calcNote: 'x₂ = 0 + (0.2)(0.1) = 0.02 m  |  v₂ = 0.2 + (2)(0.1) = 0.40 m/s',
  },
  {
    step: 3,
    t: 0.3,
    xEuler: 0.06,
    vEuler: 0.6,
    xExact: 0.09,
    vExact: 0.6,
    calcNote: 'x₃ = 0.02 + (0.4)(0.1) = 0.06 m  |  v₃ = 0.4 + (2)(0.1) = 0.60 m/s',
  },
];

export default function EulerBasicsPage() {
  const [derivIdx, setDerivIdx] = useState(0);
  const [traceStep, setTraceStep] = useState(3);
  const [wrongOrder, setWrongOrder] = useState(false);

  const activeDeriv = DERIVATION_STEPS[derivIdx];
  const activeTrace = HAND_TRACE[traceStep];
  const posError = Math.abs(activeTrace.xExact - activeTrace.xEuler);
  const velError = Math.abs(activeTrace.vExact - activeTrace.vEuler);

  return (
    <div className="space-y-10">
      <ModuleHeader
        labLabel="Lab 2"
        step="01"
        title="Euler Method: Differential Equations to Numerical Updates"
        subtitle="Lab 2 covers three pillars: Forward Euler integration vs. exact solutions, Jerk (the third derivative), and 1D Elastic Collisions. Start here by stepping through Euler by hand."
        minutes={4}
      />

      {/* Section 1: Lab 2 Roadmap (Slide 1) */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            num: '01',
            title: 'Euler Method',
            desc: 'Turn dx/dt = v and dv/dt = a into discrete step-by-step updates and measure numerical error.',
          },
          {
            num: '02',
            title: 'Jerk & Derivatives',
            desc: 'Explore j = da/dt (m/s³) on cubic motion x(t) = t³ using 2×2 Matplotlib subplot grids.',
          },
          {
            num: '03',
            title: '1D Elastic Collision',
            desc: 'Simulate momentum & energy conservation with discrete contact checks and Circle patch animations.',
          },
        ].map((item) => (
          <div
            key={item.num}
            className="bg-[#FDFBF6] border border-[#DDD5C5] rounded-lg p-5 shadow-[0_1px_2px_rgba(25,23,20,0.04)]"
          >
            <div className="font-mono text-xs text-[#C82337] font-semibold mb-1">
              PART {item.num}
            </div>
            <h2 className="text-base font-semibold text-[#191714] mb-1.5">{item.title}</h2>
            <p className="text-xs sm:text-[13px] text-[#5E574D] leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </section>

      {/* Section 2: Finite Difference Derivation Stepper (Slide 2) */}
      <section className="bg-[#FDFBF6] border border-[#DDD5C5] rounded-lg p-5 sm:p-6 shadow-[0_1px_2px_rgba(25,23,20,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-[#191714]">
              From Differential Equations to Numerical Updates
            </h2>
            <p className="text-xs text-[#5E574D] mt-0.5">
              Step through how calculus derivatives become Forward Euler update equations.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setDerivIdx((i) => (i + 1) % DERIVATION_STEPS.length)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#191714] hover:bg-[#C82337] text-xs font-semibold text-[#FDFBF6] transition-colors"
          >
            <span>Next Step</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-5">
          {DERIVATION_STEPS.map((st, idx) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setDerivIdx(idx)}
              className={`text-left px-3.5 py-3 rounded-md border transition-colors ${
                derivIdx === idx
                  ? 'bg-[#191714] border-[#191714] text-[#FDFBF6]'
                  : 'bg-[#F6F2E9] border-[#DDD5C5] text-[#5E574D] hover:border-[#B8AC96]'
              }`}
            >
              <div
                className={`text-[11px] font-mono mb-0.5 ${
                  derivIdx === idx ? 'text-[#F87171]' : 'text-[#9A8F7E]'
                }`}
              >
                0{idx + 1}
              </div>
              <div className="text-xs sm:text-sm font-semibold">{st.title}</div>
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeDeriv.id}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.15 }}
            className="bg-[#F6F2E9] border border-[#DDD5C5] rounded-lg p-5 space-y-3"
          >
            <div className="text-xs font-mono font-semibold text-[#0F766E]">{activeDeriv.badge}</div>
            <div className="bg-[#181614] border border-[#2E2A25] rounded-md px-4 py-3 font-mono text-xs sm:text-sm text-[#F5F2EB] overflow-x-auto">
              {activeDeriv.math}
            </div>
            <p className="text-sm text-[#5E574D] leading-relaxed">{activeDeriv.detail}</p>
          </motion.div>
        </AnimatePresence>
      </section>

      {/* Section 3: Analytical Baseline + First Three Updates by Hand (Slides 3 & 6) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Analytical Solution Reference */}
        <div className="lg:col-span-5 bg-[#FDFBF6] border border-[#DDD5C5] rounded-lg p-5 sm:p-6 shadow-[0_1px_2px_rgba(25,23,20,0.04)] flex flex-col justify-between">
          <div>
            <div className="text-xs font-mono text-[#0F766E] uppercase font-semibold mb-1">
              Exact Analytical Baseline
            </div>
            <h2 className="text-lg font-semibold text-[#191714] mb-3">
              Constant Acceleration (a = 2 m/s²)
            </h2>

            <div className="bg-[#F6F2E9] border border-[#DDD5C5] rounded-md p-4 font-mono text-xs sm:text-sm space-y-2 text-[#191714] mb-4">
              <div>v(t) = v₀ + a·t</div>
              <div>x(t) = x₀ + v₀·t + ½·a·t²</div>
              <div className="pt-2 border-t border-[#DDD5C5] text-[#5E574D]">
                With x₀ = 0, v₀ = 0, a = 2 m/s²:
              </div>
              <div className="text-[#0F766E] font-semibold">
                v(t) = 2t &nbsp;&nbsp;|&nbsp;&nbsp; x(t) = t²
              </div>
              <div className="text-xs text-[#5E574D]">At t = 5 s: x = 25 m and v = 10 m/s</div>
            </div>
          </div>

          {/* Update Order Trap Interactive Toggle */}
          <div className="bg-[#F6F2E9] border border-[#DDD5C5] rounded-md p-4">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-mono font-semibold text-[#191714]">
                CODE ORDER CHECK
              </span>
              <button
                type="button"
                onClick={() => setWrongOrder((w) => !w)}
                className={`px-2.5 py-1 rounded font-mono text-[11px] border transition-colors ${
                  wrongOrder
                    ? 'bg-[#FEF2F2] border-[#C82337] text-[#C82337]'
                    : 'bg-[#ECFDF5] border-[#0F766E] text-[#0F766E]'
                }`}
              >
                {wrongOrder ? 'Showing Buggy Order' : 'Test Swapped Order'}
              </button>
            </div>
            <pre className="bg-[#181614] rounded px-3 py-2.5 font-mono text-xs text-[#F5F2EB] overflow-x-auto">
              <code>
                {wrongOrder
                  ? `v = v + a * dt  # BUG: updates v first!\nx = x + v * dt  # uses v_{n+1}, NOT Forward Euler`
                  : `x = x + v * dt  # RIGHT: uses current v_n first\nv = v + a * dt\nt = t + dt`}
              </code>
            </pre>
            <div className="mt-2 text-xs text-[#5E574D] flex items-start gap-1.5">
              {wrongOrder ? (
                <>
                  <AlertTriangle className="w-3.5 h-3.5 text-[#C82337] shrink-0 mt-0.5" />
                  <span>
                    Updating <code className="font-mono">v</code> first gives{' '}
                    <code className="font-mono text-[#C82337]">x₁ = 0.02</code> instead of{' '}
                    <code className="font-mono">0.00</code>—breaking Forward Euler!
                  </span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#0F766E] shrink-0 mt-0.5" />
                  <span>
                    Forward Euler always updates <code className="font-mono">x</code> using{' '}
                    <code className="font-mono">vₙ</code> before incrementing{' '}
                    <code className="font-mono">v</code>.
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* First Three Updates by Hand (Slide 6) */}
        <div className="lg:col-span-7 bg-[#FDFBF6] border border-[#DDD5C5] rounded-lg p-5 sm:p-6 shadow-[0_1px_2px_rgba(25,23,20,0.04)]">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-lg font-semibold text-[#191714]">
                First Three Updates by Hand (Δt = 0.1 s, a = 2 m/s²)
              </h2>
              <p className="text-xs text-[#5E574D] mt-0.5">
                Click any time step to trace the exact hand arithmetic and numerical error.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2 mb-4">
            {HAND_TRACE.map((row) => (
              <button
                key={row.step}
                type="button"
                onClick={() => setTraceStep(row.step)}
                className={`py-2 px-3 rounded-md border font-mono text-xs transition-colors ${
                  traceStep === row.step
                    ? 'bg-[#191714] border-[#191714] text-[#FDFBF6] font-semibold'
                    : 'bg-[#F6F2E9] border-[#DDD5C5] text-[#5E574D] hover:text-[#191714]'
                }`}
              >
                t = {row.t.toFixed(1)} s
              </button>
            ))}
          </div>

          {/* Trace Table */}
          <div className="border border-[#DDD5C5] rounded-md overflow-hidden mb-4">
            <table className="w-full text-left font-mono text-xs tabular-nums">
              <thead className="bg-[#EFE9DC] border-b border-[#DDD5C5] text-[#5E574D]">
                <tr>
                  <th className="py-2.5 px-3">t (s)</th>
                  <th className="py-2.5 px-3">x_Euler (m)</th>
                  <th className="py-2.5 px-3">x_exact (m)</th>
                  <th className="py-2.5 px-3">v_Euler (m/s)</th>
                  <th className="py-2.5 px-3">v_exact (m/s)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5DEC9]">
                {HAND_TRACE.map((row) => {
                  const isSelected = row.step === traceStep;
                  return (
                    <tr
                      key={row.step}
                      onClick={() => setTraceStep(row.step)}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-[#FEF2F2]/70 font-semibold' : 'bg-[#FDFBF6] hover:bg-[#F6F2E9]'
                      }`}
                    >
                      <td className="py-2 px-3 text-[#191714]">{row.t.toFixed(1)}</td>
                      <td className="py-2 px-3 text-[#C82337]">{row.xEuler.toFixed(2)}</td>
                      <td className="py-2 px-3 text-[#0F766E]">{row.xExact.toFixed(2)}</td>
                      <td className="py-2 px-3 text-[#191714]">{row.vEuler.toFixed(1)}</td>
                      <td className="py-2 px-3 text-[#0F766E]">{row.vExact.toFixed(1)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Selected Step Error Analysis */}
          <div className="bg-[#F6F2E9] border border-[#DDD5C5] rounded-md p-4 space-y-2.5">
            <div className="font-mono text-xs text-[#191714]">{activeTrace.calcNote}</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#E5DEC9] font-mono text-xs">
              <div className="bg-[#FDFBF6] border border-[#DDD5C5] rounded px-3 py-2">
                <div className="text-[10px] text-[#7A7164] uppercase">Position Error</div>
                <div className="text-[#C82337] font-semibold mt-0.5">
                  |{activeTrace.xExact.toFixed(2)} − {activeTrace.xEuler.toFixed(2)}| ={' '}
                  {posError.toFixed(2)} m
                </div>
              </div>
              <div className="bg-[#FDFBF6] border border-[#DDD5C5] rounded px-3 py-2">
                <div className="text-[10px] text-[#7A7164] uppercase">Velocity Error</div>
                <div className="text-[#0F766E] font-semibold mt-0.5">
                  |{activeTrace.vExact.toFixed(1)} − {activeTrace.vEuler.toFixed(1)}| ={' '}
                  {velError.toFixed(1)} m/s
                </div>
              </div>
            </div>
            <p className="text-xs text-[#5E574D]">
              Why is velocity error <strong>0 m/s</strong> while position lags? Because acceleration{' '}
              <code className="font-mono">a = 2</code> is constant, so <code className="font-mono">v(t) = 2t</code> is linear (zero curvature), whereas <code className="font-mono">x(t) = t²</code> curves upward!
            </p>
          </div>
        </div>
      </section>

      <ModuleFooter currentPath="/lab2" />
    </div>
  );
}
