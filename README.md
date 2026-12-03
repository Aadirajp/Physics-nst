# Computational Physics Laboratory (NST-ADYPU) — 20-Min Exam Prep

An interactive, multi-page exam preparation web application built with React 18, React Router, Tailwind CSS, and Framer Motion to teach **Computational Physics Laboratory (NST-ADYPU)** from zero prior Python library experience in 20 minutes.

## Features & 5-Module Architecture

The app uses a persistent navigation masthead with a live `20:00` exam countdown timer, visited-module indicators, and step-by-step progression across 5 dedicated routes:

1. **`/` — Mission Brief & Physics Simulation Basics**
   - Physical experiment vs. computational physics simulation breakdown.
   - Interactive flip-cards comparing **Coding a Simulation** vs. **Black-Box GUI Tools** (transparency, equation/parameter control, open-source vs. MATLAB/COMSOL, transferable skills, reproducible notebooks).
   - Interactive 4-stage pipeline stepper: `Physics Equation -> Discretize Time t -> NumPy Computation -> Matplotlib Visualization`.

2. **`/libraries` — Minimalist NumPy & Matplotlib Lab**
   - **Strict Syllabus Scope**: Covers only the exact functions tested—no extra clutter.
   - **NumPy Playground**: Simultaneous element-wise array math (`x * 2`, `x ** 2`, `x**2 + 2*x + 1`), interactive `np.linspace(start, stop, num)` with live $\Delta t = \frac{\text{stop} - \text{start}}{\text{num} - 1}$ spacing (including the `(0, 4, 41)` preset), and a `np.radians()` vs. raw-degrees comparison for `np.cos()` and `np.sin()`.
   - **Matplotlib Layer Builder**: Toggle `plt.plot()`, `plt.xlabel()`, `plt.ylabel()`, `plt.title()`, `ax.grid()`, `ax.legend()`, and `ax.set_facecolor('#1a1a1a')` to see the figure and script assemble live.

3. **`/discretization` — Continuous World vs. Discrete Computer**
   - Interactive vertical-throw visualizer for $y(t) = ut - \frac{1}{2}gt^2$ ($u = 20\text{ m/s}$, $g = 9.8\text{ m/s}^2$).
   - `num` samples slider (`5`–`200`) showing discrete points snapping onto the continuous parabola alongside a live `(t, y)` table and peak-error readout.
   - Built-in mini check on what changes vs. stays the same when changing `num`.

4. **`/projectile` — Interactive Projectile Simulator & `FuncAnimation` X-Ray**
   - Live SVG simulator with launch speed $u$, angle $\theta$ (`0°–90°`), gravity $g$, play/pause/frame scrubbing (`0`–`199`), and a **Compare 30°, 45°, 60°** overlay proving equal range for complementary angles and maximum range at `45°`.
   - Orthogonal animated velocity arrows: constant horizontal $V_x$ (`#00ffcc`) and changing vertical $V_y$ (`#ff9900`), plus a `transAxes`-style telemetry HUD.
   - Clickable 15-step Lab 3 `FuncAnimation` script decoder highlighting common exam traps (`trail_line,` trailing-comma unpacking, `ax.quiver([0],[0],[0],[0], ...)`, `[:frame + 1]`, `set_offsets` vs. `set_UVC`, `0.3` visual scaling, `interval=25` ms, `blit=False`, `fig.patch.set_facecolor`).

5. **`/drill` — 10-Question Exam Simulator & Validation Checklist**
   - Interactive 4-invariant validation checklist (`x(0) = y(0) = 0`, `y(T) ≈ 0`, final `x == R`, and `vy` sign change at peak).
   - Timed 10-question active-recall quiz with instant feedback, category breakdown, and a **Retry Missed Questions** mode.

## Tech Stack

- **React 18** + **Vite**
- **React Router DOM** (`react-router-dom`)
- **Tailwind CSS v4**
- **Framer Motion**
- **Lucide React**
- 100% client-side with zero external API keys required.

## Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build production bundle
npm run build
```
