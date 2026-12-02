import React, { useEffect, useMemo, useRef, useState } from 'react';
import { PageFlip } from 'page-flip';
import {
  BookOpen,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Moon,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getDailySakhiQuote } from '../data/kanhaAssets';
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

const DAILY_JOURNAL_QUOTES = [
  'Small, quiet steps every day build a life you are proud to look back on.',
  'Be gentle with yourself today — growth often happens in the quietest moments.',
  'You do not have to finish everything today; just begin with one honest step.',
  'Every morning brings a fresh blank page waiting for your story.',
  'Peace is found when you slow down enough to notice the good already here.',
  'Consistency is simply showing up for yourself with kindness, one day at a time.',
  'Let today be softer than yesterday and brighter than you expected.',
  'Your calm focus is stronger than any distraction.',
  'Little joys remembered on paper become treasures you can revisit forever.',
  'Trust the pace you are moving at; even steady rivers reach the sea.',
  'Give your best to what matters today, and let the rest wait peacefully.',
  'Gratitude turns ordinary days into memories worth keeping.',
  'A rested mind and a hopeful heart can carry you through anything.',
  'Celebrate the small wins — they are the quiet architecture of big dreams.',
];

function getDailyJournalQuote(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const daySeed = y * 372 + m * 31 + d;
  return DAILY_JOURNAL_QUOTES[daySeed % DAILY_JOURNAL_QUOTES.length];
}

function formatJournalDate(dateKey: string): { weekday: string; monthDay: string; year: string } {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return {
    weekday: dt.toLocaleDateString('en-US', { weekday: 'long' }),
    monthDay: dt.toLocaleDateString('en-US', { month: 'long', day: 'numeric' }),
    year: String(y),
  };
}

function buildDateRange(startDate: string, endDate: string): string[] {
  const result: string[] = [];
  let cur = startDate <= endDate ? startDate : endDate;
  // Safety cap at 120 days so DOM stays fast
  let guard = 0;
  while (cur <= endDate && guard < 120) {
    result.push(cur);
    cur = addDays(cur, 1);
    guard += 1;
  }
  return result;
}

export function JournalModal({ open, onClose }: JournalModalProps) {
  const { data, updateReflection } = useApp();
  const isDark = data.profile.theme === 'dark';
  const kanhaMode = Boolean(data.profile.kanhaMode);
  const today = getTodayKey();
  const startDate = data.firstUsedDate || today;

  const bookElRef = useRef<HTMLDivElement | null>(null);
  const pageFlipRef = useRef<PageFlip | null>(null);
  const cascadeTargetRef = useRef<number | null>(null);
  const openTimerRef = useRef<number | null>(null);

  const [currentPage, setCurrentPage] = useState(0);
  const [showIndex, setShowIndex] = useState(false);
  const [savedPulse, setSavedPulse] = useState(false);

  const dates = useMemo(() => buildDateRange(startDate, today), [startDate, today]);
  const INTRO_PAGES = 4; // Pages 1-2: Title endpaper, Pages 3-4: Epigraph endpaper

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

  // Initialize StPageFlip when modal opens
  useEffect(() => {
    if (!open || !bookElRef.current) return;

    setCurrentPage(0);
    setShowIndex(false);

    const container = bookElRef.current;
    const pageEls = container.querySelectorAll<HTMLElement>('.stf-journal-page');
    if (pageEls.length === 0) return;

    const pf = new PageFlip(container, {
      width: 440,
      height: 580,
      size: 'stretch',
      minWidth: 280,
      maxWidth: 480,
      minHeight: 400,
      maxHeight: 620,
      maxShadowOpacity: 0.48,
      drawShadow: true,
      showCover: true,
      usePortrait: true,
      useMouseEvents: false,
      flippingTime: 650,
      mobileScrollSupport: false,
    });

    pf.loadFromHTML(pageEls);
    pf.on('flip', (e: { data?: number | string }) => {
      if (typeof e.data === 'number') {
        setCurrentPage(e.data);
      }
    });

    pf.on('changeState', (e: { data?: number | string }) => {
      if (e.data !== 'read' || cascadeTargetRef.current === null) return;
      const target = cascadeTargetRef.current;
      const cur = pf.getCurrentPageIndex();

      if (cur < target) {
        if (target - cur > 6) {
          pf.turnToPage(target - 4);
        }
        window.setTimeout(() => {
          pf.flipNext('bottom');
        }, 25);
      } else if (cur > target) {
        if (cur - target > 6) {
          pf.turnToPage(target + 4);
        }
        window.setTimeout(() => {
          pf.flipPrev('top');
        }, 25);
      } else {
        cascadeTargetRef.current = null;
        pf.getSettings().flippingTime = 650;
      }
    });

    pageFlipRef.current = pf;

    return () => {
      cascadeTargetRef.current = null;
      if (openTimerRef.current) {
        window.clearTimeout(openTimerRef.current);
        openTimerRef.current = null;
      }
      try {
        pf.destroy();
      } catch {
        // ignore cleanup error
      }
      pageFlipRef.current = null;
    };
  }, [open, dates.length]);

  // Escape key closes modal
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const triggerSavedPulse = () => {
    setSavedPulse(true);
    window.setTimeout(() => setSavedPulse(false), 1200);
  };

  const startCascadeToToday = () => {
    const pf = pageFlipRef.current;
    if (!pf) return;
    if (openTimerRef.current) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    const todayLeftIndex = 1 + INTRO_PAGES + (dates.length - 1) * 2;
    cascadeTargetRef.current = todayLeftIndex;
    pf.getSettings().flippingTime = 240;
    pf.flipNext('bottom');
  };

  const handleOpenCover = () => {
    const pf = pageFlipRef.current;
    if (!pf) return;
    if (openTimerRef.current) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    cascadeTargetRef.current = null;
    pf.getSettings().flippingTime = 520;
    pf.flipNext('bottom');

    // Pause on the Starting Page (name + daily quote) before cascading to Today
    openTimerRef.current = window.setTimeout(() => {
      startCascadeToToday();
    }, 1550);
  };

  const handleCloseCover = () => {
    const pf = pageFlipRef.current;
    setShowIndex(false);
    if (openTimerRef.current) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (!pf) return;
    cascadeTargetRef.current = 0;
    pf.getSettings().flippingTime = 220;
    if (pf.getCurrentPageIndex() > 6) {
      pf.turnToPage(5);
    }
    pf.flipPrev('top');
  };

  const handleFlipPrev = () => {
    cascadeTargetRef.current = null;
    if (pageFlipRef.current) {
      pageFlipRef.current.getSettings().flippingTime = 650;
      pageFlipRef.current.flipPrev('bottom');
    }
  };

  const handleFlipNext = () => {
    cascadeTargetRef.current = null;
    if (pageFlipRef.current) {
      pageFlipRef.current.getSettings().flippingTime = 650;
      pageFlipRef.current.flipNext('bottom');
    }
  };

  const jumpToDate = (targetDate: string) => {
    setShowIndex(false);
    const idx = dates.indexOf(targetDate);
    if (idx === -1) return;
    cascadeTargetRef.current = null;
    if (pageFlipRef.current) {
      pageFlipRef.current.getSettings().flippingTime = 650;
      const targetPage = 1 + INTRO_PAGES + idx * 2;
      pageFlipRef.current.flip(targetPage, 'bottom');
    }
  };

  if (!open) return null;

  const coverSrc = isDark ? 'images/journal-cover-night.jpg' : 'images/journal-cover-day.jpg';

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center p-3 sm:p-6 bg-[#120E1D]/65 backdrop-blur-md overflow-hidden"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Close Modal Button */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close Journal"
        className="fixed top-4 right-4 z-50 w-10 h-10 rounded-full bg-white/90 dark:bg-[#1C2336]/90 text-[#514D60] dark:text-[#EDE6D6] border border-[#E5DFF7] dark:border-[#32405E] shadow-md flex items-center justify-center hover:scale-105 transition-transform"
      >
        <X className="w-5 h-5" />
      </button>

      {/* StPageFlip Book Container */}
      <div className="w-full max-w-[960px] flex flex-col items-center justify-center">
        <div
          className={`w-full flex justify-center transition-transform duration-700 ease-in-out ${
            currentPage === 0 ? 'md:-translate-x-1/4' : 'md:translate-x-0'
          }`}
        >
          <div
            ref={bookElRef}
            className="mx-auto"
            style={{ width: '100%', maxWidth: 920 }}
          >
          {/* PAGE 0: HARD FRONT COVER */}
          <div
            className="stf-journal-page"
            data-density="hard"
          >
            <button
              type="button"
              onClick={handleOpenCover}
              aria-label="Open Journal Cover"
              className={`relative w-full h-full rounded-r-2xl overflow-hidden shadow-2xl border focus:outline-none cursor-pointer block ${
                isDark ? 'border-[#3B4A6B]' : 'border-[#D5CBE8]'
              }`}
            >
              <img
                src={coverSrc}
                alt={isDark ? 'Night Journal Cover' : 'Day Journal Cover'}
                className="w-full h-full object-cover block"
              />
              <div className="pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-black/35 via-black/10 to-transparent" />
              <div className="pointer-events-none absolute inset-y-0 left-4 w-px bg-white/25" />
            </button>
          </div>

          {/* PAGE 1 & 2: INSIDE COVER + STARTING PAGE (Name & Daily Quote) */}
          <div className="stf-journal-page">
            <div
              className={`h-full w-full flex flex-col justify-center items-center p-8 text-center border-r ${
                isDark
                  ? 'bg-[#121829] border-[#2A344E] text-[#C9A962]'
                  : 'bg-[#F3ECE0] border-[#E5DAC5] text-[#6F5BBF]'
              }`}
            >
              <div className="w-14 h-px bg-current opacity-35 mb-4" />
              <p className="font-journal-cursive text-3xl opacity-80">Keepsake Edition</p>
              <p className="text-[11px] uppercase tracking-[0.2em] font-semibold opacity-55 mt-2">
                {formatJournalDate(today).weekday} · {formatJournalDate(today).monthDay}
              </p>
              <div className="w-14 h-px bg-current opacity-35 mt-4" />
            </div>
          </div>

          <div className="stf-journal-page">
            <div
              className={`h-full w-full flex flex-col justify-center items-center p-7 sm:p-9 text-center ${
                isDark ? 'journal-paper-night text-[#EDE6D6]' : 'journal-paper-day text-[#453D52]'
              }`}
            >
              <span className="text-[11px] uppercase tracking-[0.25em] font-bold opacity-55">
                This Journal Belongs To
              </span>
              <h3 className="font-journal-cursive text-5xl font-normal mt-2 mb-4">
                {data.profile.name || 'y/n'}
              </h3>
              <div
                className={`w-20 h-px mb-5 ${
                  isDark ? 'bg-[#C9A962]/45' : 'bg-[#B8A7E5]'
                }`}
              />
              <p className="font-journal-cursive text-2xl leading-relaxed opacity-85 max-w-xs">
                “{kanhaMode ? getDailySakhiQuote(today) : getDailyJournalQuote(today)}”
              </p>
              <button
                type="button"
                onClick={startCascadeToToday}
                className={`mt-6 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition-colors ${
                  isDark
                    ? 'bg-[#26324F] text-[#E5C16C] hover:bg-[#314064]'
                    : 'bg-[#EDE6FA] text-[#6F5BBF] hover:bg-[#E1D6F7]'
                }`}
              >
                Today&apos;s Page <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* PAGE 3 & 4: QUIET EPIGRAPH SPREAD */}
          <div className="stf-journal-page">
            <div
              className={`h-full w-full flex flex-col justify-center items-center p-8 text-center border-r ${
                isDark
                  ? 'journal-paper-night border-[#2A344E] text-[#EDE6D6]'
                  : 'journal-paper-day border-[#E5DAC5] text-[#453D52]'
              }`}
            >
              <p className="font-journal-cursive text-2xl opacity-55 max-w-xs leading-relaxed">
                “Every day holds a small story worth keeping.”
              </p>
            </div>
          </div>

          <div className="stf-journal-page">
            <div
              className={`h-full w-full flex flex-col justify-center items-center p-8 text-center ${
                isDark ? 'journal-paper-night text-[#EDE6D6]' : 'journal-paper-day text-[#453D52]'
              }`}
            >
              <BookOpen className="w-6 h-6 opacity-30" />
            </div>
          </div>

          {/* INNER PAGES: 2 PAGES PER DAY (startDate .. today) */}
          {dates.map((dateKey, dayIdx) => {
            const entry = data.reflections[dateKey];
            const bodyValue = entry?.journalBody ?? entry?.note ?? '';
            const titleValue = entry?.journalTitle ?? '';
            const gratitudeValue = entry?.journalGratitude ?? '';
            const promptValue = entry?.journalPrompt ?? '';
            const moodValue = entry?.mood;
            const dateParts = formatJournalDate(dateKey);
            const hasPrev = dayIdx > 0;
            const hasNext = dayIdx < dates.length - 1;

            return (
              <React.Fragment key={dateKey}>
                {/* LEFT PAGE: Date, Mood, Prompt & Gratitude */}
                <div className="stf-journal-page">
                  <div
                    className={`h-full w-full flex flex-col justify-between p-5 sm:p-7 overflow-y-auto journal-scroll border-r ${
                      isDark
                        ? 'journal-paper-night border-[#2A344E] text-[#EDE6D6]'
                        : 'journal-paper-day border-[#E5DAC5] text-[#453D52]'
                    }`}
                  >
                    <div className="space-y-4">
                      {/* Top Controls */}
                      <div className="flex items-center justify-between text-xs">
                        <button
                          type="button"
                          onClick={handleCloseCover}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-semibold transition-colors ${
                            isDark ? 'text-[#C8BEA8] hover:bg-white/10' : 'text-[#6D647D] hover:bg-black/5'
                          }`}
                        >
                          <BookOpen className="w-3.5 h-3.5" /> Close Cover
                        </button>

                        <button
                          type="button"
                          onClick={() => setShowIndex((v) => !v)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-semibold transition-colors ${
                            isDark ? 'text-[#E5C16C] hover:bg-white/10' : 'text-[#6F5BBF] hover:bg-black/5'
                          }`}
                        >
                          <CalendarIcon className="w-3.5 h-3.5" /> Entries ({savedDates.length})
                        </button>
                      </div>

                      {/* Entries Index Drawer */}
                      {showIndex && (
                        <div
                          className={`rounded-2xl p-3 border text-xs space-y-2 max-h-36 overflow-y-auto journal-scroll ${
                            isDark ? 'bg-[#101624] border-[#2E3A59]' : 'bg-white/85 border-[#E5DAC5]'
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
                                  <span className="font-semibold truncate">{r.journalTitle || r.date}</span>
                                  <span className="opacity-60 text-[11px] shrink-0 ml-2">{r.date}</span>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Editorial Date Heading */}
                      <div className="pt-0.5">
                        <div
                          className={`text-[11px] uppercase tracking-[0.22em] font-bold ${
                            isDark ? 'text-[#C9A962]' : 'text-[#8B7AC9]'
                          }`}
                        >
                          {dateParts.weekday} · {dateParts.year}
                        </div>
                        <h2 className="font-journal-cursive text-4xl sm:text-[44px] font-normal mt-0.5 leading-tight">
                          {dateParts.monthDay}
                        </h2>
                        <div
                          className={`mt-2.5 h-px w-24 ${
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
                          isDark ? 'bg-[#111726]/70 border-[#28334E]' : 'bg-[#F6EFE2]/80 border-[#E8DCC7]'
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
                            onClick={() => {
                              const idx = JOURNAL_PROMPTS.indexOf(promptValue);
                              const nextPrompt = JOURNAL_PROMPTS[(idx + 1) % JOURNAL_PROMPTS.length];
                              updateReflection(dateKey, { journalPrompt: nextPrompt });
                              triggerSavedPulse();
                            }}
                            className={`text-[11px] font-bold hover:underline ${
                              isDark ? 'text-[#E5C16C]' : 'text-[#6F5BBF]'
                            }`}
                          >
                            {promptValue ? 'Next prompt' : 'Inspire me'}
                          </button>
                        </div>
                        <p className="font-journal-cursive text-[21px] font-normal leading-snug opacity-90">
                          {promptValue ||
                            'Tap “Inspire me” for a gentle reflection prompt, or write freely on the opposite page.'}
                        </p>
                      </div>

                      {/* Gratitude / Highlight */}
                      <div>
                        <div className="text-[11px] uppercase tracking-[0.16em] font-bold opacity-60 mb-1.5">
                          Grateful For / Highlight
                        </div>
                        <textarea
                          rows={3}
                          value={gratitudeValue}
                          onChange={(e) => {
                            updateReflection(dateKey, { journalGratitude: e.target.value });
                            triggerSavedPulse();
                          }}
                          placeholder="A warm cup of tea, a kind message, a quiet sunset..."
                          className="journal-paper-textarea font-journal-cursive w-full resize-none text-[19px] font-normal leading-[1.7] focus:outline-none placeholder:opacity-45"
                        />
                      </div>
                    </div>

                    {/* Left Bottom Page Navigation */}
                    <div className="pt-4 flex items-center justify-between text-xs shrink-0">
                      <button
                        type="button"
                        onClick={handleFlipPrev}
                        disabled={!hasPrev}
                        className={`inline-flex items-center gap-1 font-semibold px-3 py-1.5 rounded-full transition-colors ${
                          hasPrev
                            ? isDark
                              ? 'text-[#D7CEBC] hover:bg-white/10'
                              : 'text-[#635975] hover:bg-black/5'
                            : 'opacity-30 cursor-not-allowed'
                        }`}
                      >
                        <ChevronLeft className="w-4 h-4" /> Earlier Day
                      </button>
                      <span className="hidden md:inline font-journal-serif italic text-sm opacity-50">
                        {dateKey === today ? 'Today' : dateKey}
                      </span>
                      <button
                        type="button"
                        onClick={handleFlipNext}
                        className={`md:hidden inline-flex items-center gap-1 font-semibold px-3 py-1.5 rounded-full transition-colors ${
                          isDark ? 'text-[#E5C16C] hover:bg-white/10' : 'text-[#6F5BBF] hover:bg-black/5'
                        }`}
                      >
                        Write <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* RIGHT PAGE: Unlined Editorial Writing Canvas */}
                <div className="stf-journal-page">
                  <div
                    className={`h-full w-full flex flex-col justify-between p-5 sm:p-7 overflow-y-auto journal-scroll ${
                      isDark ? 'journal-paper-night text-[#EDE6D6]' : 'journal-paper-day text-[#453D52]'
                    }`}
                  >
                    <div className="flex-1 flex flex-col">
                      <div className="flex items-center justify-between mb-3 shrink-0">
                        <span
                          className={`inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] font-bold ${
                            isDark ? 'text-[#C9A962]' : 'text-[#8B7AC9]'
                          }`}
                        >
                          {kanhaMode ? (
                            <img
                              src="images/peacock-feather.png"
                              alt="Peacock feather"
                              className="w-4 h-4 object-contain"
                            />
                          ) : (
                            <BookOpen className="w-3.5 h-3.5" />
                          )}{' '}
                          Journal Page
                        </span>
                        <span
                          className={`text-[11px] font-semibold transition-opacity duration-300 ${
                            savedPulse ? 'opacity-85' : 'opacity-40'
                          }`}
                        >
                          {savedPulse ? 'Saved' : 'Auto-saved'}
                        </span>
                      </div>

                      {/* Entry Title */}
                      <input
                        type="text"
                        value={titleValue}
                        onChange={(e) => {
                          updateReflection(dateKey, { journalTitle: e.target.value });
                          triggerSavedPulse();
                        }}
                        placeholder="Give today a title..."
                        className="journal-paper-input font-journal-cursive text-3xl sm:text-[34px] font-normal w-full focus:outline-none placeholder:opacity-35 mb-3 shrink-0"
                      />

                      {/* Pure Unlined Editorial Writing Canvas */}
                      <textarea
                        value={bodyValue}
                        onChange={(e) => {
                          updateReflection(dateKey, {
                            journalBody: e.target.value,
                            note: e.target.value,
                          });
                          triggerSavedPulse();
                        }}
                        placeholder="Write freely... your thoughts, stories, and quiet moments belong here."
                        className="journal-paper-textarea font-journal-cursive flex-1 min-h-[260px] w-full resize-none text-[21px] font-normal leading-[1.85] focus:outline-none placeholder:opacity-40"
                      />
                    </div>

                    {/* Right Bottom Page Navigation */}
                    <div className="pt-4 flex items-center justify-between text-xs shrink-0">
                      <button
                        type="button"
                        onClick={handleFlipPrev}
                        className={`md:hidden inline-flex items-center gap-1 font-semibold px-3 py-1.5 rounded-full transition-colors ${
                          isDark ? 'text-[#D7CEBC] hover:bg-white/10' : 'text-[#635975] hover:bg-black/5'
                        }`}
                      >
                        <ChevronLeft className="w-4 h-4" /> Earlier
                      </button>
                      <span className="hidden md:inline font-journal-cursive text-lg font-normal opacity-55">
                        Qwest Keepsake
                      </span>
                      <button
                        type="button"
                        onClick={handleFlipNext}
                        disabled={!hasNext}
                        className={`inline-flex items-center gap-1 font-semibold px-3 py-1.5 rounded-full transition-colors ${
                          hasNext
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
                </div>
              </React.Fragment>
            );
          })}

          {/* LAST PAGE: HARD BACK COVER */}
          <div className="stf-journal-page" data-density="hard">
            <div
              className={`h-full w-full rounded-l-2xl flex flex-col items-center justify-center p-6 text-center border ${
                isDark
                  ? 'bg-[#0F1524] border-[#2E3C5C] text-[#C9A962]'
                  : 'bg-[#DDD4EE] border-[#C8BCE3] text-[#514D60]'
              }`}
            >
              <BookOpen className="w-7 h-7 opacity-60 mb-2" />
              <p className="font-journal-serif italic text-lg opacity-80">Qwest Keepsake Journal</p>
            </div>
          </div>
          </div>
        </div>

        {/* Helper Prompt Pill Below Closed Cover */}
        <div
          className={`mt-4 flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/90 dark:bg-[#1B2234]/90 border border-[#E7E2F7] dark:border-[#32405E] shadow-lg text-xs font-semibold text-[#514D60] dark:text-[#EDE6D6] transition-opacity duration-300 ${
            currentPage === 0 ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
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
    </div>
  );
}
