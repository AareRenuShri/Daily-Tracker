import React, { useMemo, useState } from 'react';
import { KANHA_IMAGES, PIXEL_IMAGES } from '../data/kanhaAssets';
import { playKanhaGiggle, unlockFluteAudio } from '../utils/fluteSound';
import { PixelDragon, PixelFox, PixelHeart, PixelPeacockFeather, PixelSlime, PixelStar } from './PixelDecorations';

interface KanhaCompanionProps {
  companionName: string;
  kanhaMode?: boolean;
  completionPercent: number;
  totalCount: number;
  completedCount: number;
  streak: number;
}

const INTERACTION_LINES = [
  'Kanha giggles happily and waves his peacock feather!',
  'Kanha shares a sweet makhan smile with you!',
  'Kanha sends you a tiny sparkle of focus!',
  'Kanha is clapping his little hands for you!',
];

export function KanhaCompanion({
  companionName,
  kanhaMode = false,
  completionPercent,
  totalCount,
  completedCount,
  streak,
}: KanhaCompanionProps) {
  const [pats, setPats] = useState(0);
  const [justPatted, setJustPatted] = useState(false);
  const displayName = kanhaMode ? companionName : companionName === 'Kanha' ? 'Pip' : companionName;

  const state = useMemo(() => {
    if (totalCount === 0) {
      return {
        img: KANHA_IMAGES.blanketPeek,
        mood: 'Cozy & Waiting',
        line: `${companionName} is ready whenever you want to add today's quests!`,
        bg: 'from-[#F6DCE8]/45 to-[#DCD6F7]/35',
        happiness: 45,
      };
    }
    if (completionPercent === 100) {
      return {
        img: KANHA_IMAGES.angel,
        mood: 'Overjoyed!',
        line: `All ${totalCount} quests done! ${companionName} is glowing with pride!`,
        bg: 'from-[#F8EDC9]/65 to-[#D9EFE3]/55',
        happiness: 100,
      };
    }
    if (completionPercent >= 60) {
      return {
        img: KANHA_IMAGES.keepGoing,
        mood: 'Cheering Loudly',
        line: `Amazing momentum — ${completedCount} of ${totalCount} complete!`,
        bg: 'from-[#D9EFE3]/55 to-[#D9EAF7]/45',
        happiness: Math.min(95, 50 + Math.round(completionPercent / 2)),
      };
    }
    if (completionPercent > 0) {
      return {
        img: KANHA_IMAGES.butterfly,
        mood: 'Encouraging',
        line: `Great start! ${companionName} is fluttering along beside you.`,
        bg: 'from-[#D9EAF7]/55 to-[#DCD6F7]/40',
        happiness: 55 + Math.round(completionPercent / 3),
      };
    }
    return {
      img: KANHA_IMAGES.mug,
      mood: 'Warming Up',
      line: `Sipping something warm — ready for your first task!`,
      bg: 'from-[#F8EDC9]/55 to-[#F6DCE8]/40',
      happiness: 40,
    };
  }, [completionPercent, totalCount, completedCount, companionName]);

  const handleCheer = () => {
    unlockFluteAudio();
    playKanhaGiggle(pats);
    setPats((p) => p + 1);
    setJustPatted(true);
    window.setTimeout(() => setJustPatted(false), 900);
  };

  return (
    <div
      className={`rounded-3xl bg-gradient-to-br ${state.bg} border border-[#E7E2F7] p-5 shadow-xs relative overflow-hidden`}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/80 text-[11px] font-bold text-[#6B667C]">
          <PixelHeart className="w-3.5 h-3.5" />
          {displayName} · {state.mood}
        </span>
        {streak > 0 && (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F8EDC9] text-[11px] font-bold text-[#6B5A2B]">
            <PixelStar className="w-3.5 h-3.5" />
            {streak}d streak
          </span>
        )}
      </div>

      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={handleCheer}
          title={`Pat ${companionName}`}
          className="relative shrink-0 group cursor-pointer focus:outline-none rounded-full p-2"
          style={{
            background:
              'radial-gradient(circle, rgba(255,253,248,0.92) 0%, rgba(255,253,248,0.58) 58%, transparent 78%)',
          }}
        >
          {kanhaMode ? (
            <img
              src={state.img}
              alt={displayName}
              className="w-32 h-32 object-contain animate-float-slow drop-shadow-xs transition-transform group-hover:scale-105"
            />
          ) : (
            <img
              src={
                completionPercent === 100
                  ? PIXEL_IMAGES.luffy
                  : completionPercent >= 50
                  ? PIXEL_IMAGES.sharkCat
                  : PIXEL_IMAGES.bunny
              }
              alt={displayName}
              className="w-28 h-28 object-contain rounded-2xl animate-float-slow transition-transform group-hover:scale-105"
            />
          )}
          {justPatted && (
            <>
              <span className="pointer-events-none absolute -top-2 right-1 animate-sparkle">
                <PixelHeart className="w-5 h-5" />
              </span>
              <span className="pointer-events-none absolute -top-3 left-2 animate-sparkle">
                {kanhaMode ? <PixelPeacockFeather className="w-6 h-6" /> : <PixelStar className="w-5 h-5" />}
              </span>
              <span className="pointer-events-none absolute top-4 -right-2 animate-sparkle">
                <PixelHeart className="w-4 h-4" />
              </span>
            </>
          )}
        </button>

        <div className="min-w-0 flex-1 space-y-2.5">
          <p className="text-sm font-bold text-[#514D60] leading-snug">
            {justPatted
              ? kanhaMode
                ? INTERACTION_LINES[pats % INTERACTION_LINES.length]
                : `${displayName} purrs happily! You've got this!`
              : kanhaMode
              ? state.line
              : `${displayName} is cheering for your cozy goals today!`}
          </p>

          {/* Happiness Bar */}
          <div>
            <div className="flex justify-between text-[11px] font-bold text-[#6B667C] mb-1">
              <span>Happiness</span>
              <span>{state.happiness}%</span>
            </div>
            <div className="h-2 rounded-full bg-white/75 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#E99EB8] to-[#98D2B3] transition-all duration-500"
                style={{ width: `${state.happiness}%` }}
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 pt-0.5">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#6B667C]">
              <PixelStar className="w-3.5 h-3.5" /> {completedCount} stars today
            </span>
            <button
              type="button"
              onClick={handleCheer}
              className="px-3 py-1 rounded-full bg-white/85 hover:bg-white text-[11px] font-bold text-[#7E6BC4] shadow-2xs transition-colors"
            >
              Cheer {displayName} ♡
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
