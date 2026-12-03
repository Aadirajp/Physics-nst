import React from 'react';

export default function ModuleHeader({ step, title, subtitle, minutes, labLabel = 'Lab 1' }) {
  return (
    <div className="mb-8 pb-6 border-b border-[#DDD5C5]">
      <div className="flex items-center gap-2.5 mb-2.5 text-xs font-mono">
        <span className="px-2 py-0.5 rounded bg-[#EFE9DC] border border-[#DDD5C5] text-[#191714] font-semibold">
          {labLabel}
        </span>
        <span className="text-[#C82337] font-semibold tracking-wider uppercase">
          Module {step} of 05
        </span>
        <span className="text-[#CBBFA9]">/</span>
        <span className="text-[#5E574D]">{minutes} min pace</span>
      </div>
      <h1 className="text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-[#191714]">
        {title}
      </h1>
      {subtitle && (
        <p className="mt-2 text-sm sm:text-[15px] text-[#5E574D] max-w-3xl leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  );
}
