export const PEACOCK_FEATHER_IMG = 'images/peacock-feather.png';

export const PIXEL_IMAGES = {
  gojo: 'images/pixel/pixel-gojo.png',
  luffy: 'images/pixel/pixel-luffy.png',
  ghostCat: 'images/pixel/pixel-ghost-cat.png',
  spiderman: 'images/pixel/pixel-spiderman.png',
  harry: 'images/pixel/pixel-harry.png',
  deadpool: 'images/pixel/pixel-deadpool.png',
  groot: 'images/pixel/pixel-groot.png',
  tanjiro: 'images/pixel/pixel-tanjiro.png',
  yor: 'images/pixel/pixel-yor.png',
  nezuko: 'images/pixel/pixel-nezuko.png',
  sukuna: 'images/pixel/pixel-sukuna.png',
  asta: 'images/pixel/pixel-asta.png',
  naruto: 'images/pixel/pixel-naruto.png',
  bunny: 'images/pixel/pixel-bunny.png',
  sharkCat: 'images/pixel/pixel-shark-cat.png',
  duck: 'images/pixel/pixel-duck.png',
  lopBunny: 'images/pixel/pixel-lop-bunny.png',
} as const;

export const PIXEL_CATEGORY_MAP: Record<string, string> = {
  All: PIXEL_IMAGES.luffy,
  Study: PIXEL_IMAGES.harry,
  Coding: PIXEL_IMAGES.gojo,
  Projects: PIXEL_IMAGES.asta,
  Health: PIXEL_IMAGES.tanjiro,
  Reading: PIXEL_IMAGES.yor,
  Wellness: PIXEL_IMAGES.nezuko,
  Mindfulness: PIXEL_IMAGES.groot,
  Other: PIXEL_IMAGES.spiderman,
};

export const PIXEL_TASK_FILTER_MAP: Record<string, string> = {
  all: PIXEL_IMAGES.naruto,
  upcoming: PIXEL_IMAGES.luffy,
  overdue: PIXEL_IMAGES.deadpool,
  completed: PIXEL_IMAGES.gojo,
  missed: PIXEL_IMAGES.duck,
};

export const KANHA_IMAGES = {
  crawlingHappy: 'images/kanha/kanha-crawling-happy.png',
  blanketPeek: 'images/kanha/kanha-blanket-peek.png',
  butterfly: 'images/kanha/kanha-butterfly.png',
  sleepingGrass: 'images/kanha/kanha-sleeping-grass.png',
  basket: 'images/kanha/kanha-basket.png',
  keepGoing: 'images/kanha/kanha-keep-going.png',
  moonSleep: 'images/kanha/kanha-moon-sleep.png',
  pillow: 'images/kanha/kanha-pillow.png',
  sunrise: 'images/kanha/kanha-sunrise.png',
  flowers: 'images/kanha/kanha-flowers.png',
  oneDay: 'images/kanha/kanha-one-day.png',
  blanketCozy: 'images/kanha/kanha-blanket-cozy.png',
  daisy: 'images/kanha/kanha-daisy.png',
  stillHere: 'images/kanha/kanha-still-here.png',
  starJar: 'images/kanha/kanha-star-jar.png',
  leafSleep: 'images/kanha/kanha-leaf-sleep.png',
  angel: 'images/kanha/kanha-angel.png',
  branchSleep: 'images/kanha/kanha-branch-sleep.png',
  beanie: 'images/kanha/kanha-beanie.png',
  mug: 'images/kanha/kanha-mug.png',
  youveGotThis: 'images/kanha/kanha-youve-got-this.png',
  // Sheet 2
  lotusHold: 'images/kanha/kanha-lotus-hold.png',
  vineFrame: 'images/kanha/kanha-vine-frame.png',
  wateringPlant: 'images/kanha/kanha-watering-plant.png',
  littleByLittle: 'images/kanha/kanha-little-by-little.png',
  turtleRide: 'images/kanha/kanha-turtle-ride.png',
  glowingOrb: 'images/kanha/kanha-glowing-orb.png',
  drum: 'images/kanha/kanha-drum.png',
  mushroom: 'images/kanha/kanha-mushroom.png',
  sandPlay: 'images/kanha/kanha-sand-play.png',
  telescope: 'images/kanha/kanha-telescope.png',
  softHearts: 'images/kanha/kanha-soft-hearts.png',
  fruitBasket: 'images/kanha/kanha-fruit-basket.png',
  lilyPad: 'images/kanha/kanha-lily-pad.png',
  drawingStar: 'images/kanha/kanha-drawing-star.png',
  bookSit: 'images/kanha/kanha-book-sit.png',
  garland: 'images/kanha/kanha-garland.png',
  pinwheel: 'images/kanha/kanha-pinwheel.png',
  teacup: 'images/kanha/kanha-teacup.png',
  bluebird: 'images/kanha/kanha-bluebird.png',
  umbrella: 'images/kanha/kanha-umbrella.png',
  rainbowGrowing: 'images/kanha/kanha-rainbow-growing.png',
  // Sheet 3
  calfHug1: 'images/kanha/kanha-calf-hug-1.png',
  fluteNotes: 'images/kanha/kanha-flute-notes.png',
  potPeek: 'images/kanha/kanha-pot-peek.png',
  butterflyCrawl: 'images/kanha/kanha-butterfly-crawl.png',
  calfNap: 'images/kanha/kanha-calf-nap.png',
  calfFluteStand: 'images/kanha/kanha-calf-flute-stand.png',
  potReach: 'images/kanha/kanha-pot-reach.png',
  eatingMakhan: 'images/kanha/kanha-eating-makhan.png',
  peacockFriend: 'images/kanha/kanha-peacock-friend.png',
  calfHug2: 'images/kanha/kanha-calf-hug-2.png',
  peacockFan: 'images/kanha/kanha-peacock-fan.png',
  calfZzz: 'images/kanha/kanha-calf-zzz.png',
  potDip: 'images/kanha/kanha-pot-dip.png',
  templeView: 'images/kanha/kanha-temple-view.png',
  fluteCalf: 'images/kanha/kanha-flute-calf.png',
  potHug: 'images/kanha/kanha-pot-hug.png',
  dancingNotes: 'images/kanha/kanha-dancing-notes.png',
  featherHug: 'images/kanha/kanha-feather-hug.png',
} as const;

export const MOTIVATIONAL_MESSAGES = [
  "You've got this, sakhi.",
  'One tiny, gentle step at a time still moves your whole garden forward, sakhi.',
  'Soft progress counts—even ten quiet minutes of focus is a win today, sakhi.',
  'Missed a habit? Be kind to yourself, reflect gently, and keep going, sakhi.',
  'Every completed task adds another little star to your jar, sakhi.',
  'Consistency is built in cozy daily moments, not perfection, sakhi.',
  'Kanha is cheering for you with all his heart today, sakhi.',
  'Rest when you need to, then return with a calm and steady mind, sakhi.',
  'Your quiet daily effort is blooming into something beautiful, sakhi.',
  'Trust your own pace; steady rivers carve the deepest valleys, sakhi.',
  'Small habits practiced with love become your greatest strength, sakhi.',
  'Start where you are, use what you have, and shine softly today, sakhi.',
  'A fresh sunrise brings a brand-new canvas for your dreams, sakhi.',
  'Be proud of how far you have already walked on this journey, sakhi.',
  'Let today be peaceful, purposeful, and full of little victories, sakhi.',
  'Your future self is already smiling and thanking you for today, sakhi.',
  'Breathe in calm, breathe out worry—you are doing wonderfully, sakhi.',
  'Even on slow days, showing up for yourself matters deeply, sakhi.',
  'May your focus feel light, joyful, and unhurried today, sakhi.',
  'Every page you read and every skill you practice stays with you, sakhi.',
  'Protect your peace and celebrate every single checkmark today, sakhi.',
  'Grace over guilt, progress over perfection—always remember that, sakhi.',
  'Little drops of water fill the whole ocean, one day at a time, sakhi.',
  'You are stronger, wiser, and more capable than you realize, sakhi.',
  'Keep your heart light and your intentions clear today, sakhi.',
  'Even a five-minute effort keeps the flame of your habit alive, sakhi.',
  'Do what you can with love, and let the rest unfold gently, sakhi.',
  'Your dedication today is planting seeds for tomorrow’s joy, sakhi.',
  'Stay curious, stay gentle, and keep believing in your path, sakhi.',
  'No effort done with sincerity is ever wasted, sakhi.',
  'Take a deep breath, sip some water, and take the next small step, sakhi.',
  'You deserve a life built on calm routines and joyful moments, sakhi.',
  'Shine at your own rhythm; flowers do not rush to bloom, sakhi.',
  'Let kindness toward yourself be your first habit every morning, sakhi.',
  'Every challenge you face today is shaping a brighter you, sakhi.',
  'May today bring clarity to your mind and warmth to your heart, sakhi.',
  'One focused hour today is worth ten worried hours tomorrow, sakhi.',
  'Celebrate the small wins—they are the building blocks of big dreams, sakhi.',
  'You are never behind when you are walking your own true path, sakhi.',
  'Keep going with a soft smile; magic lives in daily consistency, sakhi.',
];

export const PIXEL_MOTIVATIONAL_MESSAGES = [
  "You've got this! One tiny step at a time.",
  'Soft progress counts — even 10 minutes of focus is a win today.',
  'Missed a habit? Be kind to yourself, reflect, and keep going.',
  'Every completed task adds another little star to your jar.',
  'Consistency is built in cozy daily moments, not perfection.',
  'Rest when you need to, then return with a calm and steady mind.',
  'Your quiet daily effort is blooming into something wonderful.',
  'Small habits practiced with care become your greatest strength.',
  'Start where you are, use what you have, and shine softly today.',
  'Be proud of how far you have already come on this journey.',
  'Grace over guilt, progress over perfection — always remember that.',
  'Celebrate the small wins — they are the building blocks of big dreams.',
];

export function getDailySakhiQuote(dateKey: string, kanhaMode = false): string {
  const list = kanhaMode ? MOTIVATIONAL_MESSAGES : PIXEL_MOTIVATIONAL_MESSAGES;
  const [y, m, d] = dateKey.split('-').map(Number);
  const utcDay = Math.floor(Date.UTC(y, m - 1, d) / 86400000);
  const idx = ((utcDay % list.length) + list.length) % list.length;
  return list[idx];
}

export const MISSED_REASON_TAGS = [
  "Didn't have enough time",
  'Was tired',
  'Forgot about it',
  'Was distracted',
  'Had college work',
  'Unexpected commitments',
  'Not feeling motivated',
  'Other',
] as const;

export const CATEGORIES = [
  'Study',
  'Coding',
  'Projects',
  'Health',
  'Reading',
  'Wellness',
  'Mindfulness',
  'Other',
] as const;

export const PASTEL_COLORS = [
  { name: 'Lavender', hex: '#DCD6F7', border: '#B9AEEB' },
  { name: 'Soft Pink', hex: '#F6DCE8', border: '#E4B5CB' },
  { name: 'Baby Blue', hex: '#D9EAF7', border: '#AED0EC' },
  { name: 'Mint Green', hex: '#D9EFE3', border: '#A7D7BD' },
  { name: 'Butter Yellow', hex: '#F8EDC9', border: '#E5CF8B' },
] as const;

export const FOCUS_BG_IMAGES = [
  'images/focus_bg/IMG_2321.jpg',
  'images/focus_bg/IMG_2322.JPG',
  'images/focus_bg/IMG_2323.JPG',
  'images/focus_bg/IMG_2324.jpg',
  'images/focus_bg/IMG_2325.jpg',
  'images/focus_bg/IMG_2326.JPG',
  'images/focus_bg/IMG_2327.jpg',
  'images/focus_bg/IMG_2328.JPG',
  'images/focus_bg/IMG_2329.JPG',
  'images/focus_bg/IMG_2330.jpg',
  'images/focus_bg/IMG_2331.jpg',
  'images/focus_bg/IMG_2332.jpg',
  'images/focus_bg/IMG_2333.jpg',
  'images/focus_bg/IMG_1218%202.jpg',
  'images/focus_bg/Krishna.jpeg',
] as const;

export const LEVEL_NICKNAMES = [
  'Little Makhan Thief',
  'Lotus Petal Sprout',
  'Morning Bansuri',
  'Dewdrop Sakhi',
  'Peacock Dancer',
  'Starlight Dreamer',
  'Vrindavan Wanderer',
  'Golden Firefly',
  'Moonbeam Reader',
  'Sakhi of Serenity',
  'Yamuna Ripple',
  'Sweet Butterheart',
  'Cloud Whisperer',
  'Tulsi Blossom',
  'Velvet Twilight',
  'Sunbeam Weaver',
  'Gokul Stargazer',
  'Emerald Feather',
  'Honeybee Scholar',
  'Oceanic Pearl',
  'Saffron Dawn',
  'Mystic Flute Keeper',
  'Cozy Constellation',
  'Radiant Radha-Sakhi',
  'Celestial Lotus',
  'Peaceful Swan',
  'Evergreen Spirit',
  'Divine Harmony',
  'Luminous Soul',
  'Eternal Vrindavan Star',
] as const;

export const PIXEL_LEVEL_NICKNAMES = [
  'Pixel Initiate',
  'Quest Runner',
  'Starlight Ranger',
  'Arcade Strategist',
  'Emerald Knight',
  'Dungeon Scholar',
  'Crystal Sage',
  'Skyward Explorer',
  'Shadow Tactician',
  'Golden Paladin',
  'Aurora Vanguard',
  'Mythic Legend',
] as const;

export function getLevelNickname(level: number, kanhaMode = false): string {
  if (!kanhaMode) {
    if (level <= PIXEL_LEVEL_NICKNAMES.length) {
      return PIXEL_LEVEL_NICKNAMES[Math.max(0, level - 1)];
    }
    return `Pixel Legend · Tier ${level}`;
  }
  if (level <= LEVEL_NICKNAMES.length) {
    return LEVEL_NICKNAMES[Math.max(0, level - 1)];
  }
  return `Celestial Sakhi · Tier ${level}`;
}

export const CATEGORY_KANHA_MAP: Record<string, string> = {
  All: KANHA_IMAGES.flowers,
  Study: KANHA_IMAGES.bookSit,
  Coding: KANHA_IMAGES.telescope,
  Projects: KANHA_IMAGES.drawingStar,
  Health: KANHA_IMAGES.wateringPlant,
  Reading: KANHA_IMAGES.moonSleep,
  Wellness: KANHA_IMAGES.teacup,
  Mindfulness: KANHA_IMAGES.lotusHold,
  Other: KANHA_IMAGES.pinwheel,
};

export const TASK_FILTER_KANHA_MAP: Record<string, string> = {
  all: KANHA_IMAGES.oneDay,
  upcoming: KANHA_IMAGES.sunrise,
  overdue: KANHA_IMAGES.potReach,
  completed: KANHA_IMAGES.dancingNotes,
  missed: KANHA_IMAGES.blanketCozy,
};

export const DAILY_CHALLENGES = [
  { id: 'c1', title: 'Read a book or article for 15 minutes', xp: 40 },
  { id: 'c2', title: 'Do 20 squats or 15 jumping jacks to recharge', xp: 40 },
  { id: 'c3', title: 'Go for a 15-minute walk without checking your phone', xp: 40 },
  { id: 'c4', title: 'Run a 25-minute Pomodoro focus session', xp: 40 },
  { id: 'c5', title: 'Stretch your neck, shoulders, and back for 5 minutes', xp: 40 },
  { id: 'c6', title: 'Tidy up your desk or workspace in 5 minutes', xp: 40 },
  { id: 'c7', title: 'Complete your highest-priority task before 2 PM', xp: 40 },
  { id: 'c8', title: 'Read 10 pages of something you enjoy', xp: 40 },
  { id: 'c9', title: 'Hold a 45-second plank or do 10 push-ups', xp: 40 },
  { id: 'c10', title: 'Drink 2 full glasses of water & take 10 deep breaths', xp: 40 },
  { id: 'c11', title: 'Write a 1-sentence reflection or 3 gratitudes in your journal', xp: 40 },
  { id: 'c12', title: 'Finish at least 2 habits without skipping', xp: 40 },
  { id: 'c13', title: 'Spend 10 minutes learning or practicing a skill', xp: 40 },
  { id: 'c14', title: 'Clear one pending extra task from your list', xp: 40 },
];
