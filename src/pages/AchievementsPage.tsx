import React from 'react';
import { Award, Flame, Lock, Sparkles, Star, Trophy } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { KANHA_IMAGES } from '../data/kanhaAssets';
import { PixelStar } from '../components/PixelDecorations';

const BADGES = [
  {
    id: 'first-step',
    title: 'First Tiny Step',
    desc: 'Complete your very first habit or task.',
    img: KANHA_IMAGES.littleByLittle,
    xp: '+20 XP',
  },
  {
    id: 'streak-3',
    title: '3-Day Sprout',
    desc: 'Keep a cozy productivity streak for 3 days.',
    img: KANHA_IMAGES.wateringPlant,
    xp: 'Milestone',
  },
  {
    id: 'streak-7',
    title: '7-Day Sunshine',
    desc: 'Stay consistent for a full 7-day streak.',
    img: KANHA_IMAGES.rainbowGrowing,
    xp: 'Milestone',
  },
  {
    id: 'streak-30',
    title: '30-Day Starlight',
    desc: 'Build an inspiring 30-day streak.',
    img: KANHA_IMAGES.peacockFan,
    xp: 'Mastery',
  },
  {
    id: 'tasks-25',
    title: '25 Quests Cleared',
    desc: 'Complete 25 total tasks or habits.',
    img: KANHA_IMAGES.potHug,
    xp: 'Collectible',
  },
  {
    id: 'tasks-100',
    title: '100 Quests Hero',
    desc: 'Complete 100 total tasks or habits.',
    img: KANHA_IMAGES.dancingNotes,
    xp: 'Legend',
  },
  {
    id: 'perfect-day',
    title: 'Perfect Day',
    desc: 'Finish 100% of scheduled tasks in a single day.',
    img: KANHA_IMAGES.garland,
    xp: '+50 Bonus',
  },
  {
    id: 'perfect-week',
    title: 'Perfect Week',
    desc: 'Achieve 80%+ completion for 7 consecutive days.',
    img: KANHA_IMAGES.featherHug,
    xp: 'Golden',
  },
  {
    id: 'journaler',
    title: 'Cozy Journaler',
    desc: 'Write 5 daily reflections or notes.',
    img: KANHA_IMAGES.drawingStar,
    xp: 'Mindful',
  },
  {
    id: 'challenger',
    title: 'Challenge Seeker',
    desc: 'Complete 5 daily challenges.',
    img: KANHA_IMAGES.drum,
    xp: 'Brave',
  },
];

export function AchievementsPage() {
  const { data, gamification } = useApp();
  const kanhaMode = Boolean(data.profile.kanhaMode);

  return (
    <div className="space-y-6">
      {/* Level & XP Card */}
      <div
        className={`rounded-3xl border border-[#E5DFF7] p-6 shadow-xs ${
          kanhaMode
            ? 'bg-gradient-to-r from-[#DCD6F7]/75 via-[#F8EDC9]/65 to-[#F6DCE8]/70'
            : 'bg-[#F8EDC9]/55'
        }`}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            {kanhaMode ? (
              <img
                src={KANHA_IMAGES.starJar}
                alt="Level Mascot"
                className="w-24 h-24 object-contain rounded-2xl animate-float-slow"
              />
            ) : (
              <div className="w-20 h-20 rounded-3xl bg-white/85 flex items-center justify-center shrink-0">
                <Trophy className="w-10 h-10 text-[#D9A738]" />
              </div>
            )}
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/85 text-xs font-bold text-[#6E5B24]">
                {kanhaMode ? <PixelStar className="w-3.5 h-3.5" /> : <Star className="w-3.5 h-3.5 text-[#E5B84B]" />} Level {gamification.level}
              </span>
              <h1 className="font-pixel text-xl text-[#514D60] mt-2">
                {gamification.totalXP} Total XP
              </h1>
              <p className="text-xs text-[#6B667C] mt-0.5">
                {gamification.xpIntoLevel} / {gamification.xpForNextLevel} XP toward Level{' '}
                {gamification.level + 1}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-2xl bg-white/85 px-4 py-3 text-center">
              <Flame className="w-5 h-5 text-[#D98B3A] mx-auto mb-1" />
              <div className="font-pixel text-lg text-[#514D60]">{gamification.currentStreak}</div>
              <div className="text-[10px] font-bold text-[#7E7991]">Current Streak</div>
            </div>
            <div className="rounded-2xl bg-white/85 px-4 py-3 text-center">
              <Sparkles className="w-5 h-5 text-[#8A75DE] mx-auto mb-1" />
              <div className="font-pixel text-lg text-[#514D60]">{gamification.longestStreak}</div>
              <div className="text-[10px] font-bold text-[#7E7991]">Longest Streak</div>
            </div>
            <div className="rounded-2xl bg-white/85 px-4 py-3 text-center">
              <Trophy className="w-5 h-5 text-[#D9A738] mx-auto mb-1" />
              <div className="font-pixel text-lg text-[#514D60]">
                {gamification.unlockedAchievements.length}/{BADGES.length}
              </div>
              <div className="text-[10px] font-bold text-[#7E7991]">Badges</div>
            </div>
          </div>
        </div>

        <div className="mt-5">
          <div className="h-3.5 rounded-full bg-white/80 overflow-hidden p-0.5 border border-[#E5DFF7]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#B4A7EE] via-[#E9A7C3] to-[#98D2B3] transition-all duration-700"
              style={{ width: `${gamification.levelProgressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Collectible Badges Grid */}
      <div>
        <h2 className="font-pixel text-sm text-[#514D60] mb-3">Collectible Badges &amp; Milestones</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {BADGES.map((b) => {
            const unlocked = gamification.unlockedAchievements.includes(b.id);
            return (
              <div
                key={b.id}
                className={`rounded-3xl border p-4 flex items-center gap-4 transition-all ${
                  unlocked
                    ? 'bg-white border-[#D9EFE3] shadow-xs'
                    : 'bg-[#F8F6FC] border-[#ECE8F6] opacity-75'
                }`}
              >
                <div
                  className={`w-20 h-20 rounded-2xl flex items-center justify-center shrink-0 relative ${
                    unlocked ? 'bg-[#F8EDC9]/55' : 'bg-[#ECE8F6]'
                  }`}
                >
                  {kanhaMode ? (
                    <img
                      src={b.img}
                      alt={b.title}
                      className={`w-16 h-16 object-contain rounded-xl ${unlocked ? '' : 'grayscale opacity-50'}`}
                    />
                  ) : (
                    <Award className={`w-8 h-8 ${unlocked ? 'text-[#D9A738]' : 'text-[#A8A3BA]'}`} />
                  )}
                  {!unlocked && (
                    <Lock className="w-4 h-4 text-[#7E7991] absolute bottom-1 right-1" />
                  )}
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-extrabold text-[#514D60] truncate">{b.title}</h3>
                  </div>
                  <p className="text-xs text-[#7E7991] mt-0.5 leading-snug">{b.desc}</p>
                  <span
                    className={`mt-2 inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      unlocked
                        ? 'bg-[#D9EFE3] text-[#356A4E]'
                        : 'bg-[#ECE8F6] text-[#7E7991]'
                    }`}
                  >
                    {unlocked ? `Unlocked · ${b.xp}` : 'Locked'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
