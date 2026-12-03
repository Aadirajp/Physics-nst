import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  RotateCcw,
  Timer,
  AlertTriangle,
  Award,
} from 'lucide-react';
import ModuleHeader from '../../components/ModuleHeader';
import ModuleFooter from '../../components/ModuleFooter';

const VALIDATION_CHECKS = [
  {
    id: 'euler-order',
    title: 'Forward Euler Order & State Recording',
    codeCheck: 'append(t, x, v) -> x = x + v*dt -> v = v + a*dt -> t = t + dt',
    computedProof: 'At t=0.3 s (a=2, dt=0.1): x_Euler = 0.06 m, v_Euler = 0.6 m/s',
    why: 'Recording state before updating and using current v_n for x preserves Forward Euler.',
  },
  {
    id: 'convergence',
    title: 'Step-Size Convergence at Matching Times',
    codeCheck: 'error = np.abs(X_exact - np.array(X))',
    computedProof: 'At t=5 s: dt=1.0 -> err=5.0 m; dt=0.1 -> err=0.5 m; dt=0.01 -> err=0.05 m',
    why: 'Error scales linearly with dt for constant acceleration; check floating-point end of while loop.',
  },
  {
    id: 'jerk-shape',
    title: 'Jerk Array Shape Matches Time Grid',
    codeCheck: 'j = np.full_like(t, 6.0)  # shape == (101,)',
    computedProof: 'x = 2t³ -> v = 6t², a = 12t, j = 12 m/s³ (all 101-element arrays)',
    why: 'ax[1, 1].plot(t, j) requires t and j to share identical length.',
  },
  {
    id: 'collision-conservation',
    title: 'Momentum, Energy & Contact Guard',
    codeCheck: 'if distance <= radius1 + radius2 and v1 > v2:',
    computedProof: 'm1=m2 -> velocities exchange; m1>>m2 -> v1≈2.99, v2≈4.99; Σmv & Σ½mv² conserved',
    why: 'Saving u1, u2 first conserves P and K; `and v1 > v2` stops double collisions on overlap.',
  },
];

const LAB2_QUESTIONS = [
  {
    id: 1,
    category: 'Euler Method',
    question:
      'In Forward Euler (`x = x + v * dt; v = v + a * dt`), why must `x` be updated BEFORE `v`?',
    options: [
      'Python throws a SyntaxError if `v` is updated first',
      'Forward Euler uses the current velocity v_n to advance x_n to x_{n+1}, not the updated v_{n+1}',
      'Updating `v` first makes the time step `dt` negative',
      'Order does not matter; both give identical positions at every step',
    ],
    correctIndex: 1,
    explanation:
      'Slide 2: "Use the current velocity before updating it." Updating v first would use v_{n+1} instead of v_n.',
  },
  {
    id: 2,
    category: 'Euler Method',
    question:
      'For x₀ = 0, v₀ = 0, a = 2 m/s², and Δt = 0.1 s, what are x_Euler and |x_exact − x_Euler| at t = 0.3 s?',
    options: [
      'x_Euler = 0.09 m, error = 0.00 m',
      'x_Euler = 0.06 m, error = 0.03 m',
      'x_Euler = 0.02 m, error = 0.07 m',
      'x_Euler = 0.12 m, error = 0.03 m',
    ],
    correctIndex: 1,
    explanation:
      'Slide 6: x steps through 0 -> 0 -> 0.02 -> 0.06 m, while x_exact = ½(2)(0.3)² = 0.09 m, giving error = |0.09 − 0.06| = 0.03 m.',
  },
  {
    id: 3,
    category: 'Euler Convergence & Code',
    question:
      'At t = 5 s (with a = 2 m/s²), reducing Δt from 0.1 s to 0.01 s changes the Euler position error from 0.5 m to:',
    options: ['5.0 m', '0.25 m', '0.05 m', '0.00 m'],
    correctIndex: 2,
    explanation:
      'Forward Euler position error here shrinks proportionally with Δt: dividing Δt by 10 (0.1 -> 0.01) divides the error by 10 (0.5 m -> 0.05 m).',
  },
  {
    id: 4,
    category: 'Euler Convergence & Code',
    question:
      'Which statement accurately warns about `while t <= 5:` when stepping `t = t + dt`?',
    options: [
      'Floating-point accumulation can slightly overshoot 5.0 and skip the final sample',
      'while loops automatically sort arrays in descending order',
      'T.append(t) converts lists into 2D NumPy matrices',
      '`:.2f` rounds the stored values inside the list T itself',
    ],
    correctIndex: 0,
    explanation:
      'Slide 10: Floating-point accumulation may affect the final time of a while loop, so always compare error at matching times (`np.abs(X_exact - np.array(X))`).',
  },
  {
    id: 5,
    category: 'Jerk & Derivatives',
    question:
      'For the practice task displacement model x(t) = 2t³, what are velocity v(t), acceleration a(t), and jerk j(t)?',
    options: [
      'v = 2t², a = 4t, j = 4 m/s³',
      'v = 6t², a = 12t, j = 12 m/s³',
      'v = 3t², a = 6t, j = 6 m/s³',
      'v = 6t³, a = 12t², j = 12t m/s³',
    ],
    correctIndex: 1,
    explanation:
      'Differentiating successively: dx/dt = 6t², dv/dt = 12t, da/dt = 12 m/s³ (constant jerk).',
  },
  {
    id: 6,
    category: 'Jerk & Derivatives',
    question:
      'Why does Slide 13 write `j = np.full_like(t, 6.0)` instead of `j = 6.0`, and what does `for axis in ax.flat:` do in `plt.subplots(2, 2)`?',
    options: [
      '`np.full_like` creates a constant array matching `t`’s shape for plotting; `ax.flat` loops over all 4 subplot axes cleanly',
      '`np.full_like` computes the derivative numerically; `ax.flat` deletes grid lines',
      '`np.full_like` converts meters to seconds; `ax.flat` flattens the figure into 1D animation',
      'Both are optional comments ignored by Matplotlib',
    ],
    correctIndex: 0,
    explanation:
      'Plotting (t, j) needs matching array shapes (`np.full_like(t, 6.0)`). `plt.subplots(2, 2)` returns a 2×2 array, and `ax.flat` iterates over all 4 axes.',
  },
  {
    id: 7,
    category: '1D Elastic Collision',
    question:
      'When two equal-mass balls (m₁ = m₂) collide elastically in 1D, what happens to their velocities?',
    options: [
      'Both balls stop completely at the collision point',
      'They exchange velocities (v₁ becomes u₂ and v₂ becomes u₁)',
      'The lighter-colored ball moves at twice the incoming speed',
      'Only momentum is conserved; kinetic energy drops to half',
    ],
    correctIndex: 1,
    explanation:
      'In the 1D elastic equations, setting m₁ = m₂ gives (m₁−m₂)=0 and 2m/(2m)=1, so v₁ = u₂ and v₂ = u₁.',
  },
  {
    id: 8,
    category: '1D Elastic Collision',
    question:
      'What happens when a heavy moving ball (m₁ = 1000) hits a light ball (m₂ = 2) with u₁ = 3 m/s and u₂ = 1 m/s?',
    options: [
      'Ball 1 reverses to −3 m/s and ball 2 stays at 1 m/s',
      'Ball 1 barely slows (v₁ ≈ 2.99 m/s) and ball 2 shoots forward (v₂ ≈ 4.99 m/s)',
      'Both balls stick together at 2.0 m/s',
      'Ball 2 reverses to −4.99 m/s',
    ],
    correctIndex: 1,
    explanation:
      'Slide 20: With m₁=1000, m₂=2, u₁=3, u₂=1, the elastic formulas yield v₁ ≈ 2.99 m/s and v₂ ≈ 4.99 m/s.',
  },
  {
    id: 9,
    category: '1D Elastic Collision',
    question:
      'Why does the contact check write `if distance <= radius1 + radius2 and v1 > v2:` and save `u1 = v1; u2 = v2` before updating?',
    options: [
      '`v1 > v2` ensures the balls are approaching (prevents re-colliding while overlapping); saving `u1, u2` prevents using the new `v1` inside the `v2` formula',
      '`v1 > v2` forces ball 1 to accelerate; saving `u1, u2` reverses gravity',
      'Both lines are only needed when `blit=False`',
      '`v1 > v2` checks if `dt` equals 0.01',
    ],
    correctIndex: 0,
    explanation:
      'Slides 19–20: `v1 > v2` avoids triggering a second collision if the balls overlap on the next discrete step, and saving `u1, u2` keeps old velocities intact for both equations.',
  },
  {
    id: 10,
    category: 'Animation & Patches',
    question:
      'In the collision animation (`ax.set_aspect("equal")`, `plt.Circle`, `ax.add_patch`, `FuncAnimation(..., interval=10, blit=True)`), what does `animate(frame)` do?',
    options: [
      'Calls `ball1.set_data()` and returns `None`',
      'Sets `ball1.center = (X1[frame], 0)` and `ball2.center = (X2[frame], 0)`, then returns `ball1, ball2` for blitting',
      'Recreates two new `plt.Circle` objects on every frame',
      'Updates `ax.axhline(0)` to move the track up and down',
    ],
    correctIndex: 1,
    explanation:
      'Slides 21–24: `set_aspect("equal")` keeps circles round, `animate(frame)` updates `.center` on each `Circle` patch, and returning `ball1, ball2` is required when `blit=True`.',
  },
];

export default function Lab2DrillPage() {
  const [checkedIds, setCheckedIds] = useState({});
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [retryIds, setRetryIds] = useState(null);
  const [drillSeconds, setDrillSeconds] = useState(0);

  const activeQuestions = useMemo(() => {
    if (!retryIds) return LAB2_QUESTIONS;
    return LAB2_QUESTIONS.filter((q) => retryIds.includes(q.id));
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
        labLabel="Lab 2"
        step="05"
        title="Lab 2 Validation Checklist & 10-Question Exam Simulator"
        subtitle="Verify the four Lab 2 numerical invariants, then complete the timed 10-question active-recall drill covering Euler, Jerk, 1D Elastic Collisions, and Circle animations."
        minutes={4}
      />

      {/* SECTION 1: VALIDATION CHECKLIST */}
      <section className="bg-[#FDFBF6] border border-[#DDD5C5] rounded-lg p-5 sm:p-6 shadow-[0_1px_2px_rgba(25,23,20,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-[#191714]">
              Lab 2 Validation Checklist
            </h2>
            <p className="text-xs text-[#5E574D] mt-0.5">
              Click each invariant to check how Euler, Jerk, and Collision scripts are validated.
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
                : 'Lab 2 · 10-Question Active-Recall Exam Simulator'}
            </h2>
            <p className="text-xs text-[#5E574D] mt-0.5">
              Select an option to lock in your answer and reveal instant diagnostic feedback.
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

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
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
                        btnClass = 'bg-[#FEF2F2] border-[#C82337] text-[#191714]';
                      } else {
                        btnClass = 'bg-[#F6F2E9]/50 border-[#E5DEC9] text-[#8C8272]';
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

      <ModuleFooter currentPath="/lab2/drill" />
    </div>
  );
}
