import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Maximize2, Minimize2, Music, Pause, Play, RotateCcw, Timer, Upload, Volume2, VolumeX } from 'lucide-react';
import { FOCUS_BG_IMAGES, KANHA_IMAGES } from '../data/kanhaAssets';
import {
  FluteTrackId,
  playFluteMelody,
  playSimpleBellChime,
  setCustomUploadedAudioUrl,
  startFluteLoop,
  startFocusAmbientLoop,
  startSimpleBellLoop,
  stopFluteLoop,
  stopFocusAmbientLoop,
  unlockFluteAudio,
} from '../utils/fluteSound';
import { PixelCloud, PixelDragon, PixelGamepad, PixelStar } from './PixelDecorations';

const TIMER_STORAGE_KEY = 'kanha_focus_timer_v1';
const BG_INDEX_KEY = 'kanha_focus_bg_idx_v1';
const PLAY_DURING_KEY = 'kanha_focus_play_during_v1';
const FOCUS_TRACK_KEY = 'kanha_focus_track_v1';
const END_TRACK_KEY = 'kanha_end_track_v1';

interface PersistedTimer {
  minutesSetting: number;
  endTimeMs: number | null;
  pausedRemainingSec: number;
}

function loadTimer(defaultMinutes: number): PersistedTimer {
  try {
    const raw = localStorage.getItem(TIMER_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedTimer;
      if (parsed && typeof parsed.minutesSetting === 'number') {
        return parsed;
      }
    }
  } catch {
    // ignore
  }
  return {
    minutesSetting: defaultMinutes,
    endTimeMs: null,
    pausedRemainingSec: defaultMinutes * 60,
  };
}

function getNextFocusBgIndex(): number {
  try {
    const raw = localStorage.getItem(BG_INDEX_KEY);
    const prev = raw ? Number(raw) : -1;
    const next = Number.isFinite(prev) ? (prev + 1) % FOCUS_BG_IMAGES.length : 0;
    localStorage.setItem(BG_INDEX_KEY, String(next));
    return next;
  } catch {
    return 0;
  }
}

export function FocusTimerCard({
  defaultMinutes = 25,
  kanhaMode = false,
}: {
  defaultMinutes?: number;
  kanhaMode?: boolean;
}) {
  const [initial] = useState(() => loadTimer(defaultMinutes));
  const [minutesSetting, setMinutesSetting] = useState(initial.minutesSetting);
  const [customInput, setCustomInput] = useState(String(initial.minutesSetting));
  const [endTimeMs, setEndTimeMs] = useState<number | null>(initial.endTimeMs);
  const [secondsLeft, setSecondsLeft] = useState(() => {
    if (initial.endTimeMs) {
      return Math.max(0, Math.ceil((initial.endTimeMs - Date.now()) / 1000));
    }
    return initial.pausedRemainingSec;
  });
  const [isFullscreenFocus, setIsFullscreenFocus] = useState(Boolean(initial.endTimeMs));
  const [bgIndex, setBgIndex] = useState<number>(() => {
    try {
      const raw = localStorage.getItem(BG_INDEX_KEY);
      const n = raw ? Number(raw) : 0;
      return Number.isFinite(n) ? n % FOCUS_BG_IMAGES.length : 0;
    } catch {
      return 0;
    }
  });
  const [isFluteRinging, setIsFluteRinging] = useState(false);
  const [playDuringFocus, setPlayDuringFocus] = useState<boolean>(() => {
    try {
      return localStorage.getItem(PLAY_DURING_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [focusTrack, setFocusTrack] = useState<FluteTrackId>(() => {
    try {
      return (localStorage.getItem(FOCUS_TRACK_KEY) as FluteTrackId) || 'peaceful-long';
    } catch {
      return 'peaceful-long';
    }
  });
  const [endTrack, setEndTrack] = useState<FluteTrackId>(() => {
    try {
      return (localStorage.getItem(END_TRACK_KEY) as FluteTrackId) || 'little-krishna';
    } catch {
      return 'little-krishna';
    }
  });
  const [customTrackName, setCustomTrackName] = useState<string>('');
  const audioFileRef = useRef<HTMLInputElement>(null);
  const hasRungRef = useRef(false);

  const running = endTimeMs !== null;

  useEffect(() => {
    try {
      const payload: PersistedTimer = {
        minutesSetting,
        endTimeMs,
        pausedRemainingSec: secondsLeft,
      };
      localStorage.setItem(TIMER_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore
    }
  }, [minutesSetting, endTimeMs, secondsLeft]);

  useEffect(() => {
    if (!running && secondsLeft === minutesSetting * 60 && defaultMinutes !== minutesSetting) {
      setMinutesSetting(defaultMinutes);
      setSecondsLeft(defaultMinutes * 60);
    }
  }, [defaultMinutes]);

  const handleStopFlute = () => {
    stopFluteLoop();
    setIsFluteRinging(false);
    setIsFullscreenFocus(false);
  };

  const triggerCompletionAlarm = () => {
    if (hasRungRef.current) return;
    hasRungRef.current = true;
    setEndTimeMs(null);
    setSecondsLeft(0);
    setIsFullscreenFocus(true);
    setIsFluteRinging(true);
    stopFocusAmbientLoop();
    if (kanhaMode) {
      startFluteLoop(endTrack);
    } else {
      startSimpleBellLoop();
    }

    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      new Notification('Kanha Quest — Focus Complete!', {
        body: 'Your focus session is done, sakhi. Turn off the flute to return home!',
      });
    }
  };

  useEffect(() => {
    if (!endTimeMs) return;

    const syncFromClock = () => {
      const remaining = Math.max(0, Math.ceil((endTimeMs - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining <= 0) {
        triggerCompletionAlarm();
      }
    };

    syncFromClock();
    const id = window.setInterval(syncFromClock, 300);
    window.addEventListener('visibilitychange', syncFromClock);
    window.addEventListener('focus', syncFromClock);

    return () => {
      window.clearInterval(id);
      window.removeEventListener('visibilitychange', syncFromClock);
      window.removeEventListener('focus', syncFromClock);
    };
  }, [endTimeMs]);

  const handleStartPause = () => {
    unlockFluteAudio();
    handleStopFlute();

    if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {});
    }

    if (running) {
      const remaining = Math.max(0, Math.ceil((endTimeMs! - Date.now()) / 1000));
      setEndTimeMs(null);
      setSecondsLeft(remaining);
      stopFocusAmbientLoop();
    } else {
      const startSec = secondsLeft === 0 ? minutesSetting * 60 : secondsLeft;
      hasRungRef.current = false;
      setSecondsLeft(startSec);
      setEndTimeMs(Date.now() + startSec * 1000);
      setBgIndex(getNextFocusBgIndex());
      setIsFullscreenFocus(true);
      if (kanhaMode && playDuringFocus) {
        startFocusAmbientLoop(focusTrack);
      }
    }
  };

  const togglePlayDuringFocus = () => {
    unlockFluteAudio();
    const next = !playDuringFocus;
    setPlayDuringFocus(next);
    try {
      localStorage.setItem(PLAY_DURING_KEY, String(next));
    } catch {
      // ignore
    }
    if (running && !isFluteRinging) {
      if (next) {
        startFocusAmbientLoop(focusTrack);
      } else {
        stopFocusAmbientLoop();
      }
    }
  };

  const handleSelectFocusTrack = (t: FluteTrackId) => {
    setFocusTrack(t);
    try {
      localStorage.setItem(FOCUS_TRACK_KEY, t);
    } catch {
      // ignore
    }
    if (running && playDuringFocus && !isFluteRinging) {
      stopFocusAmbientLoop();
      startFocusAmbientLoop(t);
    }
  };

  const handleSelectEndTrack = (t: FluteTrackId) => {
    setEndTrack(t);
    try {
      localStorage.setItem(END_TRACK_KEY, t);
    } catch {
      // ignore
    }
  };

  const handleCustomAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setCustomUploadedAudioUrl(url);
    setCustomTrackName(file.name);
    handleSelectFocusTrack('custom');
    handleSelectEndTrack('custom');
    e.target.value = '';
  };

  const switchPreset = (m: number) => {
    const clamped = Math.min(180, Math.max(1, Math.round(m) || 25));
    hasRungRef.current = false;
    handleStopFlute();
    setEndTimeMs(null);
    setMinutesSetting(clamped);
    setCustomInput(String(clamped));
    setSecondsLeft(clamped * 60);
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const pct =
    minutesSetting > 0
      ? Math.round(((minutesSetting * 60 - secondsLeft) / (minutesSetting * 60)) * 100)
      : 0;

  return (
    <>
      {/* Standard Dashboard Card */}
      <div className="rounded-3xl bg-white border border-[#E7E2F7] p-5 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#D9EAF7] flex items-center justify-center text-[#4C6D8A]">
              <Timer className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-pixel text-base text-[#514D60]">Focus Timer</h3>
              <p className="text-[11px] text-[#7E7991]">
                {kanhaMode ? 'Full-screen Kanha Focus' : 'Distraction-free focus'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1 flex-wrap justify-end">
            {[15, 25, 45].map((m) => (
              <button
                key={m}
                onClick={() => switchPreset(m)}
                className={`px-2 py-0.5 rounded-lg text-[11px] font-bold transition-colors ${
                  minutesSetting === m
                    ? 'bg-[#DCD6F7] text-[#514D60]'
                    : 'bg-[#F7F5FC] text-[#7E7991] hover:bg-[#DCD6F7]/40'
                }`}
              >
                {m}m
              </button>
            ))}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                switchPreset(Number(customInput));
              }}
              className="inline-flex items-center gap-1 ml-0.5"
            >
              <input
                type="number"
                min={1}
                max={180}
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                onBlur={() => switchPreset(Number(customInput))}
                title="Custom focus minutes (1–180)"
                className="w-12 px-1.5 py-0.5 rounded-lg border border-[#E5E0F5] bg-[#FAF8FF] text-[11px] font-bold text-center text-[#514D60] focus:outline-none focus:ring-1 focus:ring-[#B4A7EE]"
              />
              <span className="text-[10px] font-bold text-[#7E7991]">m</span>
            </form>
            <button
              type="button"
              onClick={() => {
                unlockFluteAudio();
                if (kanhaMode) {
                  playFluteMelody(endTrack);
                } else {
                  playSimpleBellChime();
                }
              }}
              title={kanhaMode ? 'Preview selected flute song' : 'Preview timer chime'}
              className="p-1.5 rounded-lg bg-[#F8EDC9]/70 hover:bg-[#F8EDC9] text-[#6E5B24] ml-0.5"
            >
              <Volume2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {kanhaMode ? (
              <img
                src={
                  isFluteRinging
                    ? KANHA_IMAGES.fluteNotes
                    : running
                    ? KANHA_IMAGES.telescope
                    : secondsLeft === 0
                    ? KANHA_IMAGES.dancingNotes
                    : KANHA_IMAGES.bookSit
                }
                alt="Focus Kanha"
                className="w-20 h-20 object-contain shrink-0"
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-[#FAF8FF] border border-[#ECE8F6] flex items-center justify-center shrink-0">
                <Timer className="w-7 h-7 text-[#7E6BC4]" />
              </div>
            )}
            <div>
              <div className="text-2xl font-extrabold text-[#514D60] tracking-wider tabular-nums">
                {mins}:{secs}
              </div>
              <p className="text-[11px] text-[#7E7991]">
                {isFluteRinging
                  ? kanhaMode
                    ? 'Flute is playing...'
                    : 'Timer chime ringing...'
                  : secondsLeft === 0
                  ? 'Session complete!'
                  : running
                  ? 'Focusing peacefully...'
                  : 'Ready when you are'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {running && (
              <button
                type="button"
                onClick={() => setIsFullscreenFocus(true)}
                title="Enter Full-Screen Focus"
                className="p-2.5 rounded-2xl bg-[#D9EAF7]/70 hover:bg-[#D9EAF7] text-[#4C6D8A] transition-colors"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={handleStartPause}
              className="p-2.5 rounded-2xl bg-[#DCD6F7] hover:bg-[#C8BFF2] text-[#514D60] transition-colors"
              aria-label={running ? 'Pause timer' : 'Start timer'}
            >
              {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
            <button
              onClick={() => switchPreset(minutesSetting)}
              className="p-2.5 rounded-2xl bg-[#F6DCE8]/60 hover:bg-[#F6DCE8] text-[#514D60] transition-colors"
              aria-label="Reset timer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {isFluteRinging && (
          <button
            type="button"
            onClick={handleStopFlute}
            className="mt-3 w-full py-2.5 px-4 rounded-2xl bg-[#F6DCE8] hover:bg-[#EECCE0] border border-[#E2A9C1] text-xs font-extrabold text-[#8E3F61] flex items-center justify-center gap-2 animate-pop"
          >
            <VolumeX className="w-4 h-4" />
            {kanhaMode ? 'Flute Ringing — Turn Off Flute' : 'Session Done — Stop Chime'}
          </button>
        )}

        {kanhaMode && (
          <div className="mt-3 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={togglePlayDuringFocus}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold transition-colors border ${
                  playDuringFocus
                    ? 'bg-[#D9EFE3] border-[#96CFAF] text-[#2B5D4A]'
                    : 'bg-[#F7F5FC] border-[#ECE8F6] text-[#7E7991]'
                }`}
              >
                <Music className="w-3 h-3" />
                {playDuringFocus ? 'Flute During Focus: ON' : 'Silent Focus (Flute at End)'}
              </button>

              <button
                type="button"
                onClick={() => audioFileRef.current?.click()}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#FAF8FF] border border-[#E5DFF7] text-[#6B667C] hover:bg-[#F1ECFC]"
                title="Pick an audio file from your computer"
              >
                <Upload className="w-3 h-3" />
                {customTrackName ? `Custom: ${customTrackName.slice(0, 14)}` : 'Custom MP3'}
              </button>
              <input
                ref={audioFileRef}
                type="file"
                accept="audio/*"
                onChange={handleCustomAudioUpload}
                className="hidden"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 text-[10px]">
              <label className="block">
                <span className="font-bold text-[#7E7991] block mb-0.5">During Focus Song</span>
                <select
                  value={focusTrack}
                  onChange={(e) => handleSelectFocusTrack(e.target.value as FluteTrackId)}
                  className="w-full rounded-xl border border-[#E5E0F5] bg-[#FAF8FF] px-2 py-1 text-[11px] font-bold text-[#514D60]"
                >
                  <option value="peaceful-long">Peaceful Long Flute</option>
                  <option value="little-krishna">Little Krishna Flute</option>
                  {customTrackName && <option value="custom">{customTrackName}</option>}
                </select>
              </label>
              <label className="block">
                <span className="font-bold text-[#7E7991] block mb-0.5">Timer End Chime</span>
                <select
                  value={endTrack}
                  onChange={(e) => handleSelectEndTrack(e.target.value as FluteTrackId)}
                  className="w-full rounded-xl border border-[#E5E0F5] bg-[#FAF8FF] px-2 py-1 text-[11px] font-bold text-[#514D60]"
                >
                  <option value="little-krishna">Little Krishna Flute</option>
                  <option value="peaceful-long">Peaceful Long Flute</option>
                  {customTrackName && <option value="custom">{customTrackName}</option>}
                </select>
              </label>
            </div>
          </div>
        )}

        <div className="mt-2.5 h-1.5 w-full rounded-full bg-[#F1EEF9] overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#B4A7EE] to-[#98D2B3] transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Full-Screen Distraction-Free Focus Mode (Portal covers entire viewport & sidebar) */}
      {isFullscreenFocus &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="fixed inset-0 z-[9999] bg-black flex items-center justify-center overflow-hidden">
            {kanhaMode ? (
              <>
                {/* Layer 1: Blurred color-matched backdrop from the same photo */}
                <img
                  src={FOCUS_BG_IMAGES[bgIndex]}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl brightness-50"
                />
                {/* Layer 2: Full crisp photo blended seamlessly over the backdrop */}
                <img
                  src={FOCUS_BG_IMAGES[bgIndex]}
                  alt="Kanha Focus Sanctuary"
                  className="relative z-10 max-w-full max-h-full w-full h-full object-contain drop-shadow-2xl"
                />
              </>
            ) : (
              <div
                className="absolute inset-0 flex flex-col items-center justify-center"
                style={{
                  background: 'linear-gradient(145deg, #1E293B 0%, #312E81 55%, #0F172A 100%)',
                }}
              >
                <div className="w-24 h-24 rounded-full bg-white/10 border border-white/20 flex items-center justify-center mb-4">
                  <Timer className="w-11 h-11 text-[#DCD6F7]" />
                </div>
                <p className="font-pixel text-2xl text-white">Focus Mode</p>
                <p className="text-xs text-white/60 mt-1">Stay present. You&apos;ve got this.</p>
              </div>
            )}
            <div className="absolute inset-0 z-10 bg-gradient-to-t from-black/50 via-transparent to-black/25 pointer-events-none" />

            {/* Top-left subtle exit button */}
            <button
              type="button"
              onClick={() => {
                if (isFluteRinging) {
                  handleStopFlute();
                } else {
                  setIsFullscreenFocus(false);
                }
              }}
              className="absolute top-5 left-5 z-20 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-black/55 hover:bg-black/75 text-white text-xs font-bold backdrop-blur-md border border-white/20 transition-all"
            >
              <Minimize2 className="w-3.5 h-3.5" />
              {isFluteRinging
                ? kanhaMode
                  ? 'Turn Off Flute & Return Home'
                  : 'Stop Chime & Return Home'
                : 'Exit Focus View'}
            </button>

            {/* Compact Corner Timer Widget */}
            <div className="absolute bottom-6 right-6 z-20 rounded-3xl bg-black/60 backdrop-blur-md border border-white/25 px-5 py-4 text-white shadow-2xl flex items-center gap-4">
              {kanhaMode ? (
                <img
                  src={isFluteRinging ? KANHA_IMAGES.fluteNotes : KANHA_IMAGES.starJar}
                  alt="Kanha"
                  className="w-14 h-14 object-contain shrink-0"
                />
              ) : (
                <Timer className="w-8 h-8 text-[#DCD6F7] shrink-0" />
              )}
              <div>
                <div className="font-pixel text-base text-[#F8EDC9]">
                  {isFluteRinging ? 'Focus Complete!' : 'Focus Sanctuary'}
                </div>
                <div className="text-3xl font-extrabold tracking-wider tabular-nums leading-tight">
                  {mins}:{secs}
                </div>
              </div>
              {isFluteRinging ? (
                <button
                  type="button"
                  onClick={handleStopFlute}
                  className="ml-2 inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#E11D48] hover:bg-[#BE123C] text-white text-xs font-extrabold shadow-lg animate-pulse"
                >
                  <VolumeX className="w-4 h-4" />
                  {kanhaMode ? 'Turn Off Flute' : 'Stop Chime'}
                </button>
              ) : (
                <div className="flex items-center gap-1.5 ml-1">
                  {kanhaMode && (
                    <button
                      type="button"
                      onClick={togglePlayDuringFocus}
                      title={playDuringFocus ? 'Mute flute during focus' : 'Play flute during focus'}
                      className={`p-2.5 rounded-2xl transition-colors ${
                        playDuringFocus
                          ? 'bg-[#2A9D8F] text-white'
                          : 'bg-white/15 hover:bg-white/25 text-white/80'
                      }`}
                    >
                      {playDuringFocus ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleStartPause}
                    className="p-2.5 rounded-2xl bg-white/20 hover:bg-white/30 text-white transition-colors"
                    aria-label={running ? 'Pause' : 'Resume'}
                  >
                    {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      switchPreset(minutesSetting);
                      setIsFullscreenFocus(false);
                    }}
                    className="p-2.5 rounded-2xl bg-white/15 hover:bg-white/25 text-white transition-colors"
                    aria-label="Stop and reset"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
