import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Feather,
  Moon,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MoodType } from '../types';
import { addDays, getTodayKey } from '../utils/dateUtils';

interface JournalModalProps {
  open: boolean;
  onClose: () => void;
}

const JOURNAL_MOODS: Array<{ id: MoodType; label: string; emoji: string }> = [
  { id: 'happy', label: 'Radiant', emoji: '✨' },
  { id: 'calm', label: 'Peaceful', emoji: '🍃' },
  { id: 'grateful', label: 'Grateful', emoji: '🤍' },
  { id: 'focused', label: 'Focused', emoji: '🪷' },
  { id: 'tired', label: 'Tired', emoji: '🌙' },
  { id: 'cozy', label: 'Cozy', emoji: '☕' },
];

const JOURNAL_PROMPTS = [
  'What quiet moment stood out to you today?',
  'What is one small win worth remembering from today?',
  'What are three little things you feel grateful for right now?',
  'If today were a chapter in a book, what would its title be?',
  'What gave you energy today, and what drained it?',
  'What is one kind thing you can tell yourself tonight?',
];

function formatJournalDate(dateKey: string): { weekday: string; monthDay: string; year: string } {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return {
    weekday: dt.toLocaleDateString('en-US', { weekday: 'long' }),
    monthDay: dt.toLocaleDateString('en-US', { month: 'long', day: 'numeric' }),
    year: String(y),
  };
}

export function JournalModal({ open, onClose }: JournalModalProps) {
  const { data, updateReflection } = useApp();
  const isDark = data.profile.theme === 'dark';
  const today = getTodayKey();

  const [stage, setStage] = useState<'cover' | 'opening' | 'open' | 'closing-spread' | 'closing-cover'>('cover');
  const [dateKey, setDateKey] = useState<string>(today);
  const [flipDirection, setFlipDirection] = useState<'next' | 'prev' | null>(null);
  const [showIndex, setShowIndex] = useState(false);
  const [mobileSide, setMobileSide] = useState<'left' | 'right'>('right');
  const [savedPulse, setSavedPulse] = useState(false);

  const bodyRef = useRef<HTMLTextAreaElement | null>(null);
  const gratitudeRef = useRef<HTMLTextAreaElement | null>(null);

  // Reset to closed cover whenever the modal opens fresh
  useEffect(() => {
    if (open) {
      setStage('cover');
      setDateKey(today);
      setFlipDirection(null);
      setShowIndex(false);
      setMobileSide('right');
    }
  }, [open, today]);

  // Escape key closes modal
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const entry = data.reflections[dateKey];
  const bodyValue = entry?.journalBody ?? entry?.note ?? '';
  const titleValue = entry?.journalTitle ?? '';
  const gratitudeValue = entry?.journalGratitude ?? '';
  const promptValue = entry?.journalPrompt ?? '';
  const moodValue = entry?.mood;

  const savedDates = useMemo(() => {
    return Object.values(data.reflections)
      .filter(
        (r) =>
          (r.journalBody && r.journalBody.trim().length > 0) ||
          (r.note && r.note.trim().length > 0) ||
          (r.journalTitle && r.journalTitle.trim().length > 0) ||
          (r.journalGratitude && r.journalGratitude.trim().length > 0)
      )
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [data.reflections]);

  // Auto-grow textareas so long entries scroll smoothly within the page
  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.style.height = 'auto';
      bodyRef.current.style.height = `${Math.max(260, bodyRef.current.scrollHeight)}px`;
    }
  }, [bodyValue, dateKey, stage, mobileSide]);

  useEffect(() => {
    if (gratitudeRef.current) {
      gratitudeRef.current.style.height = 'auto';
      gratitudeRef.current.style.height = `${Math.max(64, gratitudeRef.current.scrollHeight)}px`;
    }
  }, [gratitudeValue, dateKey, stage, mobileSide]);

  const triggerSavedPulse = () => {
    setSavedPulse(true);
    window.setTimeout(() => setSavedPulse(false), 1200);
  };

  const handleOpenCover = () => {
    if (stage !== 'cover') return;
    setStage('opening');
    window.setTimeout(() => {
      setStage('open');
    }, 500);
  };

  const handleCloseCover = () => {
    if (stage !== 'open') return;
    setStage('closing-spread');
    window.setTimeout(() => {
      setStage('closing-cover');
      window.setTimeout(() => {
        setStage('cover');
      }, 500);
    }, 260);
  };

  const turnPage = (dir: 'prev' | 'next') => {
    if (flipDirection) return;
    const nextDate = addDays(dateKey, dir === 'next' ? 1 : -1);
    if (nextDate > today) return;

    setFlipDirection(dir);
    window.setTimeout(() => {
      setDateKey(nextDate);
    }, 320);
    window.setTimeout(() => {
      setFlipDirection(null);
    }, 700);
  };

  const jumpToDate = (target: string) => {
    if (target === dateKey || flipDirection) {
      setShowIndex(false);
      return;
    }
    const dir = target > dateKey ? 'next' : 'prev';
    setShowIndex(false);
    setFlipDirection(dir);
    window.setTimeout(() => {
      setDateKey(target);
    }, 320);
    window.setTimeout(() => {
      setFlipDirection(null);
    }, 700);
  };

  const cyclePrompt = () => {
    const idx = JOURNAL_PROMPTS.indexOf(promptValue);
    const nextPrompt = JOURNAL_PROMPTS[(idx + 1) % JOURNAL_PROMPTS.length];
    updateReflection(dateKey, { journalPrompt: nextPrompt });
    triggerSavedPulse();
  };

  if (!open) return null;

  const coverSrc = isDark ? 'images/journal-cover-night.jpg' : 'images/journal-cover-day.jpg';
  const dateParts = formatJournalDate(dateKey);
  const canGoNext = dateKey < today;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#120E1D]/65 backdrop-blur-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Close Button */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close Journal"
        className="fixed top-4 right-4 z-50 w-10 h-10 rounded-full bg-white/90 dark:bg-[#1C2336]/90 text-[#514D60] dark:text-[#EDE6D6] border border-[#E5DFF7] dark:border-[#32405E] shadow-md flex items-center justify-center hover:scale-105 transition-transform"
      >
        <X className="w-5 h-5" />
      </button>

      {/* STAGE 1 & 2: CLOSED / OPENING / CLOSING HARDCOVER */}
      {(stage === 'cover' || stage === 'opening' || stage === 'closing-cover') && (
        <div className="journal-perspective flex flex-col items-center">
          <div className="relative w-[270px] sm:w-[330px] aspect-[682/1024] journal-preserve-3d">
            {/* Inner paper page underneath the cover (visible as cover swings open/closed!) */}
            <div
              className={`absolute inset-0 rounded-r-2xl rounded-l-md border shadow-xl flex flex-col justify-center items-center p-6 text-center ${
                isDark
                  ? 'journal-paper-night border-[#313D5B] text-[#EDE6D6]'
                  : 'journal-paper-day border-[#DFD3BC] text-[#453D52]'
              }`}
            >
              <Feather className={`w-6 h-6 mb-2 ${isDark ? 'text-[#C9A962]' : 'text-[#8B7AC9]'}`} />
              <p className="font-journal-serif italic text-xl">{dateParts.monthDay}</p>
              <p className="text-xs opacity-50 mt-1">{dateParts.weekday}</p>
            </div>

            {/* Stacked paper thickness peeking on the right & bottom */}
            <div
              className={`absolute top-2 bottom-2 -right-2.5 w-3 rounded-r-lg border-y border-r ${
                isDark
                  ? 'bg-gradient-to-r from-[#2A3042] to-[#3B4258] border-[#4B5572]'
                  : 'bg-gradient-to-r from-[#EDE3D0] to-[#FAF3E6] border-[#D8CCB8]'
              }`}
            />
            <div
              className={`absolute top-3 bottom-3 -right-4 w-2 rounded-r-md border-y border-r ${
                isDark
                  ? 'bg-[#232838] border-[#3F4863]'
                  : 'bg-[#E6DAC4] border-[#CFC1AA]'
              }`}
            />

            {/* Swinging Front Hardcover */}
            <button
              type="button"
              onClick={handleOpenCover}
              className={`group relative w-full h-full journal-preserve-3d focus:outline-none cursor-pointer ${
                stage === 'opening'
                  ? 'animate-journal-cover-open'
                  : stage === 'closing-cover'
                  ? 'animate-journal-cover-close'
                  : 'hover:-translate-y-1.5 transition-transform duration-300'
              }`}
            >
              {/* Front Cover Face */}
              <div
                className={`absolute inset-0 journal-backface-hidden rounded-r-2xl rounded-l-md overflow-hidden shadow-2xl border ${
                  isDark ? 'border-[#3B4A6B]' : 'border-[#D5CBE8]'
                }`}
              >
                <img
                  src={coverSrc}
                  alt={isDark ? 'Night Journal Cover' : 'Day Journal Cover'}
                  className="w-full h-full object-cover block"
                />
                {/* Spine crease highlight */}
                <div className="pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-black/35 via-black/10 to-transparent" />
                <div className="pointer-events-none absolute inset-y-0 left-4 w-px bg-white/20" />
              </div>

              {/* Inner Cover Back-Face (seen mid-swing!) */}
              <div
                className={`absolute inset-0 journal-backface-hidden rounded-l-2xl rounded-r-md border ${
                  isDark ? 'bg-[#121829] border-[#2C3957]' : 'bg-[#EFE6D8] border-[#D8CCB8]'
                }`}
                style={{ transform: 'rotateY(180deg)' }}
              />
            </button>
          </div>

          <div className="mt-5 flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/90 dark:bg-[#1B2234]/90 border border-[#E7E2F7] dark:border-[#32405E] shadow-lg text-xs font-semibold text-[#514D60] dark:text-[#EDE6D6]">
            {isDark ? (
              <Moon className="w-3.5 h-3.5 text-[#E5C16C]" />
            ) : (
              <Sun className="w-3.5 h-3.5 text-[#8A75C9]" />
            )}
            <span>Tap cover to open your journal</span>
            <span className="opacity-50">·</span>
            <span className="opacity-75">
              {savedDates.length} {savedDates.length === 1 ? 'entry' : 'entries'}
            </span>
          </div>
        </div>
      )}

      {/* STAGE 3: OPEN / CLOSING 3D TWO-PAGE BOOK SPREAD */}
      {(stage === 'open' || stage === 'closing-spread') && (
        <div
          className={`journal-perspective w-full max-w-5xl ${
            stage === 'closing-spread' ? 'animate-journal-spread-hide' : 'animate-journal-spread-reveal'
          }`}
        >
          {/* Outer Hardcover Frame */}
          <div
            className={`relative rounded-[24px] sm:rounded-[28px] p-2 sm:p-3.5 shadow-2xl border transition-colors ${
              isDark
                ? 'bg-[#0F1524] border-[#2E3C5C] shadow-black/70'
                : 'bg-[#DDD4EE] border-[#C8BCE3] shadow-[#2E2545]/25'
            }`}
          >
            {/* Stacked Book Page Edges (Left & Right) */}
            <div
              className={`relative rounded-[18px] sm:rounded-[20px] p-1 sm:p-1.5 border ${
                isDark
                  ? 'bg-[#1D2437] border-[#313D5B]'
                  : 'bg-[#EFE6D5] border-[#DFD3BC]'
              }`}
            >
              {/* Silk Ribbon Bookmark at Center Top */}
              <div className="hidden md:block pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 z-30">
                <div
                  className={`w-5 h-11 rounded-t-sm shadow-md ${
                    isDark
                      ? 'bg-gradient-to-b from-[#D4AF37] to-[#A68422]'
                      : 'bg-gradient-to-b from-[#9D8AE0] to-[#7B66C5]'
                  }`}
                  style={{
                    clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 80%, 0 100%)',
                  }}
                />
              </div>

              {/* Inner Open Pages Container */}
              <div
                className={`relative rounded-[14px] sm:rounded-[16px] overflow-hidden border h-[78vh] max-h-[640px] min-h-[480px] flex flex-col md:grid md:grid-cols-2 ${
                  isDark
                    ? 'journal-paper-night border-[#2A344E] text-[#EDE6D6]'
                    : 'journal-paper-day border-[#E5DAC5] text-[#453D52]'
                }`}
              >
                {/* Center Spine Gutter Shadow (Desktop) */}
                <div
                  className={`hidden md:block pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-10 z-20 ${
                    isDark
                      ? 'bg-gradient-to-r from-transparent via-black/45 to-transparent'
                      : 'bg-gradient-to-r from-transparent via-[#5E4F3D]/14 to-transparent'
                  }`}
                />
                <div
                  className={`hidden md:block pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-px z-20 ${
                    isDark ? 'bg-black/50' : 'bg-[#C9BBA3]/60'
                  }`}
                />

                {/* Mobile Page Switcher */}
                <div
                  className={`flex md:hidden items-center justify-between px-4 py-2.5 border-b text-xs font-bold ${
                    isDark ? 'border-[#2A344E] bg-[#121828]/70' : 'border-[#E7DEC9] bg-[#F7EFE0]/80'
                  }`}
                >
                  <button
                    type="button"
                    onClick={handleCloseCover}
                    className="inline-flex items-center gap-1 opacity-75 hover:opacity-100"
                  >
                    <BookOpen className="w-3.5 h-3.5" /> Cover
                  </button>
                  <div className="flex rounded-full p-0.5 bg-black/5 dark:bg-white/10">
                    <button
                      type="button"
                      onClick={() => setMobileSide('left')}
                      className={`px-3 py-1 rounded-full transition-colors ${
                        mobileSide === 'left'
                          ? isDark
                            ? 'bg-[#2A3654] text-[#F5E6C4]'
                            : 'bg-white text-[#514D60] shadow-xs'
                          : 'opacity-65'
                      }`}
                    >
                      Reflect
                    </button>
                    <button
                      type="button"
                      onClick={() => setMobileSide('right')}
                      className={`px-3 py-1 rounded-full transition-colors ${
                        mobileSide === 'right'
                          ? isDark
                            ? 'bg-[#2A3654] text-[#F5E6C4]'
                            : 'bg-white text-[#514D60] shadow-xs'
                          : 'opacity-65'
                      }`}
                    >
                      Write
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowIndex((v) => !v)}
                    className="inline-flex items-center gap-1 opacity-75 hover:opacity-100"
                  >
                    <CalendarIcon className="w-3.5 h-3.5" /> Index
                  </button>
                </div>

                {/* LEFT PAGE: Date, Mood, Prompt & Gratitude */}
                <div
                  className={`${
                    mobileSide === 'left' ? 'flex' : 'hidden md:flex'
                  } flex-1 min-h-0 flex-col justify-between p-5 sm:p-7 md:pr-9 overflow-y-auto journal-scroll`}
                >
                  <div className="space-y-5">
                    {/* Top Page Controls */}
                    <div className="hidden md:flex items-center justify-between text-xs">
                      <button
                        type="button"
                        onClick={handleCloseCover}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-semibold transition-colors ${
                          isDark
                            ? 'text-[#C8BEA8] hover:bg-white/10'
                            : 'text-[#6D647D] hover:bg-black/5'
                        }`}
                      >
                        <BookOpen className="w-3.5 h-3.5" /> Close Cover
                      </button>

                      <div className="relative">
                        <button
                          type="button"
                          onClick={() => setShowIndex((v) => !v)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-semibold transition-colors ${
                            isDark
                              ? 'text-[#E5C16C] hover:bg-white/10'
                              : 'text-[#6F5BBF] hover:bg-black/5'
                          }`}
                        >
                          <CalendarIcon className="w-3.5 h-3.5" /> Entries ({savedDates.length})
                        </button>
                      </div>
                    </div>

                    {/* Entries Index Drawer */}
                    {showIndex && (
                      <div
                        className={`rounded-2xl p-3 border text-xs space-y-2 max-h-44 overflow-y-auto ${
                          isDark
                            ? 'bg-[#101624] border-[#2E3A59]'
                            : 'bg-white/80 border-[#E5DAC5]'
                        }`}
                      >
                        <div className="flex items-center justify-between font-bold opacity-80">
                          <span>Saved Journal Pages</span>
                          {dateKey !== today && (
                            <button
                              type="button"
                              onClick={() => jumpToDate(today)}
                              className={isDark ? 'text-[#E5C16C]' : 'text-[#6F5BBF]'}
                            >
                              Jump to Today
                            </button>
                          )}
                        </div>
                        {savedDates.length === 0 ? (
                          <p className="opacity-60 italic">No written pages yet — start today&apos;s page!</p>
                        ) : (
                          <div className="space-y-1">
                            {savedDates.map((r) => (
                              <button
                                key={r.date}
                                type="button"
                                onClick={() => jumpToDate(r.date)}
                                className={`w-full text-left px-2.5 py-1.5 rounded-xl flex items-center justify-between transition-colors ${
                                  r.date === dateKey
                                    ? isDark
                                      ? 'bg-[#26324F] text-[#F5E6C4]'
                                      : 'bg-[#EDE6FA] text-[#453D52]'
                                    : 'hover:bg-black/5 dark:hover:bg-white/5'
                                }`}
                              >
                                <span className="font-semibold truncate">
                                  {r.journalTitle || r.date}
                                </span>
                                <span className="opacity-60 text-[11px] shrink-0 ml-2">
                                  {r.date}
                                </span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Editorial Date Heading */}
                    <div className="pt-1">
                      <div
                        className={`text-[11px] uppercase tracking-[0.22em] font-bold ${
                          isDark ? 'text-[#C9A962]' : 'text-[#8B7AC9]'
                        }`}
                      >
                        {dateParts.weekday} · {dateParts.year}
                      </div>
                      <h2 className="font-journal-serif text-3xl sm:text-4xl font-semibold italic mt-0.5 leading-tight">
                        {dateParts.monthDay}
                      </h2>
                      <div
                        className={`mt-3 h-px w-24 ${
                          isDark
                            ? 'bg-gradient-to-r from-[#C9A962]/60 to-transparent'
                            : 'bg-gradient-to-r from-[#B8A7E5] to-transparent'
                        }`}
                      />
                    </div>

                    {/* Mood Selector */}
                    <div>
                      <div className="text-[11px] uppercase tracking-[0.16em] font-bold opacity-60 mb-2">
                        Today&apos;s Vibe
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {JOURNAL_MOODS.map((m) => {
                          const active = moodValue === m.id;
                          return (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => {
                                updateReflection(dateKey, { mood: active ? undefined : m.id });
                                triggerSavedPulse();
                              }}
                              className={`px-2.5 py-1 rounded-full text-xs font-semibold border transition-all ${
                                active
                                  ? isDark
                                    ? 'bg-[#2A3754] border-[#C9A962]/60 text-[#F7E7C4]'
                                    : 'bg-[#ECE6FA] border-[#B8A7E5] text-[#453D52]'
                                  : isDark
                                  ? 'border-[#2D3854] text-[#B8B2A6] hover:border-[#495A82]'
                                  : 'border-[#E6DBC7] text-[#7A7088] hover:border-[#C8B9E8]'
                              }`}
                            >
                              {m.emoji} {m.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Gentle Reflection Prompt */}
                    <div
                      className={`rounded-2xl p-3.5 border ${
                        isDark
                          ? 'bg-[#111726]/70 border-[#28334E]'
                          : 'bg-[#F6EFE2]/80 border-[#E8DCC7]'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span
                          className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] ${
                            isDark ? 'text-[#C9A962]' : 'text-[#7E6BC4]'
                          }`}
                        >
                          <Sparkles className="w-3 h-3" /> Gentle Prompt
                        </span>
                        <button
                          type="button"
                          onClick={cyclePrompt}
                          className={`text-[11px] font-bold hover:underline ${
                            isDark ? 'text-[#E5C16C]' : 'text-[#6F5BBF]'
                          }`}
                        >
                          {promptValue ? 'Next prompt' : 'Inspire me'}
                        </button>
                      </div>
                      <p className="font-journal-serif italic text-base leading-snug opacity-85">
                        {promptValue || 'Tap “Inspire me” for a gentle reflection prompt, or write freely on the opposite page.'}
                      </p>
                    </div>

                    {/* Gratitude / Highlight */}
                    <div>
                      <div className="text-[11px] uppercase tracking-[0.16em] font-bold opacity-60 mb-1.5">
                        Grateful For / Highlight
                      </div>
                      <textarea
                        ref={gratitudeRef}
                        rows={2}
                        value={gratitudeValue}
                        onChange={(e) => {
                          updateReflection(dateKey, { journalGratitude: e.target.value });
                          triggerSavedPulse();
                        }}
                        placeholder="A warm cup of tea, a kind message, a quiet sunset..."
                        className="journal-paper-textarea w-full resize-none overflow-hidden text-sm leading-relaxed focus:outline-none placeholder:opacity-45"
                      />
                    </div>
                  </div>

                  {/* Left Bottom Page Navigation */}
                  <div className="pt-4 flex items-center justify-between text-xs">
                    <button
                      type="button"
                      onClick={() => turnPage('prev')}
                      disabled={Boolean(flipDirection)}
                      className={`inline-flex items-center gap-1 font-semibold px-3 py-1.5 rounded-full transition-colors ${
                        isDark
                          ? 'text-[#D7CEBC] hover:bg-white/10'
                          : 'text-[#635975] hover:bg-black/5'
                      }`}
                    >
                      <ChevronLeft className="w-4 h-4" /> Earlier Day
                    </button>
                    <span className="font-journal-serif italic text-sm opacity-50">
                      {dateKey === today ? 'Today' : dateKey}
                    </span>
                  </div>
                </div>

                {/* RIGHT PAGE: Unlined Editorial Writing Canvas */}
                <div
                  className={`${
                    mobileSide === 'right' ? 'flex' : 'hidden md:flex'
                  } flex-1 min-h-0 flex-col justify-between p-5 sm:p-7 md:pl-9 overflow-y-auto journal-scroll`}
                >
                  <div className="flex-1 flex flex-col">
                    <div className="flex items-center justify-between mb-3">
                      <span
                        className={`inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] font-bold ${
                          isDark ? 'text-[#C9A962]' : 'text-[#8B7AC9]'
                        }`}
                      >
                        <Feather className="w-3.5 h-3.5" /> Journal Page
                      </span>
                      <span
                        className={`text-[11px] font-semibold transition-opacity duration-300 ${
                          savedPulse ? 'opacity-80' : 'opacity-40'
                        }`}
                      >
                        {savedPulse ? 'Saved' : 'Auto-saved'}
                      </span>
                    </div>

                    {/* Optional Entry Title */}
                    <input
                      type="text"
                      value={titleValue}
                      onChange={(e) => {
                        updateReflection(dateKey, { journalTitle: e.target.value });
                        triggerSavedPulse();
                      }}
                      placeholder="Give today a title..."
                      className="journal-paper-input font-journal-serif text-2xl sm:text-[28px] font-semibold w-full focus:outline-none placeholder:opacity-35 mb-3"
                    />

                    {/* Pure Unlined Editorial Canvas */}
                    <textarea
                      ref={bodyRef}
                      value={bodyValue}
                      onChange={(e) => {
                        updateReflection(dateKey, {
                          journalBody: e.target.value,
                          note: e.target.value,
                        });
                        triggerSavedPulse();
                      }}
                      placeholder="Write freely... your thoughts, stories, and quiet moments belong here."
                      className="journal-paper-textarea w-full resize-none overflow-hidden min-h-[260px] text-[15px] leading-[1.8] focus:outline-none placeholder:opacity-40"
                    />
                  </div>

                  {/* Right Bottom Page Navigation */}
                  <div className="pt-4 flex items-center justify-between text-xs">
                    <button
                      type="button"
                      onClick={() => turnPage('prev')}
                      disabled={Boolean(flipDirection)}
                      className={`md:hidden inline-flex items-center gap-1 font-semibold px-3 py-1.5 rounded-full transition-colors ${
                        isDark
                          ? 'text-[#D7CEBC] hover:bg-white/10'
                          : 'text-[#635975] hover:bg-black/5'
                      }`}
                    >
                      <ChevronLeft className="w-4 h-4" /> Earlier
                    </button>
                    <span className="hidden md:inline font-journal-serif italic text-sm opacity-45">
                      Qwest Keepsake
                    </span>
                    <button
                      type="button"
                      onClick={() => turnPage('next')}
                      disabled={!canGoNext || Boolean(flipDirection)}
                      className={`inline-flex items-center gap-1 font-semibold px-3 py-1.5 rounded-full transition-colors ${
                        canGoNext
                          ? isDark
                            ? 'text-[#E5C16C] hover:bg-white/10'
                            : 'text-[#6F5BBF] hover:bg-black/5'
                          : 'opacity-30 cursor-not-allowed'
                      }`}
                    >
                      Next Day <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* 3D ANIMATED TURNING PAGE LEAF OVERLAY */}
                {flipDirection && (
                  <div
                    className={`hidden md:block pointer-events-none absolute inset-y-0 w-1/2 z-30 journal-preserve-3d ${
                      flipDirection === 'next'
                        ? 'right-0 animate-journal-flip-next'
                        : 'left-0 animate-journal-flip-prev'
                    }`}
                  >
                    {/* Front of turning leaf */}
                    <div
                      className={`absolute inset-0 journal-backface-hidden rounded-r-[14px] ${
                        isDark ? 'journal-paper-night' : 'journal-paper-day'
                      }`}
                    >
                      <div
                        className="absolute inset-0"
                        style={{
                          background:
                            flipDirection === 'next'
                              ? 'linear-gradient(to right, rgba(0,0,0,0.08), transparent 22%, rgba(0,0,0,0.05))'
                              : 'linear-gradient(to left, rgba(0,0,0,0.08), transparent 22%, rgba(0,0,0,0.05))',
                        }}
                      />
                    </div>
                    {/* Back of turning leaf */}
                    <div
                      className={`absolute inset-0 journal-backface-hidden rounded-l-[14px] ${
                        isDark ? 'journal-paper-night' : 'journal-paper-day'
                      }`}
                      style={{ transform: 'rotateY(180deg)' }}
                    >
                      <div
                        className="absolute inset-0"
                        style={{
                          background: 'linear-gradient(to left, rgba(0,0,0,0.08), transparent 24%)',
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
