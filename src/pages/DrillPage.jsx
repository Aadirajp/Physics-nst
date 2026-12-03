import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  RotateCcw,
  Timer,
  AlertTriangle,
  Award,
} from 'lucide-react';
import ModuleHeader from '../components/ModuleHeader';
import ModuleFooter from '../components/ModuleFooter';

const VALIDATION_CHECKS = [
  {
    id: 'origin',
    title: 'x(0) = 0 and y(0) = 0',
    codeCheck: 'x_points[0] == 0.0 and y_points[0] == 0.0',
    computedProof: 't[0] = 0.00 s → x = 0.00 m, y = 0.00 m',
    why: 'Confirms the projectile starts cleanly at the launch origin at t = 0.',
  },
  {
    id: 'landing',
    title: 'y(T) ≈ 0 (Ground Impact)',
    codeCheck: 'abs(y_points[-1]) < 1e-12',
    computedProof: 't[199] = 2.883 s → y = 0.0000 m (within float precision)',
    why: 'Verifies flight time T = 2*uy/g lands the ball back on y = 0.',
  },
  {
    id: 'range',
    title: 'Final x matches analytical Range R',
    codeCheck: 'abs(x_points[-1] - R) < 1e-12',
    computedProof: 'x[199] = 40.7747 m == R = ux * T = 40.7747 m (at u=20, θ=45°)',
    why: 'Proves the discrete array endpoint matches the analytical Range formula.',
  },
  {
    id: 'peak_sign',
    title: 'vy changes sign (+ → 0 → −) at peak H',
    codeCheck: 'vy_points[0] > 0, vy(T/2) == 0, vy_points[-1] < 0',
    computedProof: 't=0: +14.14 m/s → t=T/2: 0.00 m/s → t=T: −14.14 m/s',
    why: 'Confirms upward ascent slows under gravity, stops vertically at H, then falls.',
  },
];

const QUIZ_QUESTIONS = [
  {
    id: 1,
    category: 'Simulation Concepts',
    question:
      'What is the biggest technical advantage of coding a Python simulation over clicking a proprietary black-box GUI tool?',
    options: [
      'It removes all physics equations so you never need formulas',
      'You see inside the black box with full control over equations, parameters, and reproducible scripts',
      'It always runs slower so you can watch every CPU cycle',
      'It forces you to use paid MATLAB/COMSOL licenses',
    ],
    correctIndex: 1,
    explanation:
      'Coding a simulation gives full transparency inside the math, complete parameter/equation control, zero license cost, transferable skills, and reproducible notebooks.',
  },
  {
    id: 2,
    category: 'NumPy & Discretization',
    question:
      'You write `t = np.linspace(0, 4, 41)`. What is the exact time step Δt between consecutive samples?',
    options: [
      '4 / 41 ≈ 0.0976 s',
      '0.1 s, because Δt = (4 - 0) / (41 - 1)',
      '0.4 s, because stop / 10 = 0.4',
      '41 s, because num is the step size',
    ],
    correctIndex: 1,
    explanation:
      'np.linspace(start, stop, num) places `num` points across `num - 1` intervals: (4 - 0) / (41 - 1) = 4 / 40 = 0.1 s.',
  },
  {
    id: 3,
    category: 'NumPy & Discretization',
    question:
      'In Lab 3, why MUST you write `theta = np.radians(theta_deg)` before calling `np.cos(theta)` and `np.sin(theta)`?',
    options: [
      'NumPy arrays only accept integers unless converted with np.radians()',
      'np.cos() and np.sin() expect angles in radians, not degrees',
      'np.radians() multiplies the angle by gravity g = 9.81',
      'Matplotlib throws a SyntaxError if degrees are passed to NumPy',
    ],
    correctIndex: 1,
    explanation:
      'Trigonometric functions in NumPy take radians. Passing 60 directly computes cos(60 rad) ≈ -0.9524 instead of cos(60°) = 0.5.',
  },
  {
    id: 4,
    category: 'Physics Formulas',
    question:
      'For a projectile launched at speed u and angle θ (with ux = u·cosθ, uy = u·sinθ), which set of analytical formulas is correct?',
    options: [
      'T = uy / g,  H = uy² / g,  R = uy * T',
      'T = 2 * uy / g,  H = (uy**2) / (2 * g),  R = ux * T',
      'T = 2 * ux / g,  H = (ux**2) / (2 * g),  R = uy * T',
      'T = u / g,  H = 0.5 * g * T,  R = u * T',
    ],
    correctIndex: 1,
    explanation:
      'Vertical motion determines flight time T = 2·uy/g and peak H = uy²/(2g). Horizontal motion has zero acceleration, so R = ux·T.',
  },
  {
    id: 5,
    category: 'Physics Formulas',
    question:
      'At u = 20 m/s and g = 9.81 m/s², what happens when you compare launch angles 30°, 45°, and 60°?',
    options: [
      '60° travels farthest because it stays in the air longest',
      '30° and 60° share the exact same range (35.31 m), while 45° gives maximum range (40.77 m)',
      '30° and 45° share the exact same range (35.31 m)',
      'All three angles have the exact same peak height H',
    ],
    correctIndex: 1,
    explanation:
      'Complementary angles (θ and 90° − θ, like 30° and 60°) yield equal range R = 35.31 m; 45° maximizes sin(2θ) = 1 for R = 40.77 m.',
  },
  {
    id: 6,
    category: 'NumPy & Discretization',
    question:
      'Given `x = np.array([1, 2, 3, 4, 5])`, how do you compute `x² + 2x + 1` in NumPy without a for-loop?',
    options: [
      'y = x^2 + 2*x + 1',
      'y = x**2 + 2*x + 1',
      'y = np.loop(x, 2)',
      'You cannot do polynomial math without a Python for-loop',
    ],
    correctIndex: 1,
    explanation:
      'Python/NumPy uses `**` for exponentiation (never `^`, which is bitwise XOR), and evaluates `x**2 + 2*x + 1` element-wise across the array.',
  },
  {
    id: 7,
    category: 'Matplotlib & Animation Traps',
    question:
      'Why does the script write `trail_line, = ax.plot([], [])` with a trailing comma before `=`?',
    options: [
      'It creates a tuple of two empty graphs',
      'ax.plot() returns a 1-element list [Line2D]; the comma unpacks the Line2D object so .set_data() works',
      'Without the comma, Matplotlib hides the legend',
      'It tells FuncAnimation to run with blit=True',
    ],
    correctIndex: 1,
    explanation:
      'ax.plot() returns a list containing the Line2D artist. Without trailing-comma unpacking, `trail_line` would be a list and `trail_line.set_data(...)` crashes with AttributeError.',
  },
  {
    id: 8,
    category: 'Matplotlib & Animation Traps',
    question:
      'Inside `update(frame)`, how do you move and resize the velocity arrow `quiver_vy`, and what is the `0.3` factor for?',
    options: [
      'set_data() moves it; 0.3 represents air resistance',
      'set_offsets([x, y]) moves its tail to the ball; set_UVC(0, vy * 0.3) updates its arrow vector with 0.3 visual scaling',
      'set_UVC([x, y]) moves its tail; 0.3 converts m/s into km/h',
      'set_xlim() resizes the arrow; 0.3 is gravity on Mars',
    ],
    correctIndex: 1,
    explanation:
      'For quiver artists, `set_offsets([x, y])` sets the arrow base position, `set_UVC(U, V)` updates vector components, and `0.3` scales arrow lengths visually without changing telemetry.',
  },
  {
    id: 9,
    category: 'Matplotlib & Animation Traps',
    question:
      'Why do we slice `x_points[:frame + 1]` and place the HUD using `ax.text(0.02, 0.96, "", transform=ax.transAxes)`?',
    options: [
      '[:frame + 1] includes the current frame (since Python slicing excludes the end index), and transAxes pins text to normalized 0..1 axes corners',
      '[:frame + 1] skips frame 0, and transAxes converts meters into pixels',
      '[:frame + 1] reverses the array, and transAxes rotates the y-axis label',
      'Both are optional formatting comments ignored by Python',
    ],
    correctIndex: 0,
    explanation:
      'Python slicing stops before the end index, so [:frame + 1] ensures frame 0 plots index 0. `transform=ax.transAxes` keeps the HUD pinned top-left regardless of meter limits.',
  },
  {
    id: 10,
    category: 'Matplotlib & Animation Traps',
    question:
      'In `animation.FuncAnimation(fig, update, frames=len(t), interval=25, blit=False, repeat=True)` with 200 frames, what does `interval=25` control?',
    options: [
      'The physical flight duration T is forced to 25 seconds',
      'The time step Δt between physics samples is 25 seconds',
      'Playback speed: 25 milliseconds between animation frames (~40 fps, 5 s total playback), independent of physical flight time T',
      'Only 25 frames out of 200 are drawn',
    ],
    correctIndex: 2,
    explanation:
      '`interval=25` sets screen playback delay to 25 ms per frame (200 × 25 ms = 5.0 s on screen), independent of the physical flight time T.',
  },
];

export default function DrillPage() {
  const [checkedIds, setCheckedIds] = useState({});
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [retryIds, setRetryIds] = useState(null);
  const [drillSeconds, setDrillSeconds] = useState(0);

  const activeQuestions = useMemo(() => {
    if (!retryIds) return QUIZ_QUESTIONS;
    return QUIZ_QUESTIONS.filter((q) => retryIds.includes(q.id));
  }, [retryIds]);

  const answeredCount = activeQuestions.filter((q) => selectedAnswers[q.id] !== undefined).length;
  const allActiveAnswered = answeredCount === activeQuestions.length;

  useEffect(() => {
    if (allActiveAnswered) return undefined;
    const id = setInterval(() => {
      setDrillSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [allActiveAnswered]);

  const toggleCheck = (id) => {
    setCheckedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const verifyAllChecks = () => {
    const all = {};
    VALIDATION_CHECKS.forEach((c) => {
      all[c.id] = true;
    });
    setCheckedIds(all);
  };

  const handleChooseOption = (qId, optIdx) => {
    if (selectedAnswers[qId] !== undefined) return;
    setSelectedAnswers((prev) => ({ ...prev, [qId]: optIdx }));
  };

  const correctCount = activeQuestions.filter(
    (q) => selectedAnswers[q.id] === q.correctIndex
  ).length;

  const missedQuestions = activeQuestions.filter(
    (q) => selectedAnswers[q.id] !== undefined && selectedAnswers[q.id] !== q.correctIndex
  );

  const categoryBreakdown = useMemo(() => {
    const groups = {};
    activeQuestions.forEach((q) => {
      if (!groups[q.category]) {
        groups[q.category] = { total: 0, correct: 0 };
      }
      groups[q.category].total += 1;
      if (selectedAnswers[q.id] === q.correctIndex) {
        groups[q.category].correct += 1;
      }
    });
    return Object.entries(groups);
  }, [activeQuestions, selectedAnswers]);

  const handleRetryMissed = () => {
    const missedIds = missedQuestions.map((q) => q.id);
    if (missedIds.length === 0) return;
    setRetryIds(missedIds);
    setSelectedAnswers((prev) => {
      const next = { ...prev };
      missedIds.forEach((id) => {
        delete next[id];
      });
      return next;
    });
    setDrillSeconds(0);
  };

  const handleResetFullQuiz = () => {
    setRetryIds(null);
    setSelectedAnswers({});
    setDrillSeconds(0);
  };

  const mins = String(Math.floor(drillSeconds / 60)).padStart(2, '0');
  const secs = String(drillSeconds % 60).padStart(2, '0');

  return (
    <div className="space-y-8">
      <ModuleHeader
        step="05"
        title="10-Question Exam Simulator & Validation Checklist"
        subtitle="Verify the four physics sanity invariants first, then complete the timed 10-question active-recall drill covering formulas, NumPy/Matplotlib calls, and animation traps."
        minutes={4}
      />

      {/* SECTION 1: VALIDATION CHECKLIST */}
      <section className="bg-[#FDFBF6] border border-[#DDD5C5] rounded-lg p-5 sm:p-6 shadow-[0_1px_2px_rgba(25,23,20,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-[#191714]">
              Simulation Validation Checklist
            </h2>
            <p className="text-xs text-[#5E574D] mt-0.5">
              Click each invariant to verify how the Lab 3 script proves its physics is correct.
            </p>
          </div>
          <button
            type="button"
            onClick={verifyAllChecks}
            className="px-3.5 py-1.5 rounded-md bg-[#0F766E] hover:bg-[#115E59] text-xs font-mono font-medium text-[#FDFBF6] transition-colors"
          >
            Verify All 4 Invariants
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {VALIDATION_CHECKS.map((item) => {
            const verified = Boolean(checkedIds[item.id]);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleCheck(item.id)}
                className={`text-left rounded-md border p-4 transition-colors ${
                  verified
                    ? 'bg-[#ECFDF5]/70 border-[#0F766E]/45'
                    : 'bg-[#F6F2E9] border-[#DDD5C5] hover:border-[#B8AC96]'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <span className="font-mono text-sm font-semibold text-[#191714]">
                    {item.title}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded font-mono text-[10px] font-semibold border shrink-0 ${
                      verified
                        ? 'border-[#0F766E]/40 text-[#0F766E] bg-[#0F766E]/10'
                        : 'border-[#CBBFA9] text-[#7A7164] bg-[#FDFBF6]'
                    }`}
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    {verified ? 'VERIFIED' : 'CHECK'}
                  </span>
                </div>
                <p className="text-xs text-[#5E574D] mb-2">{item.why}</p>
                {verified && (
                  <div className="bg-[#181614] border border-[#2E2A25] rounded px-3 py-2 font-mono text-[11px] space-y-1">
                    <div className="text-[#34D399]">{item.computedProof}</div>
                    <div className="text-[#9A8F7E]">{item.codeCheck}</div>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* SECTION 2: 10-QUESTION TIMED EXAM SIMULATOR */}
      <section className="space-y-4">
        <div className="bg-[#FDFBF6] border border-[#DDD5C5] rounded-lg p-5 flex flex-wrap items-center justify-between gap-4 shadow-[0_1px_2px_rgba(25,23,20,0.04)]">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-[#191714]">
              {retryIds
                ? `Retry Missed Questions (${activeQuestions.length})`
                : '10-Question Active-Recall Exam Simulator'}
            </h2>
            <p className="text-xs text-[#5E574D] mt-0.5">
              Select an option to lock in your answer and see immediate diagnostic feedback.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#F6F2E9] border border-[#DDD5C5] font-mono text-xs">
              <Timer className="w-3.5 h-3.5 text-[#C82337]" />
              <span className="text-[#5E574D]">Time:</span>
              <span className="text-[#191714] font-semibold tabular-nums">
                {mins}:{secs}
              </span>
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#F6F2E9] border border-[#DDD5C5] font-mono text-xs">
              <Award className="w-3.5 h-3.5 text-[#0F766E]" />
              <span className="text-[#5E574D]">Score:</span>
              <span className="text-[#0F766E] font-semibold tabular-nums">
                {correctCount}/{activeQuestions.length}
              </span>
            </div>

            <button
              type="button"
              onClick={handleResetFullQuiz}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#F6F2E9] border border-[#DDD5C5] hover:border-[#191714] text-xs font-mono text-[#5E574D] hover:text-[#191714] transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset All 10
            </button>
          </div>
        </div>

        {/* Summary Card */}
        {allActiveAnswered && (
          <div className="bg-[#FDFBF6] border-2 border-[#0F766E]/45 rounded-lg p-5 shadow-[0_1px_2px_rgba(25,23,20,0.04)]">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
              <div>
                <div className="text-xs font-mono text-[#0F766E] uppercase font-semibold">
                  Drill Complete · {mins}:{secs} Elapsed
                </div>
                <h3 className="text-xl font-bold text-[#191714] mt-0.5">
                  Final Score: {correctCount} / {activeQuestions.length} (
                  {Math.round((correctCount / activeQuestions.length) * 100)}%)
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {missedQuestions.length > 0 && (
                  <button
                    type="button"
                    onClick={handleRetryMissed}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#C82337] hover:bg-[#9F1239] text-xs font-semibold text-white transition-colors"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Retry Missed Questions ({missedQuestions.length})
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleResetFullQuiz}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#191714] text-xs font-mono text-[#FDFBF6] hover:bg-[#332E28]"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Full 10-Q Retake
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {categoryBreakdown.map(([cat, stats]) => (
                <div
                  key={cat}
                  className="bg-[#F6F2E9] border border-[#DDD5C5] rounded-md p-3"
                >
                  <div className="text-[11px] font-mono text-[#7A7164] mb-1">{cat}</div>
                  <div className="font-mono text-sm font-semibold text-[#191714]">
                    {stats.correct} / {stats.total} correct
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Questions */}
        <div className="space-y-4">
          {activeQuestions.map((q, qIdx) => {
            const chosen = selectedAnswers[q.id];
            const isAnswered = chosen !== undefined;
            const isCorrect = chosen === q.correctIndex;

            return (
              <div
                key={q.id}
                className="bg-[#FDFBF6] border border-[#DDD5C5] rounded-lg p-5 shadow-[0_1px_2px_rgba(25,23,20,0.03)]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <span className="text-[11px] font-mono font-medium text-[#7A7164] uppercase">
                    Q{String(q.id).padStart(2, '0')} · {q.category}
                  </span>
                  {isAnswered && (
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-mono font-semibold ${
                        isCorrect ? 'text-[#0F766E]' : 'text-[#C82337]'
                      }`}
                    >
                      {isCorrect ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" /> Correct
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5" /> Missed
                        </>
                      )}
                    </span>
                  )}
                </div>

                <h3 className="text-sm sm:text-base font-semibold text-[#191714] mb-4">
                  {qIdx + 1}. {q.question}
                </h3>

                <div className="grid grid-cols-1 gap-2">
                  {q.options.map((opt, optIdx) => {
                    const isThisChosen = chosen === optIdx;
                    const isThisCorrect = optIdx === q.correctIndex;

                    let btnClass =
                      'bg-[#F6F2E9] border-[#DDD5C5] text-[#191714] hover:border-[#191714]/50';
                    if (isAnswered) {
                      if (isThisCorrect) {
                        btnClass =
                          'bg-[#ECFDF5] border-[#0F766E] text-[#191714] font-medium';
                      } else if (isThisChosen && !isThisCorrect) {
                        btnClass =
                          'bg-[#FEF2F2] border-[#C82337] text-[#191714]';
                      } else {
                        btnClass =
                          'bg-[#F6F2E9]/50 border-[#E5DEC9] text-[#8C8272]';
                      }
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={isAnswered}
                        onClick={() => handleChooseOption(q.id, optIdx)}
                        className={`w-full text-left px-3.5 py-2.5 rounded-md border text-xs sm:text-sm transition-colors flex items-start gap-2.5 ${btnClass}`}
                      >
                        <span className="font-mono text-xs text-[#7A7164] shrink-0 mt-0.5">
                          {String.fromCharCode(65 + optIdx)}.
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {isAnswered && (
                  <div className="mt-3 bg-[#EFE9DC]/65 border border-[#DDD5C5] rounded-md px-3.5 py-2.5 text-xs text-[#191714] leading-relaxed">
                    <strong className={isCorrect ? 'text-[#0F766E]' : 'text-[#C82337]'}>
                      Explanation:{' '}
                    </strong>
                    {q.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <ModuleFooter currentPath="/drill" />
    </div>
  );
}
