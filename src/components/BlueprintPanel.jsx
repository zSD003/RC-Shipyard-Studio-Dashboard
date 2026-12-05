import React, { useState } from 'react';
import { Calculator, Download, Play, Pause, Printer, Ruler, Zap } from 'lucide-react';
import { calculateRcPower } from '../data/boatTemplates';

export default function BlueprintPanel({ activeProject, cgMin, cgMax, onNotify }) {
  const [simulatePower, setSimulatePower] = useState(true);
  const [calcInput, setCalcInput] = useState({
    weightGrams: activeProject.lengthCm > 60 ? 1500 : 750,
    batteryCells: activeProject.lengthCm > 60 ? 3 : 2,
    batteryMah: 2200,
    avgAmps: activeProject.lengthCm > 60 ? 14 : 8,
  });

  const calcResult = calculateRcPower({
    lengthCm: activeProject.lengthCm,
    ...calcInput,
  });

  const handleDownloadSvg = () => {
    const len = activeProject.lengthCm || 50;
    const svgContent = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 380" width="800" height="380">
  <rect width="800" height="380" fill="#ffffff"/>
  <text x="40" y="32" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">
    RC Shipyard Blueprint: ${activeProject.name} (${len} x 15 cm, CG ${cgMin}-${cgMax} cm)
  </text>
  <polygon points="60,70 460,70 640,125 640,145 460,200 60,200" fill="none" stroke="#0f172a" stroke-width="2"/>
  <rect x="170" y="95" width="240" height="80" rx="6" fill="none" stroke="#0284c7" stroke-dasharray="6 4" stroke-width="1.5"/>
  <text x="290" y="140" font-family="sans-serif" font-size="12" text-anchor="middle" fill="#0284c7">Service Hatch 10 x 22 cm</text>
  <line x1="250" y1="55" x2="250" y2="215" stroke="#d97706" stroke-dasharray="5 3" stroke-width="2"/>
  <text x="250" y="232" font-family="sans-serif" font-size="12" text-anchor="middle" fill="#d97706">CG: ${cgMin}-${cgMax} cm from transom</text>
  <polygon points="60,260 620,270 640,320 60,320" fill="none" stroke="#0f172a" stroke-width="2"/>
  <line x1="290" y1="290" x2="105" y2="345" stroke="#d97706" stroke-width="3"/>
  <text x="210" y="362" font-family="sans-serif" font-size="12" fill="#0f172a">Shaft Angle 15 deg</text>
</svg>`;
    const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `blueprint-${activeProject.id}.svg`;
    a.click();
    URL.revokeObjectURL(url);
    if (onNotify) onNotify('ดาวน์โหลดแบบแปลน SVG แล้ว ✓');
  };

  const handlePrintBlueprint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 animate-fade-slide">
      {/* 1. TECHNICAL HULL BLUEPRINT */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <span className="font-bold text-slate-800 text-sm flex items-center gap-2">
            <Ruler className="w-4 h-4 text-teal-600" />
            ผังโครงสร้างเรือ (Technical Blueprint — Top &amp; Side Profile)
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadSvg}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-800 text-xs font-bold transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>ดาวน์โหลด SVG</span>
            </button>
            <button
              onClick={handlePrintBlueprint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>พิมพ์แบบแปลน</span>
            </button>
          </div>
        </div>
        <div className="p-5 bg-[#071e29] overflow-x-auto">
          <svg viewBox="0 0 780 320" className="w-full min-w-[600px] h-auto">
            <defs>
              <pattern id="bpGrid" width="32" height="32" patternUnits="userSpaceOnUse">
                <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#2dd4bf" strokeOpacity="0.08" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="780" height="320" fill="url(#bpGrid)" />
            <polygon
              points="60,40 410,40 580,90 580,106 410,156 60,156"
              fill="#0f3a47"
              stroke="#2dd4bf"
              strokeWidth="2.5"
            />
            <rect
              x="160"
              y="60"
              width="230"
              height="76"
              rx="8"
              fill="#071e29"
              stroke="#38bdf8"
              strokeDasharray="6 4"
            />
            <text x="275" y="103" fill="#bae6fd" fontSize="12" textAnchor="middle" fontWeight="600">
              ช่องเซอร์วิส 10 x 22 ซม.
            </text>
            <line x1="230" y1="24" x2="230" y2="174" stroke="#fbbf24" strokeWidth="2" strokeDasharray="5 4" />
            <circle cx="230" cy="98" r="10" fill="#fbbf24" fillOpacity="0.2" className="animate-ping" />
            <circle cx="230" cy="98" r="4.5" fill="#fbbf24" />
            <text x="230" y="188" fill="#fbbf24" fontSize="11" textAnchor="middle" fontWeight="700">
              จุด CG ({cgMin}–{cgMax} ซม.)
            </text>
            <text x="320" y="24" fill="#e2e8f0" fontSize="12" textAnchor="middle" fontWeight="600">
              พื้นเรือ {activeProject.lengthCm} x 15 ซม. (หัวเรียว 2 ซม.)
            </text>

            <polygon
              points="60,220 565,228 580,270 60,270"
              fill="#134e4a"
              stroke="#2dd4bf"
              strokeWidth="2.5"
            />
            <line x1="270" y1="245" x2="100" y2="290" stroke="#fbbf24" strokeWidth="3.5" strokeLinecap="round" />
            <text x="190" y="306" fill="#fbbf24" fontSize="11" fontWeight="700">
              ปลอกเพลาเอียง 15° (อัดจาระบีขาว)
            </text>
            <rect x="44" y="240" width="10" height="50" rx="3" fill="#10b981" />
            <text x="64" y="306" fill="#6ee7b7" fontSize="11" fontWeight="600">หางเสือ</text>
          </svg>
        </div>
      </div>

      {/* 2. ANIMATED WIRING SCHEMATIC */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <span className="font-bold text-slate-800 text-sm flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-500" /> ผังต่อสายไฟ (CH1 Servo / CH2 ESC)
          </span>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSimulatePower((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                simulatePower
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {simulatePower ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{simulatePower ? 'กำลังจำลองกระแสไฟ' : 'จำลองการจ่ายไฟ'}</span>
            </button>
            <span className="text-xs font-bold text-rose-600 hidden sm:inline">⚠ ระวังห้ามสลับขั้วแบต (+ / -)</span>
          </div>
        </div>
        <div className="p-5 bg-[#071e29] overflow-x-auto">
          <svg viewBox="0 0 780 220" className="w-full min-w-[600px] h-auto">
            <defs>
              <pattern id="wireGrid" width="32" height="32" patternUnits="userSpaceOnUse">
                <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#2dd4bf" strokeOpacity="0.06" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="780" height="220" fill="url(#wireGrid)" />
            <rect x="30" y="25" width="145" height="65" rx="12" fill="#0b2938" stroke="#f59e0b" strokeWidth="2" />
            <text x="102" y="54" fill="#fbbf24" fontSize="12" fontWeight="700" textAnchor="middle">แบต 7.4V 2S</text>
            <text x="102" y="73" fill="#fda4af" fontSize="10" textAnchor="middle">แดง(+) / ดำ(-)</text>

            <line
              x1="175" y1="57" x2="290" y2="57"
              stroke="#ef4444" strokeWidth="3.5"
              strokeDasharray={simulatePower ? '10 6' : undefined}
              className={simulatePower ? 'animate-wire-flow' : ''}
            />

            <rect x="290" y="25" width="170" height="65" rx="12" fill="#114b5f" stroke="#38bdf8" strokeWidth="2" />
            <text x="375" y="54" fill="#fff" fontSize="12" fontWeight="700" textAnchor="middle">ESC 20-30A</text>
            <text x="375" y="73" fill="#bae6fd" fontSize="10" textAnchor="middle">BEC 5V ในตัว</text>

            <line
              x1="460" y1="57" x2="575" y2="57"
              stroke="#38bdf8" strokeWidth="3.5"
              strokeDasharray={simulatePower ? '10 6' : undefined}
              className={simulatePower ? 'animate-wire-flow' : ''}
            />

            <rect x="575" y="25" width="155" height="65" rx="12" fill="#134e4a" stroke="#2dd4bf" strokeWidth="2" />
            <text x="652" y="62" fill="#fff" fontSize="12" fontWeight="700" textAnchor="middle">มอเตอร์ DC 380</text>

            <line
              x1="375" y1="90" x2="375" y2="140"
              stroke="#2dd4bf" strokeWidth="3" strokeDasharray="6 4"
              className={simulatePower ? 'animate-wire-flow' : ''}
            />
            <text x="385" y="120" fill="#5eead4" fontSize="10" fontWeight="700">CH2</text>

            <rect x="290" y="140" width="170" height="60" rx="12" fill="#0b2938" stroke="#10b981" strokeWidth="2" />
            <text x="375" y="174" fill="#34d399" fontSize="12" fontWeight="700" textAnchor="middle">Receiver 2.4GHz</text>

            <line
              x1="460" y1="170" x2="575" y2="170"
              stroke="#a78bfa" strokeWidth="3" strokeDasharray="6 4"
              className={simulatePower ? 'animate-wire-flow' : ''}
            />
            <text x="517" y="162" fill="#c4b5fd" fontSize="10" fontWeight="700" textAnchor="middle">CH1</text>

            <rect x="575" y="140" width="155" height="60" rx="12" fill="#1e1b4b" stroke="#a78bfa" strokeWidth="2" />
            <text x="652" y="174" fill="#fff" fontSize="12" fontWeight="700" textAnchor="middle">เซอร์โว SG90</text>
          </svg>
        </div>
      </div>

      {/* 3. RC POWER & RUNTIME CALCULATOR */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 sm:p-6 space-y-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Calculator className="w-5 h-5 text-teal-600" />
            <h3 className="font-bold text-slate-900 text-base">ตัวคำนวณสเปกไฟ &amp; เวลาวิ่ง (RC Power Calculator)</h3>
          </div>
          <span className="text-xs font-semibold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-full">
            เรือยาว {activeProject.lengthCm} ซม.
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-slate-500 mb-1">น้ำหนักรวม (กรัม)</label>
            <input
              type="number"
              min="200"
              max="5000"
              step="50"
              value={calcInput.weightGrams}
              onChange={(e) => setCalcInput({ ...calcInput, weightGrams: e.target.value })}
              className="w-full text-sm px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-teal-500"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-500 mb-1">แบตเตอรี่ (Cells)</label>
            <select
              value={calcInput.batteryCells}
              onChange={(e) => setCalcInput({ ...calcInput, batteryCells: Number(e.target.value) })}
              className="w-full text-sm px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-teal-500"
            >
              <option value={2}>2S (7.4V)</option>
              <option value={3}>3S (11.1V)</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-500 mb-1">ความจุแบต (mAh)</label>
            <input
              type="number"
              min="500"
              max="10000"
              step="100"
              value={calcInput.batteryMah}
              onChange={(e) => setCalcInput({ ...calcInput, batteryMah: e.target.value })}
              className="w-full text-sm px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-teal-500"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-500 mb-1">กระแสเฉลี่ย (A)</label>
            <input
              type="number"
              min="1"
              max="60"
              value={calcInput.avgAmps}
              onChange={(e) => setCalcInput({ ...calcInput, avgAmps: e.target.value })}
              className="w-full text-sm px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-teal-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
          <div className="p-3.5 rounded-xl bg-[#f2f7f9] border border-slate-200/70">
            <div className="text-[11px] text-slate-500">ESC ขั้นต่ำแนะนำ</div>
            <div className="text-lg font-bold text-slate-900 mt-0.5">{calcResult.recommendedEsc}A+</div>
          </div>
          <div className="p-3.5 rounded-xl bg-[#f2f7f9] border border-slate-200/70">
            <div className="text-[11px] text-slate-500">เวลาวิ่งโดยประมาณ</div>
            <div className="text-lg font-bold text-teal-700 mt-0.5">~{calcResult.runtimeMin} นาที</div>
          </div>
          <div className="p-3.5 rounded-xl bg-[#f2f7f9] border border-slate-200/70">
            <div className="text-[11px] text-slate-500">จุด CG จากท้ายเรือ</div>
            <div className="text-lg font-bold text-amber-600 mt-0.5">{calcResult.cgMin}–{calcResult.cgMax} ซม.</div>
          </div>
          <div className="p-3.5 rounded-xl bg-[#f2f7f9] border border-slate-200/70">
            <div className="text-[11px] text-slate-500">มอเตอร์ที่เหมาะสม</div>
            <div className="text-xs font-bold text-slate-800 mt-1 leading-snug">{calcResult.suggestedMotor}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
