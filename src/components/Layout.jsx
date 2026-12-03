import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Pause, Play, RotateCcw, Check } from 'lucide-react';
import { getLabForPath, getModulesForLab } from '../data/routes';

const EXAM_DURATION_SECONDS = 20 * 60;

export default function Layout({ children, visitedPaths }) {
  const [secondsLeft, setSecondsLeft] = useState(EXAM_DURATION_SECONDS);
  const [timerRunning, setTimerRunning] = useState(true);
  const location = useLocation();

  const activeLab = getLabForPath(location.pathname);
  const modules = getModulesForLab(activeLab);

  useEffect(() => {
    if (!timerRunning) return undefined;
    const id = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [location.pathname]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const isUrgent = secondsLeft <= 120;
  const currentIndex = modules.findIndex((m) => m.path === location.pathname);
  const progressPct = ((Math.max(0, currentIndex) + 1) / modules.length) * 100;

  return (
    <div className="min-h-screen bg-[#F6F2E9] text-[#191714] flex flex-col">
      {/* Persistent Cream Editorial Masthead */}
      <header className="sticky top-0 z-50 border-b border-[#DDD5C5] bg-[#F6F2E9]/95 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          {/* Brand + Lab Switcher */}
          <div className="flex items-center gap-3 shrink-0">
            <NavLink to="/" className="flex items-center gap-2.5 group">
              <div className="w-8 h-8 rounded-md bg-[#191714] text-[#F6F2E9] flex items-center justify-center font-mono text-xs font-bold tracking-tight group-hover:bg-[#C82337] transition-colors">
                φ
              </div>
              <div className="hidden md:block leading-tight">
                <div className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#7A7164]">
                  NST-ADYPU
                </div>
                <div className="text-sm font-semibold tracking-tight text-[#191714]">
                  Comp Physics
                </div>
              </div>
            </NavLink>

            {/* Lab 1 / Lab 2 Top Switcher */}
            <div
              role="group"
              aria-label="Select Lab"
              className="inline-flex items-center p-0.5 rounded-md bg-[#EFE9DC] border border-[#DDD5C5]"
            >
              <Link
                to="/"
                className={`px-2.5 py-1 rounded text-xs font-mono font-semibold transition-all ${
                  activeLab === 'lab1'
                    ? 'bg-[#191714] text-[#FDFBF6] shadow-xs'
                    : 'text-[#5E574D] hover:text-[#191714]'
                }`}
              >
                Lab 1
              </Link>
              <Link
                to="/lab2"
                className={`px-2.5 py-1 rounded text-xs font-mono font-semibold transition-all ${
                  activeLab === 'lab2'
                    ? 'bg-[#C82337] text-[#FDFBF6] shadow-xs'
                    : 'text-[#5E574D] hover:text-[#191714]'
                }`}
              >
                Lab 2
              </Link>
            </div>
          </div>

          {/* 5-Route Navigation for Active Lab */}
          <nav
            aria-label="Exam Modules"
            className="order-3 lg:order-2 w-full lg:w-auto flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5"
          >
            {modules.map((mod) => {
              const visited = visitedPaths.has(mod.path);
              const isCurrent = location.pathname === mod.path;
              return (
                <NavLink
                  key={mod.path}
                  to={mod.path}
                  end
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-all ${
                    isCurrent
                      ? 'bg-[#191714] text-[#FDFBF6] shadow-xs'
                      : 'text-[#5E574D] hover:text-[#191714] hover:bg-[#EFE9DC]'
                  }`}
                >
                  <span
                    className={`font-mono text-[11px] ${
                      isCurrent ? 'text-[#F87171]' : 'text-[#9A8F7E]'
                    }`}
                  >
                    {mod.step}
                  </span>
                  <span>{mod.shortTitle}</span>
                  {visited && !isCurrent && (
                    <Check className="w-3 h-3 text-[#0F766E] shrink-0 stroke-[2.5]" />
                  )}
                </NavLink>
              );
            })}
          </nav>

          {/* Live 20:00 Stopwatch */}
          <div className="order-2 lg:order-3 flex items-center gap-2 shrink-0 bg-[#FDFBF6] border border-[#DDD5C5] rounded-md px-2.5 py-1.5 shadow-[0_1px_0_rgba(25,23,20,0.04)]">
            <span
              className={`w-2 h-2 rounded-full ${
                isUrgent
                  ? 'bg-[#C82337] animate-pulse'
                  : timerRunning
                  ? 'bg-[#0F766E]'
                  : 'bg-[#A89A82]'
              }`}
            />
            <span
              className={`font-mono text-sm font-semibold tabular-nums ${
                isUrgent ? 'text-[#C82337]' : 'text-[#191714]'
              }`}
            >
              {mins}:{secs}
            </span>
            <div className="flex items-center gap-0.5 pl-1.5 border-l border-[#E6DFD1]">
              <button
                type="button"
                onClick={() => setTimerRunning((r) => !r)}
                title={timerRunning ? 'Pause countdown' : 'Resume countdown'}
                className="p-1 rounded text-[#5E574D] hover:text-[#191714] hover:bg-[#EFE9DC] transition-colors"
              >
                {timerRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSecondsLeft(EXAM_DURATION_SECONDS);
                  setTimerRunning(true);
                }}
                title="Reset 20:00 timer"
                className="p-1 rounded text-[#5E574D] hover:text-[#191714] hover:bg-[#EFE9DC] transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>

        {/* Hairline Progress Rule */}
        <div className="h-[2px] w-full bg-[#E8E1D3]">
          <div
            className="h-full bg-[#C82337] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </header>

      {/* Main Sheet */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {children}
      </main>
    </div>
  );
}
