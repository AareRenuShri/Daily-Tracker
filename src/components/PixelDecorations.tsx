import React from 'react';

export function PixelStar({ className = 'w-5 h-5', color = '#F3C969' }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 12 12" className={className} shapeRendering="crispEdges" aria-hidden="true">
      <rect x="5" y="1" width="2" height="2" fill={color} />
      <rect x="5" y="9" width="2" height="2" fill={color} />
      <rect x="1" y="5" width="2" height="2" fill={color} />
      <rect x="9" y="5" width="2" height="2" fill={color} />
      <rect x="3" y="3" width="6" height="6" fill={color} />
      <rect x="5" y="5" width="2" height="2" fill="#FFFDF8" />
    </svg>
  );
}

export function PixelHeart({ className = 'w-4 h-4', color = '#E99EB8' }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 11 10" className={className} shapeRendering="crispEdges" aria-hidden="true">
      <rect x="1" y="1" width="3" height="2" fill={color} />
      <rect x="7" y="1" width="3" height="2" fill={color} />
      <rect x="0" y="2" width="11" height="3" fill={color} />
      <rect x="1" y="5" width="9" height="2" fill={color} />
      <rect x="3" y="7" width="5" height="1" fill={color} />
      <rect x="4" y="8" width="3" height="1" fill={color} />
      <rect x="5" y="9" width="1" height="1" fill={color} />
      <rect x="2" y="2" width="1" height="1" fill="#FFFDF8" />
    </svg>
  );
}

export function PixelSprout({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 12" className={className} shapeRendering="crispEdges" aria-hidden="true">
      <rect x="5" y="5" width="2" height="6" fill="#7FB896" />
      <rect x="2" y="3" width="3" height="2" fill="#9ED5B5" />
      <rect x="3" y="2" width="2" height="1" fill="#9ED5B5" />
      <rect x="7" y="2" width="3" height="2" fill="#7FB896" />
      <rect x="7" y="1" width="2" height="1" fill="#9ED5B5" />
      <rect x="3" y="10" width="6" height="1" fill="#C9B79C" />
    </svg>
  );
}

export function PixelCloud({ className = 'w-8 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 10" className={className} shapeRendering="crispEdges" aria-hidden="true">
      <rect x="4" y="2" width="5" height="2" fill="#E8F2FA" />
      <rect x="2" y="4" width="11" height="3" fill="#E8F2FA" />
      <rect x="1" y="6" width="14" height="3" fill="#D9EAF7" />
    </svg>
  );
}

export function PixelFlower({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 12" className={className} shapeRendering="crispEdges" aria-hidden="true">
      <rect x="5" y="1" width="2" height="2" fill="#F6DCE8" />
      <rect x="5" y="7" width="2" height="2" fill="#F6DCE8" />
      <rect x="2" y="4" width="2" height="2" fill="#F6DCE8" />
      <rect x="8" y="4" width="2" height="2" fill="#F6DCE8" />
      <rect x="4" y="3" width="4" height="4" fill="#F8EDC9" />
      <rect x="5" y="4" width="2" height="2" fill="#E7C266" />
      <rect x="5" y="9" width="2" height="3" fill="#89BF9E" />
    </svg>
  );
}

export function PixelPeacockFeather({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <img
      src="images/peacock-feather.png"
      alt="Peacock Feather"
      className={`${className} object-contain shrink-0`}
    />
  );
}

export function PixelCat({ className = 'w-20 h-20' }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
      {/* Ears */}
      <rect x="3" y="2" width="2" height="2" fill="#DCD6F7" />
      <rect x="11" y="2" width="2" height="2" fill="#DCD6F7" />
      <rect x="4" y="3" width="1" height="1" fill="#F6DCE8" />
      <rect x="11" y="3" width="1" height="1" fill="#F6DCE8" />
      {/* Head */}
      <rect x="3" y="4" width="10" height="7" fill="#EAE6FA" />
      <rect x="2" y="5" width="12" height="5" fill="#EAE6FA" />
      {/* Eyes */}
      <rect x="5" y="6" width="1" height="2" fill="#514D60" />
      <rect x="10" y="6" width="1" height="2" fill="#514D60" />
      {/* Blush & Nose */}
      <rect x="4" y="8" width="1" height="1" fill="#F2B8CE" />
      <rect x="11" y="8" width="1" height="1" fill="#F2B8CE" />
      <rect x="7" y="8" width="2" height="1" fill="#E99EB8" />
      {/* Body & Tail */}
      <rect x="4" y="11" width="8" height="3" fill="#DCD6F7" />
      <rect x="12" y="10" width="2" height="2" fill="#DCD6F7" />
      <rect x="13" y="8" width="1" height="2" fill="#DCD6F7" />
    </svg>
  );
}

export function PixelBunny({ className = 'w-20 h-20' }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
      {/* Long ears */}
      <rect x="4" y="1" width="2" height="4" fill="#F6DCE8" />
      <rect x="10" y="1" width="2" height="4" fill="#F6DCE8" />
      <rect x="5" y="2" width="1" height="3" fill="#E9B2CA" />
      <rect x="10" y="2" width="1" height="3" fill="#E9B2CA" />
      {/* Head */}
      <rect x="3" y="5" width="10" height="6" fill="#FFF4F8" />
      <rect x="5" y="7" width="1" height="2" fill="#514D60" />
      <rect x="10" y="7" width="1" height="2" fill="#514D60" />
      <rect x="7" y="8" width="2" height="1" fill="#E99EB8" />
      {/* Body */}
      <rect x="4" y="11" width="8" height="3" fill="#F6DCE8" />
    </svg>
  );
}

export function PixelChick({ className = 'w-20 h-20' }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
      <rect x="7" y="2" width="2" height="1" fill="#F3C969" />
      <rect x="4" y="3" width="8" height="8" fill="#F8EDC9" />
      <rect x="3" y="5" width="10" height="5" fill="#F8EDC9" />
      <rect x="5" y="6" width="1" height="2" fill="#514D60" />
      <rect x="10" y="6" width="1" height="2" fill="#514D60" />
      <rect x="7" y="8" width="2" height="1" fill="#E8A24A" />
      <rect x="5" y="11" width="2" height="2" fill="#E8A24A" />
      <rect x="9" y="11" width="2" height="2" fill="#E8A24A" />
    </svg>
  );
}

export function PixelAvatarIcon({ id, className = 'w-12 h-12' }: { id?: string; className?: string }) {
  if (id === 'pixel-bunny') return <PixelBunny className={className} />;
  if (id === 'pixel-chick') return <PixelChick className={className} />;
  if (id === 'pixel-sprout') return <PixelSprout className={className} />;
  if (id === 'pixel-flower') return <PixelFlower className={className} />;
  if (id === 'pixel-star') return <PixelStar className={className} />;
  return <PixelCat className={className} />;
}

export function PixelTrophy({ className = 'w-6 h-6', unlocked = true }: { className?: string; unlocked?: boolean }) {
  const gold = unlocked ? '#F1C762' : '#D5D2DF';
  const shade = unlocked ? '#D7A843' : '#BCB8C9';
  return (
    <svg viewBox="0 0 14 14" className={className} shapeRendering="crispEdges" aria-hidden="true">
      <rect x="3" y="2" width="8" height="5" fill={gold} />
      <rect x="1" y="3" width="2" height="3" fill={shade} />
      <rect x="11" y="3" width="2" height="3" fill={shade} />
      <rect x="4" y="7" width="6" height="2" fill={shade} />
      <rect x="6" y="9" width="2" height="2" fill={shade} />
      <rect x="4" y="11" width="6" height="2" fill={gold} />
      <rect x="5" y="3" width="2" height="2" fill="#FFFDF8" />
    </svg>
  );
}
