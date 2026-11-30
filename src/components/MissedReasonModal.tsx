import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { KANHA_IMAGES, MISSED_REASON_TAGS } from '../data/kanhaAssets';
import { useApp } from '../context/AppContext';
import { PixelCloud } from './PixelDecorations';

interface MissedReasonModalProps {
  open: boolean;
  taskTitle: string;
  initialTag?: string;
  initialText?: string;
  onSave: (tag: string, text: string) => void;
  onClose: () => void;
}

export function MissedReasonModal({
  open,
  taskTitle,
  initialTag,
  initialText,
  onSave,
  onClose,
}: MissedReasonModalProps) {
  const { data } = useApp();
  const [selectedTag, setSelectedTag] = useState(initialTag || '');
  const [reasonText, setReasonText] = useState(initialText || '');
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setSelectedTag(initialTag || '');
      setReasonText(initialText || '');
      setError('');
    }
  }, [open, initialTag, initialText]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTag && !reasonText.trim()) {
      setError('Please pick a quick reason or write a short note.');
      return;
    }
    onSave(selectedTag || 'Other', reasonText.trim());
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#514D60]/30 backdrop-blur-xs p-4">
      <div className="w-full max-w-md rounded-3xl bg-[#FFFDF8] border-2 border-[#DCD6F7] shadow-xl p-6 animate-pop max-h-[92vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            {data.profile.kanhaMode ? (
              <img
                src={KANHA_IMAGES.blanketCozy}
                alt="Cozy Kanha"
                className="w-14 h-14 object-contain rounded-2xl bg-[#F6DCE8]/40 p-1"
              />
            ) : (
              <div className="w-14 h-14 rounded-2xl bg-[#F6DCE8]/40 flex items-center justify-center">
                <PixelCloud className="w-9 h-6" />
              </div>
            )}
            <div>
              <h3 className="font-pixel text-sm text-[#514D60]">Why was it missed?</h3>
              <p className="text-xs text-[#7E7991] mt-0.5 line-clamp-1">{taskTitle}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-[#DCD6F7]/40 text-[#7E7991]"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="mt-3 text-xs text-[#6B667C] bg-[#F8EDC9]/55 rounded-2xl px-3.5 py-2.5">
          It&apos;s okay to have tough days. Recording what got in the way helps spot gentle patterns later.
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-[#7E7991] mb-2">
              Quick-select a reason
            </label>
            <div className="flex flex-wrap gap-2">
              {MISSED_REASON_TAGS.map((tag) => {
                const active = selectedTag === tag;
                return (
                  <button
                    type="button"
                    key={tag}
                    onClick={() => {
                      setSelectedTag(active ? '' : tag);
                      setError('');
                    }}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all border ${
                      active
                        ? 'bg-[#DCD6F7] border-[#9B8FE2] text-[#514D60] shadow-xs'
                        : 'bg-white border-[#ECE8F6] text-[#6B667C] hover:bg-[#DCD6F7]/30'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-[#7E7991] mb-1.5">
              Personal note (optional)
            </label>
            <textarea
              rows={3}
              value={reasonText}
              onChange={(e) => {
                setReasonText(e.target.value);
                setError('');
              }}
              placeholder="e.g., Had two surprise deadlines, will try earlier tomorrow..."
              className="w-full rounded-2xl border border-[#E5E0F5] bg-white px-3.5 py-2.5 text-sm text-[#514D60] placeholder-[#A8A3BA] focus:outline-none focus:ring-2 focus:ring-[#DCD6F7]"
            />
          </div>

          {error && <p className="text-xs font-semibold text-[#B85A7C]">{error}</p>}

          <div className="flex justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-2xl text-sm font-semibold bg-[#F6DCE8]/45 hover:bg-[#F6DCE8]/75 text-[#514D60] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-2xl text-sm font-bold bg-[#B4A7EE] hover:bg-[#A090E6] text-white shadow-xs transition-colors"
            >
              Save Reason
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
