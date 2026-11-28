import React, { useState } from 'react';
import { Check, Clock, Edit3, SkipForward, Sparkles, XCircle } from 'lucide-react';
import { Priority, TaskStatus } from '../types';

interface TaskItemRowProps {
  title: string;
  subtitle?: string;
  category: string;
  priority: Priority;
  status: TaskStatus;
  timeLabel?: string;
  badgeText?: string;
  missedReasonTag?: string;
  missedReasonText?: string;
  tintColor?: string;
  onComplete: () => void;
  onMarkMissed: () => void;
  onSkip: () => void;
  onResetPending: () => void;
  onEditReason?: () => void;
}

const PRIORITY_BADGE: Record<Priority, { cls: string; label: string }> = {
  high: { cls: 'bg-[#F6DCE8]', label: 'High' },
  medium: { cls: 'bg-[#F8EDC9]', label: 'Medium' },
  low: { cls: 'bg-[#D9EFE3]', label: 'Low' },
};

export function TaskItemRow({
  title,
  subtitle,
  category,
  priority,
  status,
  timeLabel,
  badgeText,
  missedReasonTag,
  missedReasonText,
  tintColor = '#FFFDF8',
  onComplete,
  onMarkMissed,
  onSkip,
  onResetPending,
  onEditReason,
}: TaskItemRowProps) {
  const [sparkling, setSparkling] = useState(false);

  const handleCompleteClick = () => {
    if (status === 'completed') {
      onResetPending();
    } else {
      setSparkling(true);
      onComplete();
      window.setTimeout(() => setSparkling(false), 900);
    }
  };

  return (
    <div
      className={`relative rounded-2xl border p-3.5 transition-all duration-200 ${
        status === 'completed'
          ? 'bg-[#D9EFE3]/35 border-[#B7DFC8]'
          : status === 'missed'
          ? 'bg-[#F6DCE8]/30 border-[#ECC2D4]'
          : status === 'skipped'
          ? 'bg-[#F8EDC9]/35 border-[#EADAA0]'
          : 'bg-white border-[#ECE8F6] hover:border-[#D4CCF2]'
      }`}
      style={status === 'pending' ? { borderLeftWidth: '5px', borderLeftColor: tintColor } : undefined}
    >
      {sparkling && (
        <div className="pointer-events-none absolute right-6 top-1 flex items-center gap-1 text-[#E5B84B] animate-sparkle">
          <Sparkles className="w-4 h-4" />
          <span className="font-pixel text-[10px]">+XP!</span>
        </div>
      )}

      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <button
            type="button"
            onClick={handleCompleteClick}
            title={status === 'completed' ? 'Mark as pending' : 'Mark completed'}
            className={`mt-0.5 w-6 h-6 rounded-xl flex items-center justify-center border-2 transition-all shrink-0 ${
              status === 'completed'
                ? 'bg-[#87CBA5] border-[#71B991] text-white scale-105'
                : 'bg-white border-[#CEC6EC] hover:border-[#9E8EE4]'
            }`}
          >
            {status === 'completed' && <Check className="w-3.5 h-3.5 stroke-[3]" />}
          </button>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`text-sm font-bold ${
                  status === 'completed' ? 'line-through text-[#7E7991]' : 'text-[#514D60]'
                }`}
              >
                {title}
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold text-[#514D60] ${PRIORITY_BADGE[priority].cls}`}
              >
                {PRIORITY_BADGE[priority].label}
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#F3F0FA] text-[#6B667C]">
                {category}
              </span>
              {badgeText && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F6DCE8] text-[#9A4E6E]">
                  {badgeText}
                </span>
              )}
            </div>

            {subtitle && <p className="text-xs text-[#7E7991] mt-0.5">{subtitle}</p>}

            {timeLabel && (
              <div className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[#7E7991]">
                <Clock className="w-3 h-3" />
                {timeLabel}
              </div>
            )}

            {status === 'missed' && (missedReasonTag || missedReasonText) && (
              <div className="mt-2 flex flex-wrap items-center gap-2 rounded-xl bg-white/80 border border-[#F0D3DF] px-2.5 py-1.5 text-xs text-[#6B667C]">
                <span>
                  <strong className="text-[#9A4E6E]">Missed:</strong>{' '}
                  {missedReasonTag}
                  {missedReasonText ? ` — ${missedReasonText}` : ''}
                </span>
                {onEditReason && (
                  <button
                    type="button"
                    onClick={onEditReason}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#7E6BC4] hover:underline"
                  >
                    <Edit3 className="w-3 h-3" /> Edit
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Status action buttons */}
        <div className="flex items-center gap-1 shrink-0">
          {status !== 'missed' && (
            <button
              type="button"
              onClick={onMarkMissed}
              title="Not completed — write reason"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-xl text-[11px] font-bold text-[#9A4E6E] bg-[#F6DCE8]/45 hover:bg-[#F6DCE8] transition-colors"
            >
              <XCircle className="w-3.5 h-3.5" />
              <span>Miss</span>
            </button>
          )}
          {status !== 'skipped' && (
            <button
              type="button"
              onClick={onSkip}
              title="Skip for today"
              className="p-1.5 rounded-xl text-[#9C9170] hover:bg-[#F8EDC9]/80 hover:text-[#7D6829] transition-colors"
            >
              <SkipForward className="w-4 h-4" />
            </button>
          )}
          {(status === 'missed' || status === 'skipped') && (
            <button
              type="button"
              onClick={onResetPending}
              className="px-2 py-1 rounded-xl text-[10px] font-bold bg-white border border-[#E5E0F5] text-[#6B667C] hover:bg-[#F5F2FC]"
            >
              Undo
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
