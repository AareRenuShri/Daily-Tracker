import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#514D60]/30 backdrop-blur-xs p-4">
      <div className="w-full max-w-sm rounded-3xl bg-[#FFFDF8] border-2 border-[#F6DCE8] shadow-xl p-6 animate-pop">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#F6DCE8] flex items-center justify-center text-[#9A4E6E]">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h3 className="font-pixel text-base text-[#514D60]">{title}</h3>
          </div>
          <button
            onClick={onCancel}
            className="p-1.5 rounded-xl hover:bg-[#F6DCE8]/40 text-[#7E7991] transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="mt-3 text-sm text-[#6B667C] leading-relaxed">{message}</p>

        <div className="mt-6 flex justify-end gap-2.5">
          <button
            onClick={onCancel}
            className="px-4 py-2 rounded-2xl text-sm font-semibold bg-[#DCD6F7]/40 hover:bg-[#DCD6F7]/70 text-[#514D60] transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 rounded-2xl text-sm font-bold bg-[#E99EB8] hover:bg-[#DF88A6] text-white shadow-xs transition-colors"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
