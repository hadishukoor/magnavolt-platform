import React from 'react';
import { WorkflowTimelineStep, formatTimelineTimestamp } from '../../utils/serviceRequestWorkflowUtils';
import { Check, Clock, Circle, Minus, Stethoscope } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';

interface ServiceRequestTimelineProps {
  steps: WorkflowTimelineStep[];
  className?: string;
}

export function ServiceRequestTimeline({ steps, className = '' }: ServiceRequestTimelineProps) {
  return (
    <Card className={`border-slate-200 shadow-xs bg-white ${className}`}>
      <CardHeader className="border-b border-slate-100 pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center space-x-2 font-mono">
            <Clock className="w-3.5 h-3.5 text-[#df9f4b]" />
            <span>Service Request Lifecycle & Operational Timeline</span>
          </CardTitle>
          <span className="text-[10px] font-mono text-slate-400">6-Step Operational Lifecycle</span>
        </div>
      </CardHeader>
      <CardContent className="p-4 sm:p-6">
        {/* Desktop / Tablet Horizontal View (md: and above) */}
        <div className="hidden md:grid md:grid-cols-7 gap-2 relative">
          {steps.map((step, idx) => {
            const isLast = idx === steps.length - 1;
            const isCompleted = step.status === 'completed';
            const isCurrent = step.status === 'current';
            const isSkipped = step.status === 'skipped';
            const isDiagnostic = step.id === 3 || step.title.toLowerCase().includes('diagnostic');

            return (
              <div key={step.id} className="flex flex-col items-center text-center relative group">
                {/* Connecting Line */}
                {!isLast && (
                  <div
                    className={`absolute top-4 left-1/2 w-full h-0.5 -z-0 transition-colors ${
                      isCompleted
                        ? isDiagnostic
                          ? 'bg-purple-400'
                          : 'bg-emerald-500'
                        : isCurrent
                        ? isDiagnostic
                          ? 'bg-purple-300'
                          : 'bg-brand-orange/40'
                        : 'bg-slate-200'
                    }`}
                  />
                )}

                {/* Node Icon */}
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold z-10 transition-all shadow-xs ${
                    isCompleted
                      ? isDiagnostic
                        ? 'bg-purple-100 text-purple-600 ring-4 ring-purple-50'
                        : 'bg-emerald-600 text-white ring-4 ring-emerald-100'
                      : isCurrent
                      ? isDiagnostic
                        ? 'bg-purple-600 text-white ring-4 ring-purple-100 animate-pulse font-black'
                        : 'bg-brand-orange text-white ring-4 ring-brand-orange/20 animate-pulse font-black'
                      : isSkipped
                      ? 'bg-slate-200 text-slate-400 ring-2 ring-slate-100'
                      : 'bg-white border-2 border-slate-300 text-slate-400'
                  }`}
                >
                  {isCompleted ? (
                    isDiagnostic ? (
                      <Stethoscope className="w-4 h-4 text-purple-600 stroke-[2.5]" />
                    ) : (
                      <Check className="w-4 h-4 stroke-[3]" />
                    )
                  ) : isCurrent ? (
                    isDiagnostic ? (
                      <Stethoscope className="w-4 h-4 text-white stroke-[2.5]" />
                    ) : (
                      <Clock className="w-4 h-4 text-white stroke-[2.5]" />
                    )
                  ) : isSkipped ? (
                    <Minus className="w-3.5 h-3.5 text-slate-500" />
                  ) : isDiagnostic ? (
                    <Stethoscope className="w-3.5 h-3.5 text-slate-300" />
                  ) : (
                    <Circle className="w-2.5 h-2.5 text-slate-300 fill-slate-300" />
                  )}
                </div>

                {/* Text Labels */}
                <div className="mt-2.5 space-y-0.5 max-w-[120px]">
                  <p
                    className={`text-[11px] font-bold leading-tight ${
                      isCompleted
                        ? isDiagnostic
                          ? 'text-purple-900 font-extrabold'
                          : 'text-slate-900'
                        : isCurrent
                        ? isDiagnostic
                          ? 'text-purple-800 font-extrabold'
                          : 'text-brand-orange font-extrabold'
                        : isSkipped
                        ? 'text-slate-400 line-through'
                        : 'text-slate-500'
                    }`}
                  >
                    {step.title}
                  </p>
                  <p className="text-[10px] text-slate-500 truncate" title={step.subtitle}>
                    {step.subtitle}
                  </p>
                  <p className="text-[9px] font-mono text-slate-400 pt-0.5">
                    {step.timestamp ? formatTimelineTimestamp(step.timestamp) : isSkipped ? 'Skipped' : 'Pending'}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Mobile Vertical View (< md:) */}
        <div className="md:hidden space-y-5 relative pl-6 border-l-2 border-slate-200 ml-3">
          {steps.map((step) => {
            const isCompleted = step.status === 'completed';
            const isCurrent = step.status === 'current';
            const isSkipped = step.status === 'skipped';
            const isDiagnostic = step.id === 3 || step.title.toLowerCase().includes('diagnostic');

            return (
              <div key={step.id} className="relative flex items-start space-x-3 group">
                {/* Node Point positioned precisely over the border line */}
                <div
                  className={`-left-[37px] absolute top-0.5 w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold shadow-xs ${
                    isCompleted
                      ? isDiagnostic
                        ? 'bg-purple-100 text-purple-600 ring-3 ring-purple-50'
                        : 'bg-emerald-600 text-white ring-3 ring-emerald-100'
                      : isCurrent
                      ? isDiagnostic
                        ? 'bg-purple-600 text-white ring-3 ring-purple-100 font-black animate-pulse'
                        : 'bg-brand-orange text-white ring-3 ring-brand-orange/20 font-black animate-pulse'
                      : isSkipped
                      ? 'bg-slate-200 text-slate-400'
                      : 'bg-white border-2 border-slate-300 text-slate-400'
                  }`}
                >
                  {isCompleted ? (
                    isDiagnostic ? (
                      <Stethoscope className="w-3.5 h-3.5 text-purple-600 stroke-[2.5]" />
                    ) : (
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    )
                  ) : isCurrent ? (
                    isDiagnostic ? (
                      <Stethoscope className="w-3.5 h-3.5 text-white stroke-[2.5]" />
                    ) : (
                      <Clock className="w-3.5 h-3.5 text-white stroke-[2.5]" />
                    )
                  ) : isSkipped ? (
                    <Minus className="w-2.5 h-2.5 text-slate-500" />
                  ) : isDiagnostic ? (
                    <Stethoscope className="w-2.5 h-2.5 text-slate-300" />
                  ) : (
                    <Circle className="w-1.5 h-1.5 text-slate-300 fill-slate-300" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p
                      className={`text-xs font-bold leading-snug ${
                        isCompleted
                          ? isDiagnostic
                            ? 'text-purple-900 font-extrabold'
                            : 'text-slate-900'
                          : isCurrent
                          ? isDiagnostic
                            ? 'text-purple-800 font-extrabold'
                            : 'text-brand-orange font-extrabold'
                          : isSkipped
                          ? 'text-slate-400 line-through'
                          : 'text-slate-500'
                      }`}
                    >
                      {step.title}
                    </p>
                    <span className="text-[10px] font-mono text-slate-400 shrink-0">
                      {step.timestamp ? formatTimelineTimestamp(step.timestamp) : isSkipped ? 'Skipped' : 'Pending'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">{step.subtitle}</p>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
