import React, { useRef, useState } from 'react';
import {
  Cloud,
  Download,
  Flame,
  Heart,
  Leaf,
  LogOut,
  Moon,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Star,
  Sun,
  Upload,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getLevelNickname, KANHA_IMAGES } from '../data/kanhaAssets';
import { exportAsCSV, exportAsJSON, validateBackupJSON } from '../utils/storage';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { PixelPeacockFeather } from '../components/PixelDecorations';

const MINIMAL_AVATAR_OPTIONS = [
  { label: 'Sparkles', id: 'sparkles', bg: '#DCD6F7' },
  { label: 'Sun', id: 'sun', bg: '#F8EDC9' },
  { label: 'Moon', id: 'moon', bg: '#D9EAF7' },
  { label: 'Leaf', id: 'leaf', bg: '#D9EFE3' },
  { label: 'Star', id: 'star', bg: '#F8EDC9' },
  { label: 'Heart', id: 'heart', bg: '#F6DCE8' },
];

function MinimalAvatarBadge({ id, size = 'sm' }: { id: string; size?: 'sm' | 'lg' }) {
  const opt = MINIMAL_AVATAR_OPTIONS.find((o) => o.id === id) ?? MINIMAL_AVATAR_OPTIONS[0];
  const iconCls = size === 'lg' ? 'w-9 h-9 text-[#3B3648]' : 'w-5 h-5 text-[#3B3648]';
  return (
    <div
      className={`${
        size === 'lg' ? 'w-20 h-20 rounded-3xl' : 'w-10 h-10 rounded-xl'
      } flex items-center justify-center border border-white shadow-xs`}
      style={{ backgroundColor: opt.bg, color: '#2B2430' }}
    >
      {id === 'sun' ? (
        <Sun className={iconCls} />
      ) : id === 'moon' ? (
        <Moon className={iconCls} />
      ) : id === 'leaf' ? (
        <Leaf className={iconCls} />
      ) : id === 'star' ? (
        <Star className={iconCls} />
      ) : id === 'heart' ? (
        <Heart className={iconCls} />
      ) : (
        <Sparkles className={iconCls} />
      )}
    </div>
  );
}

const AVATAR_OPTIONS = [
  { label: 'Flute Notes', src: KANHA_IMAGES.fluteNotes },
  { label: 'Peacock Fan', src: KANHA_IMAGES.peacockFan },
  { label: 'Lotus Hold', src: KANHA_IMAGES.lotusHold },
  { label: 'Teacup', src: KANHA_IMAGES.teacup },
  { label: 'Dancing', src: KANHA_IMAGES.dancingNotes },
  { label: 'Book Sit', src: KANHA_IMAGES.bookSit },
  { label: 'Calf Hug', src: KANHA_IMAGES.calfHug1 },
  { label: 'Rainbow', src: KANHA_IMAGES.rainbowGrowing },
  { label: 'Pot Hug', src: KANHA_IMAGES.potHug },
  { label: 'Feather Hug', src: KANHA_IMAGES.featherHug },
  { label: 'Lily Pad', src: KANHA_IMAGES.lilyPad },
  { label: 'Happy Kanha', src: KANHA_IMAGES.crawlingHappy },
];

export function SettingsPage() {
  const {
    data,
    gamification,
    updateProfile,
    restoreData,
    resetAllData,
    loadStarterPack,
    user,
    authLoading,
    syncStatus,
    syncError,
    signInWithGoogle,
    signOut,
    syncNow,
  } = useApp();
  const [name, setName] = useState(data.profile.name);
  const [title, setTitle] = useState(data.profile.title || 'Cozy Explorer');
  const [bio, setBio] = useState(data.profile.bio || '');
  const [avatar, setAvatar] = useState(data.profile.avatar || KANHA_IMAGES.crawlingHappy);
  const [companionName, setCompanionName] = useState(data.profile.companionName);
  const [dailyGoalPercent, setDailyGoalPercent] = useState(data.profile.dailyGoalPercent || 80);
  const [wakeTime, setWakeTime] = useState(data.profile.wakeTime || '07:00');
  const [sleepTime, setSleepTime] = useState(data.profile.sleepTime || '22:30');
  const [pomo, setPomo] = useState(data.profile.pomodoroMinutes);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const theme = data.profile.theme === 'dark' ? 'dark' : 'light';
  const isDark = theme === 'dark';
  const kanhaMode = Boolean(data.profile.kanhaMode);
  const [secretClicks, setSecretClicks] = useState(0);

  const handleSecretTap = () => {
    const next = secretClicks + 1;
    if (next >= 3) {
      const nextMode = !kanhaMode;
      updateProfile({
        kanhaMode: nextMode,
        theme,
      });
      setSecretClicks(0);
      setStatusMsg(nextMode ? 'Kanha Mode unlocked ♡' : 'Switched back to Simple Mode');
    } else {
      setSecretClicks(next);
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: name.trim() || 'y/n',
      title: title.trim() || 'Cozy Explorer',
      bio: bio.trim(),
      avatar,
      companionName: companionName.trim() || 'Kanha',
      dailyGoalPercent: Math.min(100, Math.max(10, Number(dailyGoalPercent) || 80)),
      wakeTime,
      sleepTime,
      pomodoroMinutes: Number(pomo) || 25,
    });
    setStatusMsg('Profile preferences saved!');
    setErrorMsg('');
  };

  const downloadFile = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = validateBackupJSON(text);
    if (!res.ok) {
      setErrorMsg(res.error);
      setStatusMsg('');
    } else {
      restoreData(res.data);
      setName(res.data.profile.name);
      setTitle(res.data.profile.title || 'Cozy Explorer');
      setBio(res.data.profile.bio || '');
      setAvatar(res.data.profile.avatar || KANHA_IMAGES.crawlingHappy);
      setCompanionName(res.data.profile.companionName);
      setDailyGoalPercent(res.data.profile.dailyGoalPercent || 80);
      setWakeTime(res.data.profile.wakeTime || '07:00');
      setSleepTime(res.data.profile.sleepTime || '22:30');
      setPomo(res.data.profile.pomodoroMinutes);
      setStatusMsg('Backup restored successfully!');
      setErrorMsg('');
    }
    e.target.value = '';
  };

  return (
    <div className={kanhaMode ? 'grid grid-cols-1 xl:grid-cols-12 gap-6 items-start' : 'max-w-3xl space-y-6'}>
      {/* Left Columns: Profile, Theme & Backups */}
      <div className={kanhaMode ? 'xl:col-span-7 space-y-6' : 'space-y-6'}>
        {/* Live Profile Card */}
        <div
          className={`rounded-3xl border border-[#E5DFF7] p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4 shadow-xs ${
            kanhaMode
              ? 'bg-gradient-to-r from-[#F6DCE8]/65 via-[#DCD6F7]/55 to-[#D9EAF7]/65'
              : 'bg-[#F9EDF3]'
          }`}
        >
          <div className="flex items-center gap-4 min-w-0">
            {kanhaMode && avatar.includes('images/') ? (
              <img
                src={avatar.startsWith('/images/') ? avatar.slice(1) : avatar}
                alt="Profile avatar"
                className="w-20 h-20 object-contain rounded-3xl bg-white/85 p-1 border border-white shadow-xs shrink-0"
              />
            ) : (
              <MinimalAvatarBadge id={avatar} size="lg" />
            )}
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/85 text-[10px] font-bold text-[#7E6BC4]">
                {title || 'Cozy Explorer'}
              </span>
              <h1 className="font-pixel text-2xl text-[#514D60] mt-0.5">{name || 'y/n'}</h1>
              {bio && <p className="text-xs text-[#6B667C] italic mt-0.5">“{bio}”</p>}
            </div>
          </div>
          <div className="flex gap-2.5 shrink-0">
            <div className="rounded-2xl bg-white/85 px-3.5 py-2 text-center">
              <div className="flex items-center justify-center gap-1 text-xs font-bold text-[#514D60]">
                {kanhaMode ? <PixelPeacockFeather className="w-4 h-4" /> : <Star className="w-4 h-4 text-[#E5B84B]" />} Lvl {gamification.level}
              </div>
              <div className="text-[10px] text-[#7E7991]">{getLevelNickname(gamification.level, kanhaMode)}</div>
            </div>
            <div className="rounded-2xl bg-white/85 px-3.5 py-2 text-center">
              <div className="flex items-center justify-center gap-1 text-xs font-bold text-[#514D60]">
                <Flame className="w-3.5 h-3.5 text-[#D98B3A]" /> {gamification.currentStreak}d
              </div>
              <div className="text-[10px] text-[#7E7991]">Streak</div>
            </div>
          </div>
        </div>

        {statusMsg && (
          <div className="rounded-2xl bg-[#D9EFE3] border border-[#A5DEC0] px-4 py-3 text-xs font-bold text-[#2F6347]">
            {statusMsg}
          </div>
        )}
        {errorMsg && (
          <div className="rounded-2xl bg-[#F6DCE8] border border-[#E2A9C1] px-4 py-3 text-xs font-bold text-[#9A4E6E]">
            {errorMsg}
          </div>
        )}

        {/* Account & Private Cloud Sync Card */}
        <div className="rounded-3xl bg-white border border-[#E7E2F7] p-6 shadow-xs">
          <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
            <div>
              <h2 className="font-pixel text-lg text-[#514D60] flex items-center gap-2">
                <Cloud className="w-5 h-5 text-[#6F5BBF]" /> Account &amp; Cloud Sync
              </h2>
              <p className="text-xs text-[#7E7991] mt-0.5 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#2F6347] shrink-0" />
                Private to your Google account (protected by Row-Level Security). Syncs across Web &amp; Mac.
              </p>
            </div>
            {user && (
              <span
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                  syncStatus === 'error'
                    ? 'bg-[#F6DCE8] text-[#9A4E6E]'
                    : syncStatus === 'syncing'
                    ? 'bg-[#D9EAF7] text-[#355A7A]'
                    : 'bg-[#D9EFE3] text-[#2F6347]'
                }`}
              >
                {syncStatus === 'syncing'
                  ? 'Syncing...'
                  : syncStatus === 'error'
                  ? 'Sync error'
                  : 'Synced'}
              </span>
            )}
          </div>

          {syncError && (
            <div className="mb-3 rounded-2xl bg-[#F6DCE8] border border-[#E2A9C1] px-3.5 py-2.5 text-xs font-semibold text-[#9A4E6E]">
              {syncError}
            </div>
          )}

          {authLoading ? (
            <p className="text-xs text-[#7E7991]">Checking account session...</p>
          ) : user ? (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-3 min-w-0">
                {user.user_metadata?.avatar_url ? (
                  <img
                    src={String(user.user_metadata.avatar_url)}
                    alt="Google avatar"
                    className="w-10 h-10 rounded-full border border-[#E7E2F7] shrink-0"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-[#EFEBF9] flex items-center justify-center font-bold text-sm text-[#6F5BBF] shrink-0">
                    {(user.email || 'U')[0].toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#514D60] truncate">
                    {String(user.user_metadata?.full_name || user.email || 'Signed-in User')}
                  </div>
                  <div className="text-xs text-[#7E7991] truncate">{user.email}</div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void syncNow()}
                  disabled={syncStatus === 'syncing'}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EFEBF9] text-[#514D60] text-xs font-bold hover:bg-[#E2DAF7] transition-colors"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`} />
                  Sync Now
                </button>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E7E2F7] text-[#7E7991] text-xs font-bold hover:bg-[#FAF8FF] transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" /> Sign Out
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-[#514D60] text-white text-xs font-bold hover:bg-[#3F3B4D] transition-colors shadow-xs"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#EA4335"
                  d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.7-2.6C16.9 3.3 14.7 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12s4.3 9.6 9.6 9.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12z"
                />
              </svg>
              Continue with Google
            </button>
          )}
        </div>

        {/* Appearance / Theme Mode Card */}
        <div className="rounded-3xl bg-white border border-[#E7E2F7] p-6 shadow-xs">
          <h2 className="font-pixel text-lg text-[#514D60] mb-1">Appearance &amp; Vibe</h2>
          <p className="text-xs text-[#7E7991] mb-4">
            Choose between Day Mode and Night Mode.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => updateProfile({ theme: 'light' })}
              className={`p-3.5 rounded-2xl border-2 text-left transition-all flex items-center gap-2.5 ${
                theme === 'light'
                  ? 'border-[#B4A7EE] bg-[#FAF8FF]'
                  : 'border-[#ECE8F6] hover:border-[#DCD6F7]'
              }`}
            >
              <div className="w-9 h-9 rounded-xl bg-[#F8EDC9] flex items-center justify-center text-[#9A7421] shrink-0">
                <Sun className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-extrabold text-[#514D60]">Day Mode</div>
                <div className="text-[10px] text-[#7E7991]">
                  {kanhaMode ? 'Warm & airy' : 'Clean solid pastel'}
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => updateProfile({ theme: 'dark' })}
              className={`p-3.5 rounded-2xl border-2 text-left transition-all flex items-center gap-2.5 ${
                isDark
                  ? kanhaMode
                    ? 'border-[#2A9D8F] bg-[#0B2239]/80'
                    : 'border-[#8C2B46] bg-[#241219]'
                  : 'border-[#ECE8F6] hover:border-[#88BBE6]'
              }`}
            >
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  kanhaMode
                    ? 'bg-gradient-to-br from-[#0F4C81] to-[#2A9D8F] text-[#E9C46A]'
                    : 'bg-gradient-to-br from-[#2B0E17] to-[#7A203A] text-[#F4ECE6]'
                }`}
              >
                <Moon className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-extrabold text-[#514D60]">Night Mode</div>
                <div className="text-[10px] text-[#7E7991]">
                  {kanhaMode ? 'Peacock nebula & stars' : 'Velvet noir & rose'}
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* Personal Profile Form */}
        <form
          onSubmit={handleSaveProfile}
          className="rounded-3xl bg-white border border-[#E7E2F7] p-6 shadow-xs space-y-5"
        >
          <h2 className="font-pixel text-lg text-[#514D60]">Customize Personal Profile</h2>

          {/* Avatar Picker */}
          <div>
            <label className="block text-xs font-bold text-[#6B667C] mb-2">Choose Your Avatar</label>
            {kanhaMode ? (
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2.5">
                {AVATAR_OPTIONS.map((opt) => (
                  <button
                    type="button"
                    key={opt.src}
                    onClick={() => setAvatar(opt.src)}
                    title={opt.label}
                    className={`p-1.5 rounded-2xl border-2 transition-all bg-[#FFFDF8] flex items-center justify-center ${
                      (avatar.startsWith('/images/') ? avatar.slice(1) : avatar) === opt.src
                        ? 'border-[#9B8FE2] bg-[#DCD6F7]/35 scale-105'
                        : 'border-[#F1EEF9] hover:border-[#DCD6F7]'
                    }`}
                  >
                    <img src={opt.src} alt={opt.label} className="w-11 h-11 object-contain mx-auto" />
                  </button>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {MINIMAL_AVATAR_OPTIONS.map((opt) => (
                  <button
                    type="button"
                    key={opt.id}
                    onClick={() => setAvatar(opt.id)}
                    title={opt.label}
                    className={`p-2 rounded-2xl border-2 transition-all bg-[#FFFDF8] flex flex-col items-center gap-1 ${
                      avatar === opt.id
                        ? 'border-[#9B8FE2] bg-[#DCD6F7]/35 scale-105'
                        : 'border-[#F1EEF9] hover:border-[#DCD6F7]'
                    }`}
                  >
                    <MinimalAvatarBadge id={opt.id} size="sm" />
                    <span className="text-[10px] font-bold text-[#6B667C]">{opt.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#6B667C] mb-1">Your Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-2xl border border-[#E5E0F5] px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#DCD6F7]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#6B667C] mb-1">
                Title / Role Tagline
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Cozy Explorer, Mindful Scholar"
                className="w-full rounded-2xl border border-[#E5E0F5] px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#DCD6F7]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#6B667C] mb-1">
              Personal Affirmation / Bio
            </label>
            <input
              type="text"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="e.g., Growing gently every single day..."
              className="w-full rounded-2xl border border-[#E5E0F5] px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#DCD6F7]"
            />
          </div>

          <div className={`grid grid-cols-1 ${kanhaMode ? 'sm:grid-cols-2' : ''} gap-4`}>
            {kanhaMode && (
              <div>
                <label className="block text-xs font-bold text-[#6B667C] mb-1">Companion Name</label>
                <input
                  type="text"
                  value={companionName}
                  onChange={(e) => setCompanionName(e.target.value)}
                  className="w-full rounded-2xl border border-[#E5E0F5] px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#DCD6F7]"
                />
              </div>
            )}
            <div>
              <label className="block text-xs font-bold text-[#6B667C] mb-1">
                Daily Goal Target (%)
              </label>
              <input
                type="number"
                min={10}
                max={100}
                value={dailyGoalPercent}
                onChange={(e) => setDailyGoalPercent(Number(e.target.value))}
                className="w-full rounded-2xl border border-[#E5E0F5] px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#DCD6F7]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#6B667C] mb-1">Wake-up Time</label>
              <input
                type="time"
                value={wakeTime}
                onChange={(e) => setWakeTime(e.target.value)}
                className="w-full rounded-2xl border border-[#E5E0F5] px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#DCD6F7]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#6B667C] mb-1">Wind-down Time</label>
              <input
                type="time"
                value={sleepTime}
                onChange={(e) => setSleepTime(e.target.value)}
                className="w-full rounded-2xl border border-[#E5E0F5] px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#DCD6F7]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#6B667C] mb-1">
                Focus Timer (mins)
              </label>
              <input
                type="number"
                min={5}
                max={120}
                value={pomo}
                onChange={(e) => setPomo(Number(e.target.value))}
                className="w-full rounded-2xl border border-[#E5E0F5] px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#DCD6F7]"
              />
            </div>
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 rounded-2xl bg-[#B4A7EE] hover:bg-[#A090E6] text-white text-xs font-bold shadow-xs"
          >
            Save Profile
          </button>
        </form>

        {/* Data Export & Backup */}
        <div className="rounded-3xl bg-white border border-[#E7E2F7] p-6 shadow-xs space-y-4">
          <h2 className="font-pixel text-lg text-[#514D60]">Data Backup &amp; Export</h2>
          <p className="text-xs text-[#7E7991]">
            All your habits, tasks, missed-task reasons, and reflections are saved locally in your browser. Export a backup anytime.
          </p>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() =>
                downloadFile(
                  exportAsJSON(data),
                  `kanha-quest-backup-${new Date().toISOString().slice(0, 10)}.json`,
                  'application/json'
                )
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#D9EAF7] hover:bg-[#C6E0F4] text-xs font-bold text-[#514D60]"
            >
              <Download className="w-4 h-4" /> Export JSON Backup
            </button>

            <button
              onClick={() =>
                downloadFile(
                  exportAsCSV(data),
                  `kanha-quest-history-${new Date().toISOString().slice(0, 10)}.csv`,
                  'text/csv'
                )
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#D9EFE3] hover:bg-[#C6E8D5] text-xs font-bold text-[#356A4E]"
            >
              <Download className="w-4 h-4" /> Export CSV Report
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#F8EDC9] hover:bg-[#F1E0AA] text-xs font-bold text-[#6E5B24]"
            >
              <Upload className="w-4 h-4" /> Restore from JSON
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImportFile}
              className="hidden"
            />
          </div>

          <div className="pt-3 border-t border-[#F2EFF9] flex flex-wrap gap-3">
            <button
              onClick={() => {
                loadStarterPack();
                setStatusMsg('Starter habits added to your list!');
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-[#FAF8FF] border border-[#E5DFF7] text-xs font-bold text-[#514D60] hover:bg-[#F1ECFC]"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#8A75DE]" /> Add Starter Habits
            </button>

            <button
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-[#FFF3F7] border border-[#F2D3E1] text-xs font-bold text-[#B85A7C] hover:bg-[#F6DCE8]/60"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset All Data
            </button>
          </div>
        </div>
        {/* Discreet Version Footer with hidden 3-tap secret toggle */}
        <div className="text-center text-[11px] text-[#9A95AC] pt-1 select-none">
          {kanhaMode ? 'Kanha Quest' : 'Qwest'} v1.0 · Made with{' '}
          <button
            type="button"
            onClick={handleSecretTap}
            className="cursor-default hover:text-[#7E6BC4] focus:outline-none"
            aria-label="Version dot"
          >
            ♡
          </button>
        </div>
      </div>

      {/* Right 5 Columns: Serene Sanctuary (Kanha Mode Only) */}
      {kanhaMode && (
        <div className="xl:col-span-5 xl:sticky xl:top-6">
        <div
          className={`rounded-3xl p-3 sm:p-4 border shadow-lg relative overflow-hidden ${
            isDark
              ? 'bg-gradient-to-b from-[#0E2B44]/85 via-[#091F33]/90 to-[#0C2F3E]/85 border-[#2A9D8F]/35'
              : 'bg-gradient-to-b from-[#FFF9EC] via-[#F9EDD4] to-[#F4E6D8] border-[#EED9B7]'
          }`}
        >
          {/* Soft ambient golden/peacock glow */}
          <div
            className="pointer-events-none absolute -top-16 -right-16 w-48 h-48 rounded-full blur-3xl opacity-50"
            style={{ background: isDark ? '#2A9D8F' : '#F3D28B' }}
          />
          <div
            className="pointer-events-none absolute -bottom-16 -left-16 w-48 h-48 rounded-full blur-3xl opacity-45"
            style={{ background: isDark ? '#2563EB' : '#E9C89B' }}
          />

          <div className="relative rounded-2xl overflow-hidden border-2 border-[#E9C46A]/60 shadow-md">
            <img
              src="images/near_profile.jpg"
              alt="Divine Krishna"
              className="w-full min-h-[480px] object-cover block"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1A140E]/75 via-[#1A140E]/25 to-transparent p-5 pt-14 text-white">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#F8EDC9]">
                <PixelPeacockFeather className="w-4 h-4" />
                Serene Sanctuary
              </div>
              <p className="font-pixel text-2xl text-[#FFF8E8] leading-snug mt-0.5">
                “{bio || 'Walk gently, shine softly, sakhi.'}”
              </p>
            </div>
          </div>
        </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmReset}
        title="Reset All Data?"
        message="This will clear all habits, extra tasks, history, XP, and notes. Consider exporting a JSON backup first."
        confirmLabel="Reset Everything"
        onConfirm={() => {
          resetAllData();
          setConfirmReset(false);
          setStatusMsg('Application reset to a fresh start.');
        }}
        onCancel={() => setConfirmReset(false)}
      />
    </div>
  );
}
