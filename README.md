# Computational Physics Laboratory (NST-ADYPU) — 20-Min Exam Prep

An interactive, multi-page exam preparation web application built with React 18, React Router, Tailwind CSS, and Framer Motion to teach **Computational Physics Laboratory (NST-ADYPU)** across **Lab 1** and **Lab 2**, with a persistent top **Lab Switcher (`Lab 1` | `Lab 2`)** and a live `20:00` countdown timer.

## Lab 1 — Basics, NumPy/Matplotlib, Discretization & Projectile Motion

1. **`/` — Mission Brief & Physics Simulation Basics**
   - Physical experiment vs. computational physics simulation breakdown.
   - Interactive flip-cards comparing **Coding a Simulation** vs. **Black-Box GUI Tools**.
   - Interactive 4-stage pipeline stepper: `Physics Equation -> Discretize Time t -> NumPy Computation -> Matplotlib Visualization`.
2. **`/libraries` — Minimalist NumPy & Matplotlib Lab**
   - Simultaneous element-wise array math (`x * 2`, `x ** 2`, `x**2 + 2*x + 1`), `np.linspace(start, stop, num)` with live $\Delta t$, `np.radians()` vs. raw degrees, and a live Matplotlib layer builder.
3. **`/discretization` — Continuous World vs. Discrete Computer**
   - Vertical-throw visualizer ($y(t) = ut - \frac{1}{2}gt^2$) with `num` samples slider (`5`–`200`), live `(t, y)` table, and mini-check.
4. **`/projectile` — Interactive Projectile Simulator & `FuncAnimation` X-Ray**
   - Live SVG simulator ($u$, $\theta$, $g$, `30°/45°/60°` comparison, `Vx`/`Vy` arrows, `transAxes` HUD) + 15-step code & exam-trap decoder.
5. **`/drill` — Lab 1 Validation Checklist & 10-Question Exam Simulator**
   - 4-invariant validation checklist + 10-question timed quiz with "Retry Missed Questions" mode.

## Lab 2 — Numerical Modelling & Motion Simulation

1. **`/lab2` — Euler Method: Differential Equations to Numerical Updates**
   - Finite-difference derivation stepper (`dx/dt = v`, `dv/dt = a`), Forward Euler update-order trap toggle, analytical baseline ($a = 2\text{ m/s}^2$), and interactive "First Three Updates by Hand" tracer ($t = 0.0 \to 0.3\text{ s}$).
2. **`/lab2/euler-code` — Euler Loop, Step-Size Convergence & Exact Comparison**
   - Interactive `dt` convergence explorer (`1.0`, `0.5`, `0.1`, `0.01`) with dual **Position vs Time** and **Velocity vs Time** plots (`'o-'` Euler vs `'--'` Exact), floating-point accumulation warning, and clickable script decoder.
3. **`/lab2/jerk` — Introduction to Jerk & 2×2 Subplot Grids**
   - Interactive derivative cascade for $x = t^3$ and practice task $x = 2t^3$ across synchronized `plt.subplots(2, 2)` panels, highlighting `np.full_like(t, 6.0)`, `ax.flat`, and `plt.tight_layout()`.
4. **`/lab2/collision` — 1D Elastic Collision Simulator & `FuncAnimation` X-Ray**
   - Live 1D track simulator with presets (`Heavy -> Light`, `Equal Masses`, `Light -> Heavy Stationary`), `dt` overlap explorer, momentum & kinetic energy conservation ledger, and clickable `Circle` patch / `blit=True` code decoder.
5. **`/lab2/drill` — Lab 2 Validation Checklist & 10-Question Exam Simulator**
   - 4-invariant validation checklist + 10-question timed quiz covering Euler, Jerk, Elastic Collisions, and animation traps with "Retry Missed Questions" mode.

## Tech Stack & Local Setup

- React 18, Vite, React Router DOM (`react-router-dom`), Tailwind CSS v4, Framer Motion, Lucide React.
- 100% client-side with zero external API keys required.

```bash
npm install
npm run dev
npm run build
```
