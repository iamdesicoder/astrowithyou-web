import React from 'react';

const NORTH_COORDS = [
  { house: 1, x: 160, y: 82 },
  { house: 2, x: 86, y: 42 },
  { house: 3, x: 42, y: 86 },
  { house: 4, x: 82, y: 160 },
  { house: 5, x: 42, y: 234 },
  { house: 6, x: 86, y: 278 },
  { house: 7, x: 160, y: 238 },
  { house: 8, x: 234, y: 278 },
  { house: 9, x: 278, y: 234 },
  { house: 10, x: 238, y: 160 },
  { house: 11, x: 278, y: 86 },
  { house: 12, x: 234, y: 42 },
];

// South Indian Fixed Sign Positions (4x4 grid outer 12 boxes, 1=Aries..12=Pisces)
const SOUTH_SIGN_BOXES = [
  { sign: 12, col: 0, row: 0, label: 'Pi' },
  { sign: 1, col: 1, row: 0, label: 'Ar' },
  { sign: 2, col: 2, row: 0, label: 'Ta' },
  { sign: 3, col: 3, row: 0, label: 'Ge' },
  { sign: 4, col: 3, row: 1, label: 'Cn' },
  { sign: 5, col: 3, row: 2, label: 'Le' },
  { sign: 6, col: 3, row: 3, label: 'Vi' },
  { sign: 7, col: 2, row: 3, label: 'Li' },
  { sign: 8, col: 1, row: 3, label: 'Sc' },
  { sign: 9, col: 0, row: 3, label: 'Sg' },
  { sign: 10, col: 0, row: 2, label: 'Cp' },
  { sign: 11, col: 0, row: 1, label: 'Aq' },
];

export default function KundliChartSvg({
  housePlanets = {},
  ascendantSignNumber = 1,
  styleType = 'north', // 'north' | 'south'
  title = 'Lagna Chart (D1)',
}) {
  if (styleType === 'south') {
    const signPlanets = {};
    for (let s = 1; s <= 12; s++) signPlanets[s] = [];
    for (let h = 1; h <= 12; h++) {
      const signNum = ((ascendantSignNumber - 1 + h - 1) % 12) + 1;
      const list = housePlanets[h] || [];
      signPlanets[signNum] = h === 1 ? ['Asc', ...list] : [...list];
    }

    return (
      <div className="flex flex-col items-center">
        <div className="text-[11px] uppercase tracking-[0.18em] text-[#F4C44E] font-bold mb-2">{title} • South Indian</div>
        <svg viewBox="0 0 320 320" className="w-full max-w-[300px] aspect-square rounded-2xl bg-[#090F1E] border border-[#E5B23E]/40 shadow-xl">
          {SOUTH_SIGN_BOXES.map((b) => {
            const x = 8 + b.col * 76;
            const y = 8 + b.row * 76;
            const pls = signPlanets[b.sign] || [];
            const isAsc = b.sign === ascendantSignNumber;
            return (
              <g key={b.sign}>
                <rect
                  x={x}
                  y={y}
                  width="76"
                  height="76"
                  fill={isAsc ? 'rgba(229,178,62,0.12)' : 'rgba(15,23,42,0.5)'}
                  stroke="#D4A237"
                  strokeWidth="1.2"
                />
                <text x={x + 6} y={y + 15} fill="#94A3B8" fontSize="9.5" fontWeight="600">
                  {b.label}
                </text>
                <text x={x + 38} y={y + 44} textAnchor="middle" fill="#F4C44E" fontSize="11" fontWeight="700">
                  {pls.slice(0, 3).join(' ')}
                </text>
                {pls.length > 3 && (
                  <text x={x + 38} y={y + 59} textAnchor="middle" fill="#FAD97E" fontSize="10.5" fontWeight="600">
                    {pls.slice(3).join(' ')}
                  </text>
                )}
              </g>
            );
          })}
          <rect x="84" y="84" width="152" height="152" fill="#0B1120" stroke="#D4A237" strokeWidth="1.4" />
          <text x="160" y="154" textAnchor="middle" fill="#F4C44E" fontSize="12" fontWeight="700">
            RASHI CHART
          </text>
          <text x="160" y="172" textAnchor="middle" fill="#94A3B8" fontSize="10">
            Lahiri Sidereal
          </text>
        </svg>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center">
      <div className="text-[11px] uppercase tracking-[0.18em] text-[#F4C44E] font-bold mb-2">{title} • North Indian</div>
      <svg viewBox="0 0 320 320" className="w-full max-w-[300px] aspect-square rounded-2xl bg-[#090F1E] border border-[#E5B23E]/40 shadow-xl">
        <defs>
          <linearGradient id="goldLine" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FAD97E" />
            <stop offset="100%" stopColor="#C69022" />
          </linearGradient>
        </defs>
        <rect x="8" y="8" width="304" height="304" fill="none" stroke="url(#goldLine)" strokeWidth="2" />
        <line x1="8" y1="8" x2="312" y2="312" stroke="url(#goldLine)" strokeWidth="1.3" opacity="0.85" />
        <line x1="312" y1="8" x2="8" y2="312" stroke="url(#goldLine)" strokeWidth="1.3" opacity="0.85" />
        <polygon points="160,8 312,160 160,312 8,160" fill="rgba(229,178,62,0.05)" stroke="url(#goldLine)" strokeWidth="1.5" />
        {NORTH_COORDS.map((c) => {
          const signNum = ((ascendantSignNumber - 1 + c.house - 1) % 12) + 1;
          const pls = c.house === 1 ? ['Asc', ...(housePlanets[1] || [])] : (housePlanets[c.house] || []);
          return (
            <g key={c.house}>
              <text x={c.x} y={c.y - 8} textAnchor="middle" fill="#94A3B8" fontSize="10" fontWeight="600">
                {signNum}
              </text>
              {pls.length > 0 && (
                <text x={c.x} y={c.y + 8} textAnchor="middle" fill="#F4C44E" fontSize="10.5" fontWeight="700">
                  {pls.join(' ')}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
