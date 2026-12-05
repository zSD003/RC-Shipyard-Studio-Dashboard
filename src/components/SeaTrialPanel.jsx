import React, { useState } from 'react';
import { Calendar, Droplets, Plus, Trash2, Waves } from 'lucide-react';

export default function SeaTrialPanel({ trials = [], onAddTrial, onDeleteTrial, readOnly = false }) {
  const [form, setForm] = useState({
    waterCondition: 'น้ำนิ่ง (สระ/บ่อ)',
    cgCm: '',
    leakCheck: 'แห้งสนิท 100%',
    notes: '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.notes.trim()) return;
    onAddTrial({
      id: `trial-${Date.now()}`,
      date: new Date().toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' }),
      ...form,
    });
    setForm({ ...form, cgCm: '', notes: '' });
  };

  return (
    <div className="space-y-6 animate-fade-slide">
      {!readOnly && (
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <Waves className="w-5 h-5 text-teal-600" />
            <h3 className="font-bold text-slate-900">เพิ่มบันทึกการทดสอบลงน้ำ (Sea Trial Log)</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">สภาพผิวน้ำ</label>
              <select
                value={form.waterCondition}
                onChange={(e) => setForm({ ...form, waterCondition: e.target.value })}
                className="w-full text-sm px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-teal-500"
              >
                <option value="น้ำนิ่ง (สระ/บ่อ)">น้ำนิ่ง (สระ/บ่อ)</option>
                <option value="คลื่นเบา / ลมปานกลาง">คลื่นเบา / ลมปานกลาง</option>
                <option value="น้ำไหล / คลอง">น้ำไหล / คลอง</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">ตำแหน่ง CG ที่วางแบต (ซม.)</label>
              <input
                type="text"
                placeholder="เช่น 14.5 ซม."
                value={form.cgCm}
                onChange={(e) => setForm({ ...form, cgCm: e.target.value })}
                className="w-full text-sm px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-teal-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">เช็กน้ำรั่วซึม</label>
              <select
                value={form.leakCheck}
                onChange={(e) => setForm({ ...form, leakCheck: e.target.value })}
                className="w-full text-sm px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-teal-500"
              >
                <option value="แห้งสนิท 100%">แห้งสนิท 100%</option>
                <option value="ซึมเล็กน้อย (ต้องซีลเพิ่ม)">ซึมเล็กน้อย (ต้องซีลเพิ่ม)</option>
                <option value="น้ำเข้ามาก (ห้ามลงซ้ำ)">น้ำเข้ามาก (ห้ามลงซ้ำ)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">อาการเรือ &amp; สิ่งที่ต้องจูนเพิ่ม *</label>
            <textarea
              rows="2"
              required
              placeholder="เช่น วิ่งตรงดี แต่ตอนออกตัวหัวเรือเชิดนิดหน่อย ควรขยับแบตไปด้านหน้าอีก 1 ซม."
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full text-sm px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-teal-500"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0b2d3e] hover:bg-teal-600 text-teal-300 hover:text-white text-sm font-bold transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>บันทึกผลลงน้ำ</span>
            </button>
          </div>
        </form>
      )}

      {trials.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 border border-dashed border-slate-300 text-center text-slate-500 text-sm">
          ยังไม่มีบันทึกการทดสอบน้ำ — เมื่อเอาเรือลงน้ำครั้งแรก ลองจดอาการและการจูน CG เก็บไว้ที่นี่ได้เลยครับ
        </div>
      ) : (
        <div className="space-y-3">
          {trials.map((tr) => (
            <div
              key={tr.id}
              className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex items-start justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-full">
                    <Calendar className="w-3.5 h-3.5" />
                    {tr.date}
                  </span>
                  <span className="px-2.5 py-1 rounded-full font-semibold bg-sky-50 text-sky-700">
                    {tr.waterCondition}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-semibold bg-emerald-50 text-emerald-700">
                    <Droplets className="w-3.5 h-3.5" />
                    {tr.leakCheck}
                  </span>
                  {tr.cgCm && (
                    <span className="px-2.5 py-1 rounded-full font-semibold bg-amber-50 text-amber-700">
                      CG: {tr.cgCm}
                    </span>
                  )}
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">{tr.notes}</p>
              </div>
              {!readOnly && onDeleteTrial && (
                <button
                  onClick={() => onDeleteTrial(tr.id)}
                  className="p-2 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
