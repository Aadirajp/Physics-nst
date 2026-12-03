import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  RotateCw,
  ArrowRight,
  ChevronRight,
} from 'lucide-react';
import ModuleHeader from '../components/ModuleHeader';
import ModuleFooter from '../components/ModuleFooter';

const COMPARISON_CARDS = [
  {
    id: 'transparency',
    num: '01',
    topic: 'Transparency',
    blackBoxTitle: 'Black-Box Tool (GUI)',
    blackBoxBody:
      'You click "Simulate" and read an output plot, while the solver math and assumptions stay buried behind proprietary menus.',
    codeTitle: 'Coding a Simulation',
    codeBody:
      'You see inside the black box. Every physics law, unit conversion, and formula sits right in front of you in plain Python.',
  },
  {
    id: 'control',
    num: '02',
    topic: 'Equation & Parameter Control',
    blackBoxTitle: 'Black-Box Tool (GUI)',
    blackBoxBody:
      'Restricted to whichever sliders, dropdowns, and preset physical models the software vendor decided to expose.',
    codeTitle: 'Coding a Simulation',
    codeBody:
      'Full control over equations & parameters: swap gravity g for Mars, adjust θ, or modify the equation in one line.',
  },
  {
    id: 'cost',
    num: '03',
    topic: 'Cost & Access',
    blackBoxTitle: 'MATLAB / COMSOL',
    blackBoxBody:
      'Expensive commercial licenses, institutional dongles, and paywalled toolboxes that lock you out after graduation.',
    codeTitle: 'Free & Open-Source Stack',
    codeBody:
      'Python + NumPy + Matplotlib are 100% free and open-source—run anywhere on your laptop, lab PC, or notebook.',
  },
  {
    id: 'skills',
    num: '04',
    topic: 'Transferable Skills',
    blackBoxTitle: 'Single-App Menu Habits',
    blackBoxBody:
      'Memorizing where buttons live inside one vendor tool rarely carries over to other engineering or software work.',
    codeTitle: 'Universal Scientific Fluency',
    codeBody:
      'Vectorized NumPy arrays and Matplotlib plotting transfer directly to data science, AI, robotics, and research.',
  },
  {
    id: 'reproducible',
    num: '05',
    topic: 'Reproducibility',
    blackBoxTitle: 'Click-History Amnesia',
    blackBoxBody:
      'Hard to audit if someone checked a hidden box or changed a menu setting three weeks ago.',
    codeTitle: 'Reproducible Notebooks',
    codeBody:
      'Your .py script or Jupyter notebook is an exact, inspectable recipe. Anyone running it gets identical numbers.',
  },
];

const PIPELINE_STAGES = [
  {
    id: 0,
    label: 'Physics Equation',
    badge: 'Stage 01 · Mathematical Law',
    summary:
      'Begin with a continuous law from kinematics—for example, vertical height under constant gravity.',
    code: 'y(t) = u·t − ½·g·t²   (u = 20 m/s, g = 9.8 m/s²)',
    visualType: 'equation',
  },
  {
    id: 1,
    label: 'Discretize Time t',
    badge: 'Stage 02 · Sampling Grid',
    summary:
      'Computers cannot store infinitely many real instants. Divide [0, 4] s into 41 evenly spaced snapshots (Δt = 0.1 s).',
    code: 't = np.linspace(0, 4, 41)  # [0.0, 0.1, 0.2, ..., 4.0]',
    visualType: 'time',
  },
  {
    id: 2,
    label: 'NumPy Computation',
    badge: 'Stage 03 · Vectorized Math',
    summary:
      'Evaluate the formula across all 41 time instants simultaneously—no Python for-loop required.',
    code: 'y = u * t - 0.5 * g * t**2  # 41 heights computed at once',
    visualType: 'numpy',
  },
  {
    id: 3,
    label: 'Matplotlib Visualization',
    badge: 'Stage 04 · Plot & Animate',
    summary:
      'Turn raw numerical arrays into a labeled graph or a frame-by-frame FuncAnimation.',
    code: 'plt.plot(t, y); plt.xlabel("t (s)"); plt.ylabel("y (m)"); plt.show()',
    visualType: 'plot',
  },
];

export default function MissionBriefPage() {
  const [flippedCards, setFlippedCards] = useState({});
  const [activeStage, setActiveStage] = useState(0);

  const toggleCard = (id) => {
    setFlippedCards((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const flipAllToCode = () => {
    const next = {};
    COMPARISON_CARDS.forEach((c) => {
      next[c.id] = true;
    });
    setFlippedCards(next);
  };

  const resetCards = () => setFlippedCards({});
  const currentStage = PIPELINE_STAGES[activeStage];

  return (
    <div className="space-y-12">
      <ModuleHeader
        step="01"
        title="Mission Brief & Physics Simulation Basics"
        subtitle="Zero prior NumPy or Matplotlib knowledge assumed. In 20 minutes, we build from the core idea of a simulation to decoding every line of the Lab 3 animated projectile script."
        minutes={3}
      />

      {/* Section 1: What Is Physics Simulation? */}
      <section>
        <div className="flex items-baseline justify-between mb-4">
          <h2 className="text-lg font-semibold tracking-tight text-[#191714]">
            What Is a Physics Simulation?
          </h2>
          <span className="font-mono text-xs text-[#7A7164]">Experiment vs. Code</span>
        </div>

        <div className="bg-[#FDFBF6] border border-[#DDD5C5] rounded-lg overflow-hidden shadow-[0_1px_2px_rgba(25,23,20,0.04)] grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#DDD5C5]">
          <div className="p-6">
            <div className="font-mono text-[11px] uppercase tracking-wider text-[#7A7164] mb-1">
              Physical Experiment
            </div>
            <h3 className="text-base font-semibold text-[#191714] mb-3">
              Measuring Reality with Hardware
            </h3>
            <ul className="space-y-2.5 text-sm text-[#5E574D] leading-relaxed">
              <li>Launch a physical ball and track motion using a stopwatch and meter stick.</li>
              <li>Changing gravity or repeating 200 clean trials takes physical setup and time.</li>
              <li>Air currents and reaction delay introduce measurement noise.</li>
            </ul>
          </div>

          <div className="p-6 bg-[#EFE9DC]/45">
            <div className="font-mono text-[11px] uppercase tracking-wider text-[#0F766E] mb-1">
              Physics Simulation
            </div>
            <h3 className="text-base font-semibold text-[#191714] mb-3">
              Solving Physics Equations with Code
            </h3>
            <ul className="space-y-2.5 text-sm text-[#191714] leading-relaxed">
              <li>
                Express the law in Python (<code className="text-xs bg-[#E8E1D3] px-1.5 py-0.5 rounded">y = u*t - 0.5*g*t**2</code>).
              </li>
              <li>Sweep angles (30°, 45°, 60°) or swap gravity in milliseconds.</li>
              <li>Validate computed trajectories directly against analytical formulas.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Section 2: Interactive Flip Cards */}
      <section>
        <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-[#191714]">
              Coding a Simulation vs. Clicking a Black-Box Tool
            </h2>
            <p className="text-xs text-[#5E574D] mt-0.5">
              Click any card to flip between the black-box limitation and the open-code advantage.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={flipAllToCode}
              className="px-3 py-1.5 rounded-md bg-[#FDFBF6] border border-[#DDD5C5] hover:border-[#0F766E] text-xs font-mono font-medium text-[#0F766E] transition-colors"
            >
              Flip All → Code
            </button>
            <button
              type="button"
              onClick={resetCards}
              className="px-3 py-1.5 rounded-md bg-[#FDFBF6] border border-[#DDD5C5] hover:border-[#B8AC96] text-xs font-mono text-[#5E574D] transition-colors"
            >
              Reset
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {COMPARISON_CARDS.map((card) => {
            const isFlipped = !!flippedCards[card.id];
            return (
              <motion.button
                key={card.id}
                type="button"
                onClick={() => toggleCard(card.id)}
                whileTap={{ scale: 0.985 }}
                className={`text-left rounded-lg border p-5 transition-colors flex flex-col justify-between min-h-[188px] shadow-[0_1px_2px_rgba(25,23,20,0.03)] ${
                  isFlipped
                    ? 'bg-[#ECFDF5]/65 border-[#0F766E]/45'
                    : 'bg-[#FDFBF6] border-[#DDD5C5] hover:border-[#C82337]/60'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="font-mono text-xs text-[#5E574D]">
                      <span className="text-[#9A8F7E] mr-1.5">{card.num}</span>
                      {card.topic}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] font-mono font-semibold px-2 py-0.5 rounded border ${
                        isFlipped
                          ? 'border-[#0F766E]/35 text-[#0F766E] bg-[#0F766E]/10'
                          : 'border-[#C82337]/30 text-[#C82337] bg-[#C82337]/8'
                      }`}
                    >
                      <RotateCw className="w-2.5 h-2.5" />
                      {isFlipped ? 'CODE' : 'BLACK-BOX'}
                    </span>
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={isFlipped ? 'code' : 'blackbox'}
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -5 }}
                      transition={{ duration: 0.15 }}
                    >
                      <h3 className="text-sm font-semibold text-[#191714] mb-1.5">
                        {isFlipped ? card.codeTitle : card.blackBoxTitle}
                      </h3>
                      <p className="text-xs sm:text-[13px] text-[#5E574D] leading-relaxed">
                        {isFlipped ? card.codeBody : card.blackBoxBody}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="mt-4 pt-2.5 border-t border-[#E8E1D3] text-[11px] font-mono text-[#7A7164]">
                  Click to view {isFlipped ? 'black-box contrast' : 'coding advantage'}
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* Section 3: 4-Stage Pipeline Stepper */}
      <section className="bg-[#FDFBF6] border border-[#DDD5C5] rounded-lg p-5 sm:p-6 shadow-[0_1px_2px_rgba(25,23,20,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-[#191714]">
              The 4-Stage Simulation Pipeline
            </h2>
            <p className="text-xs text-[#5E574D] mt-0.5">
              Every computational physics script moves through these four stages in order.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveStage((s) => (s + 1) % PIPELINE_STAGES.length)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#191714] hover:bg-[#C82337] text-xs font-semibold text-[#FDFBF6] transition-colors"
          >
            <span>Advance Stage</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Stepper Tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 mb-6">
          {PIPELINE_STAGES.map((stage, idx) => {
            const active = idx === activeStage;
            const completed = idx < activeStage;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => setActiveStage(idx)}
                className={`text-left px-3.5 py-3 rounded-md border transition-all ${
                  active
                    ? 'bg-[#191714] border-[#191714] text-[#FDFBF6]'
                    : completed
                    ? 'bg-[#EFE9DC] border-[#0F766E]/40 text-[#191714]'
                    : 'bg-[#F6F2E9] border-[#DDD5C5] text-[#5E574D] hover:border-[#B8AC96]'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-mono mb-1">
                  <span
                    className={
                      active ? 'text-[#F87171]' : completed ? 'text-[#0F766E]' : 'text-[#9A8F7E]'
                    }
                  >
                    0{idx + 1}
                  </span>
                  {idx < 3 && (
                    <ArrowRight
                      className={`w-3 h-3 hidden sm:block ${
                        active ? 'text-[#A8A29E]' : 'text-[#B8AC96]'
                      }`}
                    />
                  )}
                </div>
                <div className="text-xs sm:text-sm font-semibold">{stage.label}</div>
              </button>
            );
          })}
        </div>

        {/* Active Stage Detail */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStage.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
            className="bg-[#F6F2E9] border border-[#DDD5C5] rounded-lg p-5 grid grid-cols-1 lg:grid-cols-2 gap-6 items-center"
          >
            <div>
              <div className="text-xs font-mono text-[#C82337] font-medium mb-1">
                {currentStage.badge}
              </div>
              <h3 className="text-lg font-semibold text-[#191714] mb-2">{currentStage.label}</h3>
              <p className="text-sm text-[#5E574D] leading-relaxed mb-4">{currentStage.summary}</p>
              <pre className="bg-[#181614] border border-[#2E2A25] rounded-md px-3.5 py-2.5 text-xs font-mono text-[#F5F2EB] overflow-x-auto">
                <code>{currentStage.code}</code>
              </pre>
            </div>

            <div className="bg-[#FDFBF6] border border-[#DDD5C5] rounded-md p-4 min-h-[152px] flex flex-col justify-center">
              {currentStage.visualType === 'equation' && (
                <div className="text-center space-y-2">
                  <div className="text-[11px] font-mono text-[#7A7164] uppercase">
                    Continuous Law
                  </div>
                  <div className="text-xl font-mono font-semibold text-[#191714]">
                    y(t) = u·t − ½·g·t²
                  </div>
                  <div className="text-xs font-mono text-[#5E574D]">
                    Defined for every real t ∈ [0, 4] s
                  </div>
                </div>
              )}

              {currentStage.visualType === 'time' && (
                <div>
                  <div className="text-xs font-mono text-[#5E574D] mb-2.5">
                    41 Discrete Time Bins (Δt = 0.1 s)
                  </div>
                  <div className="flex flex-wrap gap-1.5 font-mono text-xs">
                    {['0.0', '0.1', '0.2', '0.3', '0.4', '···', '3.9', '4.0'].map((val, i) => (
                      <span
                        key={i}
                        className="px-2 py-1 rounded bg-[#F6F2E9] border border-[#C82337]/35 text-[#191714]"
                      >
                        {val}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {currentStage.visualType === 'numpy' && (
                <div className="space-y-2 font-mono text-xs">
                  <div className="flex items-center justify-between text-[#7A7164]">
                    <span>t array</span>
                    <span>→ element-wise →</span>
                    <span className="text-[#0F766E] font-medium">y array</span>
                  </div>
                  {[
                    { t: '0.0', y: '0.00' },
                    { t: '0.1', y: '1.95' },
                    { t: '2.0', y: '20.40' },
                    { t: '4.0', y: '1.60' },
                  ].map((row) => (
                    <div
                      key={row.t}
                      className="flex items-center justify-between px-3 py-1.5 rounded bg-[#F6F2E9] border border-[#E5DEC9]"
                    >
                      <span className="text-[#5E574D]">t = {row.t}</span>
                      <span className="text-[#0F766E] font-semibold">y = {row.y} m</span>
                    </div>
                  ))}
                </div>
              )}

              {currentStage.visualType === 'plot' && (
                <svg viewBox="0 0 260 110" className="w-full h-28">
                  <line x1="25" y1="95" x2="245" y2="95" stroke="#CBBFA9" strokeWidth="1.5" />
                  <line x1="25" y1="10" x2="25" y2="95" stroke="#CBBFA9" strokeWidth="1.5" />
                  <path
                    d="M 25 93 Q 135 -10 245 88"
                    fill="none"
                    stroke="#0F766E"
                    strokeWidth="2.5"
                  />
                  <circle cx="135" cy="40" r="4" fill="#C82337" />
                  <text x="142" y="37" fill="#191714" fontSize="9" fontFamily="JetBrains Mono">
                    Peak (t≈2.04s)
                  </text>
                  <text x="205" y="106" fill="#7A7164" fontSize="8" fontFamily="JetBrains Mono">
                    t (s)
                  </text>
                </svg>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </section>

      <ModuleFooter currentPath="/" />
    </div>
  );
}
