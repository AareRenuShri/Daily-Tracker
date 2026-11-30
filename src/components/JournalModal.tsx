import React, { useEffect, useMemo, useRef, useState } from 'react';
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
  const kanhaMode = Boolean(data.profile.kanhaMode);
  const today = getTodayKey();
  const startDate = data.firstUsedDate || today;

  const [isOpen, setIsOpen] = useState(false);
  const [dateKey, setDateKey] = useState<string>(today);
  const [flipDirection, setFlipDirection] = useState<'next' | 'prev' | null>(null);
  const [turningSnapshot, setTurningSnapshot] = useState<{
    weekday: string;
    monthDay: string;
    title: string;
    bodySnippet: string;
  } | null>(null);
  const [showIndex, setShowIndex] = useState(false);
  const [mobileSide, setMobileSide] = useState<'left' | 'right'>('right');
  const [savedPulse, setSavedPulse] = useState(false);

  const bodyRef = useRef<HTMLTextAreaElement | null>(null);
  const gratitudeRef = useRef<HTMLTextAreaElement | null>(null);

  // Reset to closed cover whenever modal opens
  useEffect(() => {
    if (open) {
      setIsOpen(false);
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

  // Auto-grow textareas so long entries expand and scroll smoothly within the page
  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.style.height = 'auto';
      bodyRef.current.style.height = `${Math.max(250, bodyRef.current.scrollHeight)}px`;
    }
  }, [bodyValue, dateKey, isOpen, mobileSide]);

  useEffect(() => {
    if (gratitudeRef.current) {
      gratitudeRef.current.style.height = 'auto';
      gratitudeRef.current.style.height = `${Math.max(60, gratitudeRef.current.scrollHeight)}px`;
    }
  }, [gratitudeValue, dateKey, isOpen, mobileSide]);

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

  const triggerSavedPulse = () => {
    setSavedPulse(true);
    window.setTimeout(() => setSavedPulse(false), 1200);
  };

  const turnPage = (dir: 'prev' | 'next') => {
    if (flipDirection) return;
    const nextDate = addDays(dateKey, dir === 'next' ? 1 : -1);
    if (nextDate > today || nextDate < startDate) return;

    const currentParts = formatJournalDate(dateKey);
    setTurningSnapshot({
      weekday: currentParts.weekday,
      monthDay: currentParts.monthDay,
      title: titleValue || 'Journal Page',
      bodySnippet: bodyValue.slice(0, 260),
    });
    setFlipDirection(dir);
    setDateKey(nextDate);
    window.setTimeout(() => {
      setFlipDirection(null);
      setTurningSnapshot(null);
    }, 800);
  };

  const jumpToDate = (target: string) => {
    if (target === dateKey || flipDirection) {
      setShowIndex(false);
      return;
    }
    const dir = target > dateKey ? 'next' : 'prev';
    const currentParts = formatJournalDate(dateKey);
    setShowIndex(false);
    setTurningSnapshot({
      weekday: currentParts.weekday,
      monthDay: currentParts.monthDay,
      title: titleValue || 'Journal Page',
      bodySnippet: bodyValue.slice(0, 260),
    });
    setFlipDirection(dir);
    setDateKey(target);
    window.setTimeout(() => {
      setFlipDirection(null);
      setTurningSnapshot(null);
    }, 800);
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
  const canGoPrev = dateKey > startDate;

  // Shared Left Page Content (rendered on back of Front Cover on desktop, and as Reflect tab on mobile)
  const renderLeftPage = (isMobileView = false) => (
    <div
      className={`h-full flex flex-col justify-between p-5 sm:p-7 md:pr-8 overflow-y-auto journal-scroll ${
        isDark ? 'journal-paper-night text-[#EDE6D6]' : 'journal-paper-day text-[#453D52]'
      }`}
    >
      <div className="space-y-4">
        {/* Top Page Controls */}
        {!isMobileView && (
          <div className="flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={() => {
                setShowIndex(false);
                setIsOpen(false);
              }}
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
        )}

        {/* Entries Index Drawer */}
        {showIndex && (
          <div
            className={`rounded-2xl p-3 border text-xs space-y-2 max-h-40 overflow-y-auto journal-scroll ${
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
          <h2 className="font-journal-serif text-3xl sm:text-4xl font-semibold italic mt-0.5 leading-tight">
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
              onClick={cyclePrompt}
              className={`text-[11px] font-bold hover:underline ${
                isDark ? 'text-[#E5C16C]' : 'text-[#6F5BBF]'
              }`}
            >
              {promptValue ? 'Next prompt' : 'Inspire me'}
            </button>
          </div>
          <p className="font-journal-serif italic text-base leading-snug opacity-85">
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
            ref={isMobileView ? undefined : gratitudeRef}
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
      <div className="pt-4 flex items-center justify-between text-xs shrink-0">
        <button
          type="button"
          onClick={() => turnPage('prev')}
          disabled={!canGoPrev || Boolean(flipDirection)}
          className={`inline-flex items-center gap-1 font-semibold px-3 py-1.5 rounded-full transition-colors ${
            canGoPrev
              ? isDark
                ? 'text-[#D7CEBC] hover:bg-white/10'
                : 'text-[#635975] hover:bg-black/5'
              : 'opacity-30 cursor-not-allowed'
          }`}
        >
          <ChevronLeft className="w-4 h-4" /> Earlier Day
        </button>
        <span className="font-journal-serif italic text-sm opacity-50">
          {dateKey === today ? 'Today' : dateKey}
        </span>
      </div>
    </div>
  );

  // Shared Right Page Content (unlined editorial writing canvas)
  const renderRightPage = () => (
    <div
      className={`h-full flex flex-col justify-between p-5 sm:p-7 md:pl-8 overflow-y-auto journal-scroll ${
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
          className="journal-paper-input font-journal-serif text-2xl sm:text-[28px] font-semibold w-full focus:outline-none placeholder:opacity-35 mb-3 shrink-0"
        />

        {/* Pure Unlined Editorial Writing Canvas */}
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
          className="journal-paper-textarea w-full resize-none overflow-hidden min-h-[250px] text-[15px] leading-[1.8] focus:outline-none placeholder:opacity-40"
        />
      </div>

      {/* Right Bottom Page Navigation */}
      <div className="pt-4 flex items-center justify-between text-xs shrink-0">
        <button
          type="button"
          onClick={() => turnPage('prev')}
          disabled={!canGoPrev || Boolean(flipDirection)}
          className={`md:hidden inline-flex items-center gap-1 font-semibold px-3 py-1.5 rounded-full transition-colors ${
            canGoPrev
              ? isDark
                ? 'text-[#D7CEBC] hover:bg-white/10'
                : 'text-[#635975] hover:bg-black/5'
              : 'opacity-30 cursor-not-allowed'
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
  );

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

      {/* UNIFIED SINGLE-BOOK 3D SCENE */}
      <div className="journal-perspective w-full flex flex-col items-center justify-center">
        <div
          className={`relative w-[92vw] max-w-[400px] md:w-[min(92vw,920px)] md:max-w-[920px] h-[76vh] max-h-[620px] min-h-[470px] journal-preserve-3d journal-book-transition ${
            isOpen ? 'journal-book-open' : 'journal-book-closed'
          }`}
        >
          {/* RIGHT HALF BASE (Always holds the Right Page & Back Hardcover) */}
          <div
            className={`absolute inset-y-0 left-0 right-0 md:left-1/2 rounded-2xl md:rounded-l-none md:rounded-r-[22px] p-1.5 sm:p-2.5 shadow-2xl border ${
              isDark
                ? 'bg-[#0F1524] border-[#2E3C5C] shadow-black/70'
                : 'bg-[#DDD4EE] border-[#C8BCE3] shadow-[#2E2545]/25'
            }`}
          >
            {/* Stacked Paper Thickness on Right Edge */}
            <div
              className={`h-full w-full rounded-xl md:rounded-l-none md:rounded-r-[15px] p-1 border relative overflow-hidden flex flex-col ${
                isDark ? 'bg-[#1D2437] border-[#313D5B]' : 'bg-[#EFE6D5] border-[#DFD3BC]'
              }`}
            >
              {/* Mobile Header Bar (Cover / Reflect-Write / Index) */}
              <div
                className={`flex md:hidden items-center justify-between px-3 py-2 border-b text-xs font-bold shrink-0 rounded-t-lg ${
                  isDark
                    ? 'border-[#2A344E] bg-[#121828] text-[#EDE6D6]'
                    : 'border-[#E7DEC9] bg-[#F7EFE0] text-[#453D52]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="inline-flex items-center gap-1 opacity-80 hover:opacity-100"
                >
                  <BookOpen className="w-3.5 h-3.5" /> Cover
                </button>
                <div className="flex rounded-full p-0.5 bg-black/5 dark:bg-white/10">
                  <button
                    type="button"
                    onClick={() => setMobileSide('left')}
                    className={`px-2.5 py-0.5 rounded-full transition-colors ${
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
                    className={`px-2.5 py-0.5 rounded-full transition-colors ${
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
                  onClick={() => {
                    setMobileSide('left');
                    setShowIndex((v) => !v);
                  }}
                  className="inline-flex items-center gap-1 opacity-80 hover:opacity-100"
                >
                  <CalendarIcon className="w-3.5 h-3.5" /> Index
                </button>
              </div>

              {/* Right Page Surface (or Mobile Reflect/Write Surface) */}
              <div className="flex-1 min-h-0 relative rounded-b-lg md:rounded-l-none md:rounded-r-[11px] overflow-hidden">
                <div className="hidden md:block h-full">{renderRightPage()}</div>
                <div className="block md:hidden h-full">
                  {mobileSide === 'left' ? renderLeftPage(true) : renderRightPage()}
                </div>

                {/* Spine gutter shadow on left side of Right Page */}
                <div
                  className={`hidden md:block pointer-events-none absolute inset-y-0 left-0 w-7 ${
                    isDark
                      ? 'bg-gradient-to-r from-black/45 to-transparent'
                      : 'bg-gradient-to-r from-[#5E4F3D]/14 to-transparent'
                  }`}
                />
              </div>
            </div>
          </div>

          {/* SILK RIBBON BOOKMARK AT SPINE (Visible when open on desktop) */}
          <div
            className={`hidden md:block pointer-events-none absolute -top-1 left-1/2 -translate-x-1/2 z-30 transition-opacity duration-500 ${
              isOpen ? 'opacity-100 delay-300' : 'opacity-0'
            }`}
          >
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

          {/* 3 STAGGERED FANNING PAPER SHEETS (visible during cover open/close!) */}
          <div
            className={`hidden md:block pointer-events-none journal-fan-sheet journal-fan-sheet-1 journal-backface-hidden absolute inset-y-2.5 left-1/2 right-2.5 z-10 rounded-r-[14px] border ${
              isDark ? 'journal-paper-night border-[#2A344E]' : 'journal-paper-day border-[#E5DAC5]'
            } ${isOpen ? 'is-open opacity-0' : 'opacity-100'}`}
          />
          <div
            className={`hidden md:block pointer-events-none journal-fan-sheet journal-fan-sheet-2 journal-backface-hidden absolute inset-y-2.5 left-1/2 right-2.5 z-10 rounded-r-[14px] border ${
              isDark ? 'journal-paper-night border-[#2A344E]' : 'journal-paper-day border-[#E5DAC5]'
            } ${isOpen ? 'is-open opacity-0' : 'opacity-100'}`}
          />
          <div
            className={`hidden md:block pointer-events-none journal-fan-sheet journal-fan-sheet-3 journal-backface-hidden absolute inset-y-2.5 left-1/2 right-2.5 z-10 rounded-r-[14px] border ${
              isDark ? 'journal-paper-night border-[#2A344E]' : 'journal-paper-day border-[#E5DAC5]'
            } ${isOpen ? 'is-open opacity-0' : 'opacity-100'}`}
          />

          {/* SWINGING FRONT COVER LEAF (Front = Cover Art, Back = Left Journal Page!) */}
          <div
            className={`journal-cover-leaf journal-preserve-3d absolute inset-y-0 left-0 right-0 md:left-1/2 z-20 ${
              isOpen ? 'is-open' : ''
            }`}
          >
            {/* FRONT FACE: Theme-Matched Hardcover Art */}
            <button
              type="button"
              onClick={() => setIsOpen(true)}
              aria-label="Open Journal Cover"
              className={`journal-backface-hidden absolute inset-0 w-full h-full rounded-2xl md:rounded-l-md md:rounded-r-[22px] overflow-hidden shadow-2xl border focus:outline-none cursor-pointer ${
                isDark ? 'border-[#3B4A6B]' : 'border-[#D5CBE8]'
              } ${isOpen ? 'pointer-events-none' : 'pointer-events-auto'}`}
            >
              <img
                src={coverSrc}
                alt={isDark ? 'Night Journal Cover' : 'Day Journal Cover'}
                className="w-full h-full object-cover block"
              />
              {/* Realistic Spine Crease Highlight */}
              <div className="pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-black/35 via-black/10 to-transparent" />
              <div className="pointer-events-none absolute inset-y-0 left-4 w-px bg-white/25" />
            </button>

            {/* BACK FACE: Left Hardcover Binding + Left Journal Page (Desktop) */}
            <div
              className={`hidden md:block journal-backface-hidden absolute inset-0 rounded-l-[22px] rounded-r-none p-2.5 shadow-2xl border ${
                isDark
                  ? 'bg-[#0F1524] border-[#2E3C5C] shadow-black/70'
                  : 'bg-[#DDD4EE] border-[#C8BCE3] shadow-[#2E2545]/25'
              } ${isOpen ? 'pointer-events-auto' : 'pointer-events-none'}`}
              style={{ transform: 'rotateY(180deg)' }}
            >
              <div
                className={`h-full w-full rounded-l-[15px] rounded-r-none p-1 border relative overflow-hidden ${
                  isDark ? 'bg-[#1D2437] border-[#313D5B]' : 'bg-[#EFE6D5] border-[#DFD3BC]'
                }`}
              >
                <div className="h-full w-full rounded-l-[11px] overflow-hidden relative">
                  {renderLeftPage(false)}
                  {/* Spine gutter shadow on right side of Left Page */}
                  <div
                    className={`pointer-events-none absolute inset-y-0 right-0 w-7 ${
                      isDark
                        ? 'bg-gradient-to-l from-black/45 to-transparent'
                        : 'bg-gradient-to-l from-[#5E4F3D]/14 to-transparent'
                    }`}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 3D INNER PAGE-TURN LEAF OVERLAY (Earlier Day / Next Day) */}
          {flipDirection && isOpen && turningSnapshot && (
            <div
              className="pointer-events-none absolute inset-0 z-40"
              style={{ transform: 'translateZ(6px)' }}
            >
              {/* Soft Cast Shadow Underneath Turning Page */}
              <div
                className={`pointer-events-none absolute inset-y-2.5 w-[calc(100%-20px)] md:w-[calc(50%-10px)] rounded-xl animate-journal-under-shadow ${
                  flipDirection === 'next' ? 'right-2.5 bg-black/25' : 'left-2.5 bg-black/25'
                }`}
              />
              {/* Trailing Second Paper Sheet (65ms behind for soft multi-page curl) */}
              <div
                className={`pointer-events-none absolute inset-y-3 w-[calc(100%-20px)] md:w-[calc(50%-10px)] rounded-r-[14px] border opacity-80 ${
                  isDark ? 'journal-paper-night border-[#2A344E]' : 'journal-paper-day border-[#E5DAC5]'
                } ${
                  flipDirection === 'next'
                    ? 'right-2.5 animate-journal-flip-next-trail'
                    : 'left-2.5 animate-journal-flip-prev-trail'
                }`}
              />
              <div
                className={`pointer-events-none absolute inset-y-2.5 w-[calc(100%-20px)] md:w-[calc(50%-10px)] journal-preserve-3d ${
                  flipDirection === 'next'
                    ? 'right-2.5 animate-journal-flip-next'
                    : 'left-2.5 animate-journal-flip-prev'
                }`}
              >
                {/* Front Face of Turning Leaf (shows outgoing page content!) */}
                <div
                  className={`absolute inset-0 journal-backface-hidden rounded-r-[14px] p-6 sm:p-8 overflow-hidden border ${
                    isDark
                      ? 'journal-paper-night border-[#2A344E] text-[#EDE6D6]'
                      : 'journal-paper-day border-[#E5DAC5] text-[#453D52]'
                  }`}
                >
                  <div className="text-[11px] uppercase tracking-[0.2em] font-bold opacity-60">
                    {turningSnapshot.weekday} · {turningSnapshot.monthDay}
                  </div>
                  <div className="font-journal-serif text-2xl font-semibold mt-2 opacity-90">
                    {turningSnapshot.title}
                  </div>
                  {turningSnapshot.bodySnippet && (
                    <p className="text-sm leading-relaxed mt-3 opacity-65 line-clamp-6">
                      {turningSnapshot.bodySnippet}
                    </p>
                  )}
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background:
                        flipDirection === 'next'
                          ? 'linear-gradient(to right, rgba(0,0,0,0.12), transparent 24%, rgba(255,255,255,0.06) 80%, rgba(0,0,0,0.08))'
                          : 'linear-gradient(to left, rgba(0,0,0,0.12), transparent 24%, rgba(255,255,255,0.06) 80%, rgba(0,0,0,0.08))',
                    }}
                  />
                </div>
                {/* Back Face of Turning Leaf */}
                <div
                  className={`absolute inset-0 journal-backface-hidden rounded-l-[14px] p-6 sm:p-8 overflow-hidden border ${
                    isDark
                      ? 'journal-paper-night border-[#2A344E] text-[#EDE6D6]'
                      : 'journal-paper-day border-[#E5DAC5] text-[#453D52]'
                  }`}
                  style={{ transform: 'rotateY(180deg)' }}
                >
                  <div className="h-full flex items-center justify-center opacity-25">
                    {kanhaMode ? (
                      <img
                        src="images/peacock-feather.png"
                        alt="Peacock feather"
                        className="w-10 h-10 object-contain"
                      />
                    ) : (
                      <BookOpen className="w-8 h-8" />
                    )}
                  </div>
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background: 'linear-gradient(to left, rgba(0,0,0,0.12), transparent 26%)',
                    }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Helper Prompt Pill Below Closed Book */}
        <div
          className={`mt-4 flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/90 dark:bg-[#1B2234]/90 border border-[#E7E2F7] dark:border-[#32405E] shadow-lg text-xs font-semibold text-[#514D60] dark:text-[#EDE6D6] transition-all duration-300 ${
            isOpen ? 'opacity-0 pointer-events-none -translate-y-2 h-0 mt-0 overflow-hidden' : 'opacity-100'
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
