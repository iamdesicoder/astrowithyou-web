import React, { useMemo, useState } from 'react';
import { X, Sparkles, Share2 } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { computeKundliReport, computeDivisionalHouseMap, DIVISIONAL_CHARTS } from '../services/astrologyEngine';
import KundliChartSvg from './KundliChartSvg';

const TABS = [
  'Basic', 'Lagna', 'Navamsa', 'Transit', 'Dasha', 'Shad Bala', 'Yogini Dasha',
  'Ashtakvarga', 'Planets', 'Divisional (17)', 'KP', 'Sade Sati', 'Bhav Bala', 'Manglik',
];

export default function ProKundliModal() {
  const { proKundliProfile, setProKundliProfile, activeSession, sendActiveSessionMessage, notify } = useAppState();
  const [tab, setTab] = useState('Basic');
  const [chartStyle, setChartStyle] = useState('north');
  const [divIndex, setDivIndex] = useState(5); // D9 default

  const report = useMemo(() => (proKundliProfile ? computeKundliReport(proKundliProfile) : null), [proKundliProfile]);
  if (!proKundliProfile || !report) return null;

  const handleShareInChat = () => {
    const summary = `Pro Kundli (${proKundliProfile.name}): Asc ${report.ascendant}, Moon ${report.moonSign}, Nakshatra ${report.nakshatra}, Dasha: ${report.currentDasha}, ${report.mangalDosha}.`;
    if (activeSession) {
      sendActiveSessionMessage(summary);
      notify('Pro Kundli summary shared inside active chat!');
      setProKundliProfile(null);
    } else {
      navigator.clipboard?.writeText(summary).catch(() => {});
      notify('Pro Kundli summary copied to clipboard!');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4">
      <div className="w-full max-w-5xl max-h-[92vh] rounded-3xl glass-card border border-[#E5B23E]/35 flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-5 py-3.5 bg-[#090F1E] border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-[#F4C44E]" />
            <div>
              <h2 className="font-display text-base sm:text-lg font-bold text-[#F4C44E]">
                14-Tab Pro Kundli — {proKundliProfile.name}
              </h2>
              <div className="text-[11px] text-slate-400">
                {proKundliProfile.dob} • {proKundliProfile.tob} • {proKundliProfile.city} • Lahiri Ayanamsa
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setChartStyle((s) => (s === 'north' ? 'south' : 'north'))}
              className="px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 cursor-pointer"
            >
              Style: {chartStyle === 'north' ? 'North Indian' : 'South Indian'}
            </button>
            <button
              onClick={handleShareInChat}
              className="px-3 py-1.5 rounded-xl gold-gradient text-slate-950 font-bold text-xs flex items-center gap-1 cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" /> {activeSession ? 'Share in Chat' : 'Copy Summary'}
            </button>
            <button onClick={() => setProKundliProfile(null)} className="p-2 rounded-xl bg-slate-800 text-slate-300 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 14 Tabs Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto px-4 py-2.5 bg-[#080D1B] border-b border-slate-800">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition ${
                tab === t ? 'gold-gradient text-slate-950' : 'bg-slate-900 text-slate-300 border border-slate-800 hover:border-[#E5B23E]/40'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {tab === 'Basic' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                ['Ascendant (Lagna)', report.ascendant],
                ['Moon Sign (Rashi)', report.moonSign],
                ['Sun Sign', report.sunSign],
                ['Janam Nakshatra', report.nakshatra],
                ['Current Mahadasha', report.currentDasha],
                ['Mangal Dosha', report.mangalDosha],
                ['Shani Sade Sati', report.sadeSatiStatus],
                ['Ayanamsa', 'Lahiri Chitrapaksha (23° 51\')'],
              ].map(([k, v]) => (
                <div key={k} className="p-3.5 rounded-2xl bg-[#090F1E] border border-slate-800">
                  <div className="text-[11px] uppercase tracking-wider text-slate-400">{k}</div>
                  <div className="text-sm font-bold text-[#F4C44E] mt-1">{v}</div>
                </div>
              ))}
            </div>
          )}

          {tab === 'Lagna' && (
            <div className="flex flex-col md:flex-row items-center justify-center gap-6">
              <KundliChartSvg housePlanets={report.housePlanets} ascendantSignNumber={report.ascendantSignNumber} styleType={chartStyle} title="Lagna Chart (D1)" />
              <div className="max-w-sm space-y-2 text-xs text-slate-300">
                <div className="font-bold text-[#F4C44E] text-sm">Lagna Highlights</div>
                <p>Rising sign is <strong>{report.ascendant}</strong> with Moon in <strong>{report.moonSign}</strong> ({report.nakshatra}).</p>
                <p>Active Dasha: <strong>{report.currentDasha}</strong>.</p>
              </div>
            </div>
          )}

          {tab === 'Navamsa' && (
            <div className="flex justify-center">
              <KundliChartSvg housePlanets={report.d9HousePlanets} ascendantSignNumber={((report.ascendantSignNumber + 4) % 12) + 1} styleType={chartStyle} title="Navamsa Chart (D9 — Marriage & Dharma)" />
            </div>
          )}

          {tab === 'Transit' && (
            <div className="flex justify-center">
              <KundliChartSvg housePlanets={report.transitHousePlanets} ascendantSignNumber={report.ascendantSignNumber} styleType={chartStyle} title="Current Planetary Gochar (Transit)" />
            </div>
          )}

          {tab === 'Dasha' && (
            <div className="space-y-2.5">
              {report.mahadashas.map((d) => (
                <div key={d.lord} className={`p-3.5 rounded-2xl border ${d.active ? 'bg-[#E5B23E]/15 border-[#E5B23E]/50' : 'bg-[#090F1E] border-slate-800'}`}>
                  <div className="flex items-center justify-between text-sm font-bold">
                    <span className={d.active ? 'text-[#F4C44E]' : 'text-white'}>{d.lord} Mahadasha {d.active ? '(ACTIVE)' : ''}</span>
                    <span className="text-xs text-slate-400">{d.startYear} – {d.endYear}</span>
                  </div>
                  <div className="text-xs text-slate-300 mt-1">Antardashas: {d.antardashas.join(' • ')}</div>
                </div>
              ))}
            </div>
          )}

          {tab === 'Shad Bala' && (
            <div className="space-y-2.5">
              {report.planets.map((p) => (
                <div key={p.planet} className="p-3 rounded-xl bg-[#090F1E] border border-slate-800 flex items-center gap-4">
                  <div className="w-24 text-xs font-bold text-white">{p.planet}</div>
                  <div className="flex-1 h-2.5 rounded-full bg-slate-800 overflow-hidden">
                    <div className="h-full gold-gradient" style={{ width: `${Math.min(100, Math.round((p.shadBala / 600) * 100))}%` }} />
                  </div>
                  <div className="w-20 text-right text-xs font-bold text-[#F4C44E]">{p.shadBala} Virupa</div>
                </div>
              ))}
            </div>
          )}

          {tab === 'Yogini Dasha' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {report.yoginiDashas.map((y) => (
                <div key={y.name} className={`p-3.5 rounded-2xl border ${y.active ? 'bg-[#E5B23E]/15 border-[#E5B23E]/50' : 'bg-[#090F1E] border-slate-800'}`}>
                  <div className="font-bold text-sm text-white">{y.name}</div>
                  <div className="text-xs text-slate-400 mt-0.5">Lord: {y.planet} • {y.period}</div>
                </div>
              ))}
            </div>
          )}

          {tab === 'Ashtakvarga' && (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-[#F4C44E]">
                    <th className="py-2 px-3">Sign</th>
                    <th className="py-2 px-3">Sarvashtakvarga (SAV)</th>
                    <th className="py-2 px-3">Sun</th>
                    <th className="py-2 px-3">Moon</th>
                    <th className="py-2 px-3">Jupiter</th>
                    <th className="py-2 px-3">Saturn</th>
                  </tr>
                </thead>
                <tbody>
                  {report.ashtakvarga.map((row) => (
                    <tr key={row.sign} className="border-b border-slate-800/60">
                      <td className="py-2 px-3 font-semibold text-white">{row.sign}</td>
                      <td className="py-2 px-3 font-bold text-emerald-400">{row.sav} Bindus</td>
                      <td className="py-2 px-3">{row.sun}</td>
                      <td className="py-2 px-3">{row.moon}</td>
                      <td className="py-2 px-3">{row.jupiter}</td>
                      <td className="py-2 px-3">{row.saturn}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'Planets' && (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-[#F4C44E]">
                    <th className="py-2 px-3">Planet</th>
                    <th className="py-2 px-3">Sign</th>
                    <th className="py-2 px-3">House</th>
                    <th className="py-2 px-3">Degree</th>
                    <th className="py-2 px-3">Nakshatra (Pada)</th>
                    <th className="py-2 px-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {report.planets.map((p) => (
                    <tr key={p.planet} className="border-b border-slate-800/60">
                      <td className="py-2 px-3 font-bold text-white">{p.planet}</td>
                      <td className="py-2 px-3">{p.sign}</td>
                      <td className="py-2 px-3">H{p.house}</td>
                      <td className="py-2 px-3 font-mono">{p.degree}</td>
                      <td className="py-2 px-3">{p.nakshatra} (P{p.pada})</td>
                      <td className="py-2 px-3">{p.retrograde ? <span className="text-amber-300 font-semibold">Retrograde (R)</span> : 'Direct'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'Divisional (17)' && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {DIVISIONAL_CHARTS.map((name, idx) => (
                  <button
                    key={name}
                    onClick={() => setDivIndex(idx)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                      divIndex === idx ? 'gold-gradient text-slate-950' : 'bg-slate-900 border border-slate-800 text-slate-300'
                    }`}
                  >
                    {name}
                  </button>
                ))}
              </div>
              <div className="flex justify-center">
                <KundliChartSvg
                  housePlanets={computeDivisionalHouseMap(report, divIndex)}
                  ascendantSignNumber={((report.ascendantSignNumber + divIndex) % 12) + 1}
                  styleType={chartStyle}
                  title={DIVISIONAL_CHARTS[divIndex]}
                />
              </div>
            </div>
          )}

          {tab === 'KP' && (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-[#F4C44E]">
                    <th className="py-2 px-3">Cusp</th>
                    <th className="py-2 px-3">Sign</th>
                    <th className="py-2 px-3">Degree</th>
                    <th className="py-2 px-3">Star Lord</th>
                    <th className="py-2 px-3">Sub Lord</th>
                  </tr>
                </thead>
                <tbody>
                  {report.kpCusps.map((c) => (
                    <tr key={c.cusp} className="border-b border-slate-800/60">
                      <td className="py-2 px-3 font-bold text-white">Cusp {c.cusp}</td>
                      <td className="py-2 px-3">{c.sign}</td>
                      <td className="py-2 px-3 font-mono">{c.degree}</td>
                      <td className="py-2 px-3 text-emerald-300">{c.starLord}</td>
                      <td className="py-2 px-3 text-[#F4C44E] font-bold">{c.subLord}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'Sade Sati' && (
            <div className="p-5 rounded-2xl bg-[#090F1E] border border-[#E5B23E]/30 space-y-3">
              <div className="text-sm font-bold text-[#F4C44E]">Shani Sade Sati Report — {report.moonSign}</div>
              <div className="text-lg font-bold text-white">{report.sadeSatiStatus}</div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Saturn rewards steady discipline, ethical service, and patience during transit over the 12th, 1st, and 2nd houses from Natal Moon. Light a sesame-oil diya on Saturday evenings for calm focus.
              </p>
            </div>
          )}

          {tab === 'Bhav Bala' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {report.bhavBala.map((b) => (
                <div key={b.house} className="p-3.5 rounded-2xl bg-[#090F1E] border border-slate-800">
                  <div className="text-xs text-slate-400">House {b.house}</div>
                  <div className="text-base font-bold text-[#F4C44E] mt-1">{b.strength} pts</div>
                  <div className="text-[11px] text-emerald-400">Strength Rank #{b.rank}</div>
                </div>
              ))}
            </div>
          )}

          {tab === 'Manglik' && (
            <div className={`p-5 rounded-2xl border space-y-2 ${report.isManglik ? 'bg-amber-500/10 border-amber-400/40' : 'bg-emerald-500/10 border-emerald-400/40'}`}>
              <div className="text-sm font-bold text-white">Manglik Dosha Analysis</div>
              <div className="text-lg font-bold text-[#F4C44E]">{report.mangalDosha}</div>
              <p className="text-xs text-slate-300">
                Always evaluate Mars dignity in both Lagna (D1) and Navamsa (D9) along with Jupiter's aspect before concluding marriage remedies.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
