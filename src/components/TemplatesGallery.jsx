import React from 'react';
import { ArrowLeft, Plus, Sparkles } from 'lucide-react';
import { HULL_TEMPLATES } from '../data/boatTemplates';

export default function TemplatesGallery({ onBack, onUseTemplate }) {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8 animate-fade-slide pb-24">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-teal-700 mb-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>กลับหน้าอู่ต่อเรือ</span>
          </button>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-teal-600" />
            คลังแบบเรือสำเร็จรูป (Hull Templates)
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            เลือกแม่แบบเรือที่เหมาะกับงบประมาณและระดับฝีมือ แล้วกดนำเข้าสู่อู่ของคุณได้ทันที
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {HULL_TEMPLATES.map((tpl) => (
          <div
            key={tpl.key}
            className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm hover:shadow-lg hover:border-teal-300 transition-all flex flex-col justify-between gap-5"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-teal-50 text-teal-800 border border-teal-200/70">
                  {tpl.hullLabel} • {tpl.lengthCm} ซม.
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
                  ระดับ: {tpl.difficulty}
                </span>
              </div>

              <div>
                <h3 className="text-lg font-bold text-slate-900">{tpl.name}</h3>
                <p className="text-sm text-slate-500 mt-1">{tpl.subtitle}</p>
                <p className="text-xs text-slate-400 mt-1.5">วัสดุหลัก: {tpl.material}</p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {tpl.highlights.map((h) => (
                  <span
                    key={h}
                    className="px-2.5 py-1 rounded-lg bg-[#f2f7f9] text-xs font-medium text-slate-700"
                  >
                    {h}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
              <div>
                <div className="text-[11px] text-slate-400">งบประมาณโดยประมาณ</div>
                <div className="text-lg font-bold text-teal-700">฿{tpl.budget.toLocaleString()}</div>
              </div>
              <button
                onClick={() => onUseTemplate(tpl)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0b2d3e] hover:bg-teal-600 text-teal-300 hover:text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>นำเข้าสู่อู่ของฉัน</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
