import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { MODULES } from '../data/routes';

export default function ModuleFooter({ currentPath }) {
  const idx = MODULES.findIndex((m) => m.path === currentPath);
  const prev = idx > 0 ? MODULES[idx - 1] : null;
  const next = idx >= 0 && idx < MODULES.length - 1 ? MODULES[idx + 1] : null;

  return (
    <div className="mt-14 pt-6 border-t border-[#DDD5C5] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
      {prev ? (
        <Link
          to={prev.path}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#FDFBF6] border border-[#DDD5C5] text-sm font-medium text-[#5E574D] hover:text-[#191714] hover:border-[#B8AC96] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>
            <span className="font-mono text-xs text-[#9A8F7E] mr-1.5">{prev.step}</span>
            {prev.shortTitle}
          </span>
        </Link>
      ) : (
        <div />
      )}

      {next ? (
        <Link
          to={next.path}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-[#191714] hover:bg-[#C82337] text-sm font-semibold text-[#FDFBF6] transition-colors"
        >
          <span>Next Module: {next.shortTitle}</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      ) : (
        <Link
          to="/"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-[#0F766E] hover:bg-[#115E59] text-sm font-semibold text-[#FDFBF6] transition-colors"
        >
          <span>Review From Module 01</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      )}
    </div>
  );
}
