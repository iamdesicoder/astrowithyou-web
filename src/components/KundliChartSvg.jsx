import React from 'react';
import { motion } from 'motion/react';

const DEFAULT_HOUSES = [
  { house: 1, sign: '1', planets: 'Asc • Su', x: 160, y: 82 },
  { house: 2, sign: '2', planets: 'Me', x: 86, y: 42 },
  { house: 3, sign: '3', planets: 'Ve', x: 42, y: 86 },
  { house: 4, sign: '4', planets: 'Mo', x: 82, y: 160 },
  { house: 5, sign: '5', planets: 'Ma', x: 42, y: 234 },
  { house: 6, sign: '6', planets: 'Ra', x: 86, y: 278 },
  { house: 7, sign: '7', planets: 'Ju', x: 160, y: 238 },
  { house: 8, sign: '8', planets: '', x: 234, y: 278 },
  { house: 9, sign: '9', planets: 'Sa', x: 278, y: 234 },
  { house: 10, sign: '10', planets: 'Ke', x: 238, y: 160 },
  { house: 11, sign: '11', planets: '', x: 278, y: 86 },
  { house: 12, sign: '12', planets: '', x: 234, y: 42 },
];

export default function KundliChartSvg({ houses = DEFAULT_HOUSES, title = 'Lagna Chart (D1)' }) {
  return (
    <div className="flex flex-col items-center">
      <div className="text-xs uppercase tracking-[0.2em] text-[#F4C44E] font-semibold mb-2">{title}</div>
      <motion.svg
        viewBox="0 0 320 320"
        className="w-full max-w-[320px] aspect-square rounded-2xl bg-[#090F1E] border border-[#E5B23E]/40 shadow-2xl"
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.45 }}
      >
        <defs>
          <linearGradient id="goldStroke" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FAD97E" />
            <stop offset="100%" stopColor="#C69022" />
          </linearGradient>
        </defs>
        <rect x="8" y="8" width="304" height="304" fill="none" stroke="url(#goldStroke)" strokeWidth="2" />
        {/* Diagonals */}
        <line x1="8" y1="8" x2="312" y2="312" stroke="url(#goldStroke)" strokeWidth="1.4" opacity="0.85" />
        <line x1="312" y1="8" x2="8" y2="312" stroke="url(#goldStroke)" strokeWidth="1.4" opacity="0.85" />
        {/* Inner Diamond */}
        <polygon points="160,8 312,160 160,312 8,160" fill="rgba(229,178,62,0.04)" stroke="url(#goldStroke)" strokeWidth="1.6" />

        {houses.map((h) => (
          <g key={h.house}>
            <text x={h.x} y={h.y - 8} textAnchor="middle" fill="#94A3B8" fontSize="10" fontWeight="600">
              {h.sign}
            </text>
            {h.planets && (
              <text x={h.x} y={h.y + 9} textAnchor="middle" fill="#F4C44E" fontSize="11.5" fontWeight="700">
                {h.planets}
              </text>
            )}
          </g>
        ))}
      </motion.svg>
    </div>
  );
}
