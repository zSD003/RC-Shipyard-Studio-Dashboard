import React from 'react';
import { AlertCircle, CheckCircle2, ChevronRight, Trash2, Trophy } from 'lucide-react';
import { getStats } from '../data/boatTemplates';

export default function ProjectCard({ proj, onOpen, onDelete }) {
  const st = getStats(proj);
  const budgetColor =
    st.budgetPercent > 100
      ? 'text-rose-600'
      : st.budgetPercent >= 80
      ? 'text-amber-600'
      : 'text-teal-700';

  return (
    <div
      onClick={onOpen}
      className="group bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm hover:shadow-xl hover:border-teal-300 hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col justify-between gap-5"
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-teal-50 text-teal-800 border border-teal-200/70">
              {proj.hullLabel || 'ท้องแบน'} • {proj.lengthCm} ซม.
            </span>
            {st.progress === 100 ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 animate-pulse">
                <Trophy className="w-3.5 h-3.5" />
                พร้อมลงน้ำ 100%
              </span>
            ) : st.missingCount > 0 ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200/70">
                <AlertCircle className="w-3.5 h-3.5" />
                ขาดอะไหล่ {st.missingCount}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                <CheckCircle2 className="w-3.5 h-3.5" />
                ของครบพร้อมประกอบ
              </span>
            )}
          </div>
          {onDelete && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(proj);
              }}
              title="ลบโปรเจกต์"
              className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>

        <div>
          <h3 className="text-lg sm:text-xl font-bold text-slate-900 group-hover:text-teal-700 transition-colors">
            {proj.name}
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {proj.subtitle || proj.material}
          </p>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-xs font-semibold">
            <span className="text-slate-500">ความคืบหน้าโดยรวม</span>
            <span className="text-teal-700 font-bold">{st.progress}%</span>
          </div>
          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-teal-600 to-teal-400 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${st.progress}%` }}
            />
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
        <div>
          <div className="text-[11px] text-slate-400">จ่ายจริง / งบตั้งไว้</div>
          <div className={`text-sm sm:text-base font-bold ${budgetColor}`}>
            ฿{st.spentBudget.toLocaleString()}{' '}
            <span className="text-xs font-medium text-slate-400">
              / ฿{Number(proj.budget).toLocaleString()}
            </span>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0b2d3e] group-hover:bg-teal-600 text-teal-300 group-hover:text-white text-xs font-bold transition-colors">
          <span>เปิดอู่ต่อเรือ</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </span>
      </div>
    </div>
  );
}
