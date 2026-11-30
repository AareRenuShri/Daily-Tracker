import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { Category, Habit, Priority, RecurrenceFrequency } from '../types';
import { CATEGORIES, KANHA_IMAGES, PASTEL_COLORS } from '../data/kanhaAssets';
import { useApp } from '../context/AppContext';
import { PixelFlower } from './PixelDecorations';
import { WEEKDAY_LABELS } from '../utils/dateUtils';

interface HabitFormModalProps {
  open: boolean;
  editingHabit?: Habit | null;
  onSave: (habitData: Omit<Habit, 'id' | 'createdAt'>) => void;
  onClose: () => void;
}

export function HabitFormModal({
  open,
  editingHabit,
  onSave,
  onClose,
}: HabitFormModalProps) {
  const { data } = useApp();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<Category>('Study');
  const [target, setTarget] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [frequency, setFrequency] = useState<RecurrenceFrequency>('daily');
  const [daysOfWeek, setDaysOfWeek] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);
  const [monthlyDay, setMonthlyDay] = useState<number>(1);
  const [preferredTime, setPreferredTime] = useState('');
  const [color, setColor] = useState<string>(PASTEL_COLORS[0].hex);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      if (editingHabit) {
        setName(editingHabit.name);
        setDescription(editingHabit.description);
        setCategory(editingHabit.category);
        setTarget(editingHabit.target);
        setPriority(editingHabit.priority);
        setFrequency(editingHabit.frequency ?? 'daily');
        setDaysOfWeek(editingHabit.daysOfWeek);
        setMonthlyDay(editingHabit.monthlyDay ?? 1);
        setPreferredTime(editingHabit.preferredTime || '');
        setColor(editingHabit.color);
      } else {
        setName('');
        setDescription('');
        setCategory('Study');
        setTarget('');
        setPriority('medium');
        setFrequency('daily');
        setDaysOfWeek([0, 1, 2, 3, 4, 5, 6]);
        setMonthlyDay(1);
        setPreferredTime('');
        setColor(PASTEL_COLORS[0].hex);
      }
      setError('');
    }
  }, [open, editingHabit]);

  if (!open) return null;

  const toggleDay = (d: number) => {
    if (frequency === 'weekly') {
      setDaysOfWeek([d]);
      return;
    }
    setDaysOfWeek((prev) =>
      prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d].sort()
    );
  };

  const handleFrequencyChange = (nextFreq: RecurrenceFrequency) => {
    setFrequency(nextFreq);
    setError('');
    if (nextFreq === 'daily') {
      setDaysOfWeek([0, 1, 2, 3, 4, 5, 6]);
    } else if (nextFreq === 'weekly') {
      setDaysOfWeek((prev) => [prev[0] ?? 0]); // default Sunday or first selected day
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter a habit or ritual name.');
      return;
    }
    if (frequency !== 'monthly' && daysOfWeek.length === 0) {
      setError('Please select at least one day of the week.');
      return;
    }
    onSave({
      name: name.trim(),
      description: description.trim(),
      category,
      target: target.trim(),
      priority,
      frequency,
      daysOfWeek: frequency === 'monthly' ? [] : daysOfWeek,
      monthlyDay: frequency === 'monthly' ? monthlyDay : undefined,
      preferredTime: preferredTime || undefined,
      color,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#514D60]/30 backdrop-blur-xs p-4">
      <div className="w-full max-w-lg rounded-3xl bg-[#FFFDF8] border-2 border-[#DCD6F7] shadow-xl p-6 animate-pop max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {data.profile.kanhaMode ? (
              <img
                src={KANHA_IMAGES.flowers}
                alt="Kanha with flowers"
                className="w-12 h-12 object-contain rounded-2xl bg-[#D9EFE3]/50 p-1"
              />
            ) : (
              <div className="w-12 h-12 rounded-2xl bg-[#D9EFE3]/50 flex items-center justify-center">
                <PixelFlower className="w-7 h-7" />
              </div>
            )}
            <div>
              <h3 className="font-pixel text-xl text-[#514D60]">
                {editingHabit ? 'Edit Recurring Task' : 'New Recurring Task'}
              </h3>
              <p className="text-xs text-[#7E7991]">
                Daily, weekly, or monthly — stays constant automatically
              </p>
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

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#6B667C] mb-1">
              Task / Habit Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError('');
              }}
              placeholder="e.g., Study 2 hours, Sunday Face Mask, Monthly Review"
              className="w-full rounded-2xl border border-[#E5E0F5] bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#DCD6F7]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#6B667C] mb-1">
              Description (optional)
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short note or intention..."
              className="w-full rounded-2xl border border-[#E5E0F5] bg-white px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#DCD6F7]"
            />
          </div>

          {/* Frequency selector: Daily / Weekly / Monthly */}
          <div>
            <label className="block text-xs font-bold text-[#6B667C] mb-1.5">
              How often should this repeat?
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'daily', label: 'Daily / Days' },
                  { id: 'weekly', label: 'Weekly (1x/wk)' },
                  { id: 'monthly', label: 'Monthly (1x/mo)' },
                ] as const
              ).map((opt) => (
                <button
                  type="button"
                  key={opt.id}
                  onClick={() => handleFrequencyChange(opt.id)}
                  className={`py-2 px-2 rounded-xl text-xs font-bold border transition-all ${
                    frequency === opt.id
                      ? 'bg-[#DCD6F7] border-[#A79AE5] text-[#514D60]'
                      : 'bg-white border-[#ECE8F6] text-[#7E7991]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {frequency === 'monthly' ? (
            <div>
              <label className="block text-xs font-bold text-[#6B667C] mb-1">
                Day of the Month (1–31)
              </label>
              <input
                type="number"
                min={1}
                max={31}
                value={monthlyDay}
                onChange={(e) => setMonthlyDay(Math.min(31, Math.max(1, Number(e.target.value) || 1)))}
                className="w-32 rounded-2xl border border-[#E5E0F5] bg-white px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#DCD6F7]"
              />
              <p className="text-[11px] text-[#7E7991] mt-1">
                Appears automatically on day {monthlyDay} of every month (and in Calendar).
              </p>
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-[#6B667C]">
                  {frequency === 'weekly' ? 'Pick the Day of the Week *' : 'Repeat On *'}
                </label>
                {frequency === 'daily' && (
                  <div className="flex gap-2 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setDaysOfWeek([0, 1, 2, 3, 4, 5, 6])}
                      className="text-[#7E6BC4] hover:underline font-semibold"
                    >
                      Every day
                    </button>
                    <button
                      type="button"
                      onClick={() => setDaysOfWeek([1, 2, 3, 4, 5])}
                      className="text-[#7E6BC4] hover:underline font-semibold"
                    >
                      Weekdays
                    </button>
                  </div>
                )}
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {WEEKDAY_LABELS.map((lbl, idx) => {
                  const active = daysOfWeek.includes(idx);
                  return (
                    <button
                      type="button"
                      key={lbl}
                      onClick={() => {
                        toggleDay(idx);
                        setError('');
                      }}
                      className={`py-2 rounded-xl text-xs font-bold transition-all border ${
                        active
                          ? 'bg-[#DCD6F7] border-[#A79AE5] text-[#514D60]'
                          : 'bg-white border-[#ECE8F6] text-[#8D88A0]'
                      }`}
                    >
                      {lbl}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#6B667C] mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                className="w-full rounded-2xl border border-[#E5E0F5] bg-white px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#DCD6F7]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#6B667C] mb-1">
                Target / Duration (optional)
              </label>
              <input
                type="text"
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                placeholder="e.g., 2 hours, 20 mins"
                className="w-full rounded-2xl border border-[#E5E0F5] bg-white px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#DCD6F7]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#6B667C] mb-1">Priority</label>
              <div className="flex gap-2">
                {(['low', 'medium', 'high'] as Priority[]).map((p) => (
                  <button
                    type="button"
                    key={p}
                    onClick={() => setPriority(p)}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold capitalize border transition-all ${
                      priority === p
                        ? p === 'high'
                          ? 'bg-[#F6DCE8] border-[#DF9BB8] text-[#514D60]'
                          : p === 'medium'
                          ? 'bg-[#F8EDC9] border-[#DEC473] text-[#514D60]'
                          : 'bg-[#D9EFE3] border-[#96CFAF] text-[#514D60]'
                        : 'bg-white border-[#ECE8F6] text-[#7E7991]'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#6B667C] mb-1">
                Preferred Time (optional)
              </label>
              <input
                type="time"
                value={preferredTime}
                onChange={(e) => setPreferredTime(e.target.value)}
                className="w-full rounded-2xl border border-[#E5E0F5] bg-white px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#DCD6F7]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#6B667C] mb-1.5">Card Pastel Tint</label>
            <div className="flex gap-2.5">
              {PASTEL_COLORS.map((c) => (
                <button
                  type="button"
                  key={c.hex}
                  onClick={() => setColor(c.hex)}
                  title={c.name}
                  className={`w-8 h-8 rounded-full border-2 transition-transform ${
                    color === c.hex ? 'scale-110 border-[#514D60]' : 'border-white shadow-xs'
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          </div>

          {error && <p className="text-xs font-semibold text-[#B85A7C]">{error}</p>}

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-2xl text-sm font-semibold bg-[#F6DCE8]/45 hover:bg-[#F6DCE8]/75 text-[#514D60]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-2xl text-sm font-bold bg-[#B4A7EE] hover:bg-[#A090E6] text-white shadow-xs"
            >
              {editingHabit ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
