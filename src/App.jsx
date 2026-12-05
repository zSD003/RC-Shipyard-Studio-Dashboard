import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  Plus,
  CheckCircle2,
  Circle,
  Wrench,
  BookOpen,
  Ruler,
  Package,
  Trash2,
  Clock,
  Zap,
  ChevronRight,
  ChevronDown,
  X,
  Play,
  Pause,
  Check,
  ArrowLeft,
  Box,
  Layers,
  Cpu,
  Copy,
  Database,
  Cloud,
  CloudOff,
  RefreshCw,
  ExternalLink,
  Share2,
  Waves,
  Sparkles,
  Hammer,
} from 'lucide-react';
import {
  STORAGE_KEY,
  SUPABASE_CONFIG_KEY,
  DEFAULT_SUPABASE_URL,
  DEFAULT_SUPABASE_ANON_KEY,
  SUPABASE_SQL,
  sbFetchProjects,
  sbFetchProjectById,
  sbUpsertProject,
  sbDeleteProject,
} from './services/shipyardStorage';
import {
  createStarterProject,
  createIotBoatProject,
  buildNewProjectTemplate,
  getStats,
} from './data/boatTemplates';
import Boat3DViewer from './components/Boat3DViewer';
import ProjectCard from './components/ProjectCard';
import BlueprintPanel from './components/BlueprintPanel';
import TemplatesGallery from './components/TemplatesGallery';
import SeaTrialPanel from './components/SeaTrialPanel';

export default function App() {
  const [projects, setProjects] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (err) {
      console.error('LocalStorage load error:', err);
    }
    return [createIotBoatProject(), createStarterProject()];
  });

  const [view, setView] = useState('landing'); // 'landing' | 'workspace' | 'templates'
  const [activeProjectId, setActiveProjectId] = useState(null);
  const [activeTab, setActiveTab] = useState('plan'); // 'plan' | 'bom' | 'blueprint' | 'trials' | 'skills'
  const [fleetFilter, setFleetFilter] = useState('all');
  const [workshopMode, setWorkshopMode] = useState(false);

  // Share Link (Read-only) state
  const [sharedProject, setSharedProject] = useState(null);
  const [shareLoading, setShareLoading] = useState(false);

  const [heroHull, setHeroHull] = useState('flat-bottom');
  const [heroMode, setHeroMode] = useState('solid');
  const [heroRotate, setHeroRotate] = useState(true);
  const dockyardRef = useRef(null);

  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState(null);
  const [toast, setToast] = useState(null);

  const [sbConfig, setSbConfig] = useState(() => {
    try {
      const saved = localStorage.getItem(SUPABASE_CONFIG_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.url && parsed.anonKey) return parsed;
      }
    } catch (err) {
      console.error('Supabase config load error:', err);
    }
    return { url: DEFAULT_SUPABASE_URL, anonKey: DEFAULT_SUPABASE_ANON_KEY };
  });
  const [isDbModalOpen, setIsDbModalOpen] = useState(false);
  const [dbForm, setDbForm] = useState(sbConfig);
  const [syncStatus, setSyncStatus] = useState(() =>
    sbConfig.url && sbConfig.anonKey ? 'syncing' : 'local'
  );

  const [newForm, setNewForm] = useState({ name: '', lengthCm: 50, budget: 1200, hullType: 'flat-bottom' });
  const [openPhases, setOpenPhases] = useState({ p1: true, p2: true });
  const [taskInputs, setTaskInputs] = useState({});
  const [bomFilter, setBomFilter] = useState('all');
  const [newBom, setNewBom] = useState({ name: '', category: 'โครงสร้าง', price: '', shopUrl: '' });
  const [newSkillTitle, setNewSkillTitle] = useState('');

  const showToast = useCallback((message) => {
    setToast({ id: Date.now(), message });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  // Handle ?share=<project_id>
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const shareId = params.get('share');
    if (!shareId) return;

    const localMatch = projects.find((p) => p.id === shareId);
    if (localMatch) {
      setSharedProject(localMatch);
      setView('workspace');
      return;
    }

    if (sbConfig.url && sbConfig.anonKey) {
      setShareLoading(true);
      sbFetchProjectById(sbConfig.url, sbConfig.anonKey, shareId)
        .then((proj) => {
          if (proj) {
            setSharedProject(proj);
            setView('workspace');
          } else {
            showToast('ไม่พบโปรเจกต์ที่แชร์นี้ในระบบ');
          }
        })
        .catch(() => showToast('ไม่สามารถโหลดโปรเจกต์ที่แชร์ได้'))
        .finally(() => setShareLoading(false));
    }
  }, [projects, sbConfig, showToast]);

  const activeProject = useMemo(
    () => sharedProject || projects.find((p) => p.id === activeProjectId) || null,
    [sharedProject, projects, activeProjectId]
  );
  const isReadOnly = Boolean(sharedProject);

  // Auto-save to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
    } catch (err) {
      console.error('LocalStorage save error:', err);
    }
  }, [projects]);

  const syncFromSupabase = useCallback(
    async (cfg, seedIfEmpty = true) => {
      if (!cfg?.url || !cfg?.anonKey) {
        setSyncStatus('local');
        return;
      }
      setSyncStatus('syncing');
      try {
        const remoteProjects = await sbFetchProjects(cfg.url, cfg.anonKey);
        if (remoteProjects.length > 0) {
          setProjects(remoteProjects);
        } else if (seedIfEmpty) {
          for (const proj of projects) {
            await sbUpsertProject(cfg.url, cfg.anonKey, proj);
          }
        }
        setSyncStatus('synced');
      } catch (err) {
        console.error('Supabase sync error:', err);
        setSyncStatus('error');
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useEffect(() => {
    if (sbConfig.url && sbConfig.anonKey) {
      syncFromSupabase(sbConfig, true);
    }
  }, [sbConfig, syncFromSupabase]);

  const saveProject = useCallback(
    (projectObj) => {
      setProjects((prev) => {
        const exists = prev.some((p) => p.id === projectObj.id);
        return exists
          ? prev.map((p) => (p.id === projectObj.id ? projectObj : p))
          : [projectObj, ...prev];
      });
      if (sbConfig.url && sbConfig.anonKey) {
        setSyncStatus('syncing');
        sbUpsertProject(sbConfig.url, sbConfig.anonKey, projectObj)
          .then(() => setSyncStatus('synced'))
          .catch((err) => {
            console.error('Supabase upsert error:', err);
            setSyncStatus('error');
          });
      }
    },
    [sbConfig]
  );

  const deleteProject = useCallback(
    (projId) => {
      setProjects((prev) => prev.filter((p) => p.id !== projId));
      if (activeProjectId === projId) {
        setView('landing');
        setActiveProjectId(null);
      }
      setProjectToDelete(null);
      showToast('ลบโปรเจกต์เรียบร้อยแล้ว');

      if (sbConfig.url && sbConfig.anonKey) {
        setSyncStatus('syncing');
        sbDeleteProject(sbConfig.url, sbConfig.anonKey, projId)
          .then(() => setSyncStatus('synced'))
          .catch((err) => {
            console.error('Supabase delete error:', err);
            setSyncStatus('error');
          });
      }
    },
    [activeProjectId, sbConfig, showToast]
  );

  const handleSaveSupabaseConfig = async (e) => {
    e.preventDefault();
    const clean = { url: dbForm.url.trim(), anonKey: dbForm.anonKey.trim() };
    if (!clean.url || !clean.anonKey) return;
    setSyncStatus('syncing');
    try {
      const remoteProjects = await sbFetchProjects(clean.url, clean.anonKey);
      if (remoteProjects.length > 0) {
        setProjects(remoteProjects);
      } else {
        for (const proj of projects) {
          await sbUpsertProject(clean.url, clean.anonKey, proj);
        }
      }
      localStorage.setItem(SUPABASE_CONFIG_KEY, JSON.stringify(clean));
      setSbConfig(clean);
      setSyncStatus('synced');
      setIsDbModalOpen(false);
      showToast('เชื่อมต่อ Supabase และซิงค์ข้อมูลสำเร็จ ✓');
    } catch (err) {
      console.error('Supabase test connection failed:', err);
      setSyncStatus('error');
      showToast('เชื่อมต่อไม่สำเร็จ กรุณาเช็ก URL / Key หรือรัน SQL สร้างตารางก่อน');
    }
  };

  const handleDisconnectSupabase = () => {
    const empty = { url: DEFAULT_SUPABASE_URL, anonKey: '' };
    localStorage.removeItem(SUPABASE_CONFIG_KEY);
    setSbConfig(empty);
    setDbForm(empty);
    setSyncStatus('local');
    setIsDbModalOpen(false);
    showToast('ตัดการเชื่อมต่อ Supabase แล้ว (กลับไปใช้ LocalStorage)');
  };

  const handleCopySql = () => {
    navigator.clipboard?.writeText(SUPABASE_SQL).catch(() => {});
    showToast('คัดลอกคำสั่ง SQL แล้ว นำไปวางใน Supabase SQL Editor ได้เลย ✓');
  };

  const updateActiveProject = (updater) => {
    if (!activeProject || isReadOnly) return;
    const updated = updater(activeProject);
    saveProject(updated);
  };

  const handleCreateProject = (e) => {
    e.preventDefault();
    if (!newForm.name.trim()) return;
    const created = buildNewProjectTemplate(newForm);
    saveProject(created);
    setIsNewModalOpen(false);
    setNewForm({ name: '', lengthCm: 50, budget: 1200, hullType: 'flat-bottom' });
    setSharedProject(null);
    setActiveProjectId(created.id);
    setView('workspace');
    setActiveTab('plan');
    showToast(`สร้างโปรเจกต์ "${created.name}" แล้ว`);
  };

  const handleUseTemplate = (tpl) => {
    const created = buildNewProjectTemplate({
      name: tpl.name,
      lengthCm: tpl.lengthCm,
      budget: tpl.budget,
      hullType: tpl.hullType,
      material: tpl.material,
      subtitle: tpl.subtitle,
    });
    saveProject(created);
    setSharedProject(null);
    setActiveProjectId(created.id);
    setView('workspace');
    setActiveTab('plan');
    showToast(`นำเข้าแม่แบบ "${tpl.name}" สู่อู่ของคุณแล้ว ✓`);
  };

  const handleCloneSharedProject = () => {
    if (!sharedProject) return;
    const cloned = {
      ...sharedProject,
      id: `proj-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      name: `${sharedProject.name} (สำเนา)`,
      createdAt: Date.now(),
    };
    saveProject(cloned);
    setSharedProject(null);
    window.history.replaceState({}, '', window.location.pathname);
    setActiveProjectId(cloned.id);
    setView('workspace');
    showToast('คัดลอกโปรเจกต์เข้าสู่อู่ของคุณแล้ว ✓');
  };

  const handleShareProject = () => {
    if (!activeProject) return;
    const shareUrl = `${window.location.origin}${window.location.pathname}?share=${encodeURIComponent(activeProject.id)}`;
    navigator.clipboard?.writeText(shareUrl).catch(() => {});
    showToast('คัดลอกลิงก์แชร์โปรเจกต์แล้ว ✓');
  };

  const toggleTask = (phaseId, taskId) => {
    updateActiveProject((proj) => ({
      ...proj,
      phases: proj.phases.map((ph) =>
        ph.id === phaseId
          ? {
              ...ph,
              tasks: ph.tasks.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t)),
            }
          : ph
      ),
    }));
  };

  const addTask = (phaseId) => {
    const text = (taskInputs[phaseId] || '').trim();
    if (!text) return;
    updateActiveProject((proj) => ({
      ...proj,
      phases: proj.phases.map((ph) =>
        ph.id === phaseId
          ? { ...ph, tasks: [...ph.tasks, { id: `t-${Date.now()}`, text, completed: false }] }
          : ph
      ),
    }));
    setTaskInputs((prev) => ({ ...prev, [phaseId]: '' }));
  };

  const deleteTask = (phaseId, taskId) => {
    updateActiveProject((proj) => ({
      ...proj,
      phases: proj.phases.map((ph) =>
        ph.id === phaseId ? { ...ph, tasks: ph.tasks.filter((t) => t.id !== taskId) } : ph
      ),
    }));
  };

  const toggleBom = (bomId) => {
    updateActiveProject((proj) => ({
      ...proj,
      bom: proj.bom.map((b) => (b.id === bomId ? { ...b, bought: !b.bought } : b)),
    }));
  };

  const addBom = (e) => {
    e.preventDefault();
    if (!newBom.name.trim()) return;
    updateActiveProject((proj) => ({
      ...proj,
      bom: [
        ...proj.bom,
        {
          id: `b-${Date.now()}`,
          name: newBom.name.trim(),
          category: newBom.category,
          price: Number(newBom.price) || 0,
          shopUrl: newBom.shopUrl.trim(),
          bought: false,
        },
      ],
    }));
    setNewBom({ name: '', category: newBom.category, price: '', shopUrl: '' });
  };

  const deleteBom = (bomId) => {
    updateActiveProject((proj) => ({
      ...proj,
      bom: proj.bom.filter((b) => b.id !== bomId),
    }));
  };

  const addTrial = (trialObj) => {
    updateActiveProject((proj) => ({
      ...proj,
      trials: [trialObj, ...(proj.trials || [])],
    }));
    showToast('บันทึกผลการทดสอบลงน้ำแล้ว ✓');
  };

  const deleteTrial = (trialId) => {
    updateActiveProject((proj) => ({
      ...proj,
      trials: (proj.trials || []).filter((tr) => tr.id !== trialId),
    }));
  };

  const toggleSkill = (skillId) => {
    updateActiveProject((proj) => ({
      ...proj,
      skills: proj.skills.map((s) => (s.id === skillId ? { ...s, learned: !s.learned } : s)),
    }));
  };

  const addSkill = (e) => {
    e.preventDefault();
    if (!newSkillTitle.trim()) return;
    updateActiveProject((proj) => ({
      ...proj,
      skills: [...proj.skills, { id: `s-${Date.now()}`, title: newSkillTitle.trim(), learned: false }],
    }));
    setNewSkillTitle('');
  };

  const deleteSkill = (skillId) => {
    updateActiveProject((proj) => ({
      ...proj,
      skills: proj.skills.filter((s) => s.id !== skillId),
    }));
  };

  const handleCopySyncSummary = () => {
    const summary = projects.map((p) => {
      const st = getStats(p);
      return {
        id: p.id,
        name: p.name,
        lengthCm: p.lengthCm,
        budget: p.budget,
        spentBudget: st.spentBudget,
        progress: `${st.progress}%`,
        missingParts: p.bom.filter((b) => !b.bought).map((b) => `${b.name} (${b.price}฿)`),
        remainingTasks: p.phases.flatMap((ph) => ph.tasks.filter((t) => !t.completed).map((t) => t.text)),
      };
    });
    const text = `ข้อมูลอู่ต่อเรือ RC Shipyard Studio:\n${JSON.stringify(summary, null, 2)}`;
    navigator.clipboard?.writeText(text).catch(() => {});
    showToast('คัดลอกข้อมูลโปรเจกต์ไปวางในแชทหลักแล้ว ✓');
  };

  return (
    <div
      className="min-h-screen bg-[#f2f7f9] text-slate-800 selection:bg-teal-200 selection:text-teal-900"
      style={{ fontFamily: "'Noto Sans Thai', 'Prompt', sans-serif" }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Thai:wght@300;400;500;600;700&family=Prompt:wght@500;600;700&display=swap');
        body { font-family: 'Noto Sans Thai', sans-serif; background-color: #f2f7f9; }
        h1, h2, h3, h4 { font-family: 'Prompt', 'Noto Sans Thai', sans-serif; }
        @keyframes waveSlow {
          0%, 100% { transform: translateX(0); }
          50% { transform: translateX(-2.5%); }
        }
        @keyframes waveReverse {
          0%, 100% { transform: translateX(-2%); }
          50% { transform: translateX(1.5%); }
        }
        @keyframes boatBob {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-4px) rotate(0.6deg); }
        }
        @keyframes wireFlow {
          to { stroke-dashoffset: -32; }
        }
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-wave { animation: waveSlow 12s ease-in-out infinite; }
        .animate-wave-reverse { animation: waveReverse 18s ease-in-out infinite; }
        .animate-boat-bob { animation: boatBob 4.5s ease-in-out infinite; }
        .animate-wire-flow { animation: wireFlow 1.2s linear infinite; }
        .animate-fade-slide { animation: fadeSlideIn 0.22s ease-out both; }
        @media (prefers-reduced-motion: reduce) {
          .animate-wave, .animate-wave-reverse, .animate-boat-bob, .animate-wire-flow, .animate-fade-slide, .animate-ping, .animate-pulse {
            animation: none !important;
          }
        }
      `}</style>

      {/* TOP NAVIGATION BAR */}
      <header className="sticky top-0 z-40 bg-[#061b26]/92 backdrop-blur-md border-b border-white/10 text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-[68px] flex items-center justify-between gap-3">
          <button
            onClick={() => {
              setSharedProject(null);
              if (window.location.search) window.history.replaceState({}, '', window.location.pathname);
              setView('landing');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-teal-600 flex items-center justify-center shadow-lg shadow-teal-500/20 group-hover:scale-105 transition-transform">
              <svg viewBox="0 0 40 40" className="w-8 h-8" fill="none">
                <path d="M8 24L14 14H28L33 24H8Z" fill="#061B26" stroke="#99F6E4" strokeWidth="1.8" strokeLinejoin="round" />
                <path d="M18 14V10H24L26 14" stroke="#99F6E4" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M6 28C10 26 14 30 20 28C26 26 30 30 34 28" stroke="#5EEAD4" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </div>
            <div className="text-left">
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm sm:text-base leading-tight">RC Shipyard Studio</span>
                <span className="px-1.5 py-0.5 rounded-md bg-teal-400/20 text-teal-300 text-[10px] font-bold">v2.0</span>
              </div>
              <div className="text-[11px] text-teal-300 flex items-center gap-1 mt-0.5">
                {syncStatus === 'synced' ? (
                  <>
                    <Cloud className="w-3 h-3 text-emerald-400" /> ซิงค์ Supabase แล้ว
                  </>
                ) : syncStatus === 'syncing' ? (
                  <>
                    <RefreshCw className="w-3 h-3 animate-spin text-amber-300" /> กำลังซิงค์...
                  </>
                ) : syncStatus === 'error' ? (
                  <>
                    <CloudOff className="w-3 h-3 text-rose-400" /> ซิงค์ขัดข้อง
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-3 h-3" /> บันทึกในเครื่อง (Local)
                  </>
                )}
              </div>
            </div>
          </button>

          <nav className="hidden lg:flex items-center gap-7 text-sm">
            <button
              onClick={() => {
                setSharedProject(null);
                setView('landing');
                setTimeout(() => dockyardRef.current?.scrollIntoView({ behavior: 'smooth' }), 60);
              }}
              className={`font-semibold transition-colors cursor-pointer ${
                view === 'landing' ? 'text-teal-300' : 'text-slate-300 hover:text-white'
              }`}
            >
              อู่ต่อเรือ
            </button>
            <button
              onClick={() => {
                setSharedProject(null);
                setView('templates');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                view === 'templates' ? 'text-teal-300 font-semibold' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>คลังแบบเรือ</span>
            </button>
            <button
              onClick={() => {
                const target = activeProject || projects[0];
                if (target) {
                  setActiveProjectId(target.id);
                  setActiveTab('blueprint');
                  setView('workspace');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }}
              className={`font-medium transition-colors cursor-pointer ${
                view === 'workspace' && activeTab === 'blueprint'
                  ? 'text-teal-300 font-semibold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              ผังโครงสร้าง &amp; สายไฟ
            </button>
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setDbForm(sbConfig);
                setIsDbModalOpen(true);
              }}
              title="ตั้งค่าฐานข้อมูล Supabase"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                syncStatus === 'synced'
                  ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/30 hover:bg-emerald-500/30'
                  : 'bg-white/10 hover:bg-white/15 text-teal-100'
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {syncStatus === 'synced' ? 'Supabase ✓' : 'เชื่อมต่อ Supabase'}
              </span>
            </button>

            <button
              onClick={handleCopySyncSummary}
              title="คัดลอกข้อมูลสรุปไปวางในแชทหลัก"
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-xs font-medium text-slate-200 transition-colors cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>คัดลอกข้อมูลสรุป</span>
            </button>

            <button
              onClick={() => setIsNewModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-teal-400 to-sky-400 hover:from-teal-300 hover:to-sky-300 text-[#061b26] font-bold text-xs sm:text-sm shadow-md shadow-teal-500/20 transition-all active:scale-95 cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>สร้างโปรเจกต์ใหม่</span>
            </button>
          </div>
        </div>
      </header>

      {shareLoading && (
        <div className="max-w-4xl mx-auto px-4 py-20 text-center text-slate-500">
          กำลังโหลดโปรเจกต์ที่แชร์...
        </div>
      )}

      {/* PAGE 1: LANDING */}
      {!shareLoading && view === 'landing' && (() => {
        const totalBudget = projects.reduce((sum, p) => sum + (Number(p.budget) || 0), 0);
        const avgProgress = projects.length
          ? Math.round(projects.reduce((sum, p) => sum + getStats(p).progress, 0) / projects.length)
          : 0;
        const filteredProjects = projects.filter((p) => {
          const prog = getStats(p).progress;
          if (fleetFilter === 'active') return prog < 100;
          if (fleetFilter === 'done') return prog === 100;
          return true;
        });

        return (
          <div className="animate-fade-slide">
            <section className="relative bg-gradient-to-b from-[#061b26] via-[#0b2d3e] to-[#134e5e] text-white overflow-hidden pt-10 pb-24 px-4 sm:px-6">
              <div className="absolute -top-24 left-1/4 w-96 h-96 bg-sky-400/10 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute top-12 right-1/6 w-[28rem] h-[28rem] bg-teal-400/10 rounded-full blur-3xl pointer-events-none" />

              <svg
                viewBox="0 0 1440 280"
                preserveAspectRatio="none"
                className="absolute bottom-0 left-[-3%] w-[106%] h-[200px] pointer-events-none opacity-50 animate-wave-reverse"
              >
                <path
                  d="M0,210 L180,105 L360,180 L590,75 L820,175 L1060,95 L1280,185 L1440,120 L1440,280 L0,280 Z"
                  fill="#0a3a47"
                />
                <path
                  d="M0,240 L240,150 L480,220 L740,130 L1020,215 L1290,145 L1440,195 L1440,280 L0,280 Z"
                  fill="#165e6b"
                />
              </svg>
              <svg
                viewBox="0 0 1440 120"
                preserveAspectRatio="none"
                className="absolute bottom-0 left-[-3%] w-[106%] h-[72px] pointer-events-none animate-wave"
              >
                <path
                  d="M0,50 C320,105 640,5 960,55 C1200,90 1350,35 1440,50 L1440,120 L0,120 Z"
                  fill="#f2f7f9"
                />
              </svg>

              <div className="relative z-10 max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                <div className="lg:col-span-6 space-y-6 text-left">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-400/15 border border-teal-400/30 text-teal-300 text-xs font-semibold">
                    <Zap className="w-3.5 h-3.5" />
                    <span>Marine RC Engineering &amp; Workshop</span>
                  </div>

                  <h1 className="text-4xl sm:text-5xl font-bold tracking-tight leading-[1.18]">
                    ความฝันของผมคือ <br />
                    <span className="text-teal-300">การต่อเรือ</span>
                  </h1>

                  <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
                    ออกแบบโครงสร้างเรือบังคับ 3D คำนวณจุดศูนย์ถ่วง (CG) วางแผนงบประมาณ BOM และเช็กผังต่อสายไฟแบบมืออาชีพในที่เดียว
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      onClick={() => setIsNewModalOpen(true)}
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-teal-400 hover:bg-teal-300 text-[#061b26] font-bold text-sm shadow-lg shadow-teal-500/20 transition-all active:scale-95 cursor-pointer"
                    >
                      <span>เริ่มต่อเรือลำใหม่</span>
                      <ChevronRight className="w-4 h-4 stroke-[2.5]" />
                    </button>
                    <button
                      onClick={() => setView('templates')}
                      className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold text-sm backdrop-blur-sm transition-all cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4 text-teal-300" />
                      <span>ดูคลังแบบเรือ</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-3 pt-2">
                    <div className="bg-white/10 backdrop-blur-md border border-teal-400/25 rounded-2xl px-3.5 py-2.5">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-teal-400" />
                        <span className="font-bold text-base text-white">{projects.length} โปรเจกต์</span>
                      </div>
                      <div className="text-[11px] text-slate-300 mt-0.5">กำลังประกอบในอู่</div>
                    </div>
                    <div className="bg-white/10 backdrop-blur-md border border-teal-400/25 rounded-2xl px-3.5 py-2.5">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-sky-400" />
                        <span className="font-bold text-base text-white">฿{totalBudget.toLocaleString()}</span>
                      </div>
                      <div className="text-[11px] text-slate-300 mt-0.5">งบประมาณรวม</div>
                    </div>
                    <div className="bg-white/10 backdrop-blur-md border border-teal-400/25 rounded-2xl px-3.5 py-2.5">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-400" />
                        <span className="font-bold text-base text-white">{avgProgress}%</span>
                      </div>
                      <div className="text-[11px] text-slate-300 mt-0.5">ความคืบหน้าเฉลี่ย</div>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-6">
                  <div className="bg-[#071d28]/90 backdrop-blur-md border border-teal-400/30 rounded-3xl p-4 sm:p-5 shadow-2xl shadow-black/40 space-y-3 animate-boat-bob">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold tracking-wider text-teal-300 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
                        3D HULL VIEWPORT — LIVE PREVIEW
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-white/10 text-[11px] font-semibold text-slate-200">
                        {heroHull === 'flat-bottom' ? 'ท้องแบน' : heroHull === 'v-hull' ? 'ตัว V' : 'คาตามารัน'}
                      </span>
                    </div>

                    <div className="w-full h-[270px] sm:h-[320px] rounded-2xl bg-[#05151e]/80 border border-white/5 overflow-hidden">
                      <Boat3DViewer hullModel={heroHull} viewMode={heroMode} autoRotate={heroRotate} />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <div className="flex items-center gap-1.5">
                        {[
                          { id: 'flat-bottom', label: 'ท้องแบน' },
                          { id: 'v-hull', label: 'ตัว V' },
                          { id: 'catamaran', label: 'คาตามารัน' },
                        ].map((h) => (
                          <button
                            key={h.id}
                            onClick={() => setHeroHull(h.id)}
                            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                              heroHull === h.id
                                ? 'bg-white text-[#061b26] shadow'
                                : 'bg-white/10 text-slate-300 hover:bg-white/20'
                            }`}
                          >
                            {h.label}
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-1 bg-white/5 border border-white/10 p-1 rounded-xl">
                        {[
                          { id: 'solid', label: 'ทึบ', icon: Box },
                          { id: 'wireframe', label: 'แปลน', icon: Layers },
                          { id: 'xray', label: 'CG', icon: Cpu },
                        ].map((m) => {
                          const Icon = m.icon;
                          return (
                            <button
                              key={m.id}
                              onClick={() => setHeroMode(m.id)}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1 transition-all cursor-pointer ${
                                heroMode === m.id ? 'bg-teal-400 text-[#061b26]' : 'text-slate-300 hover:bg-white/10'
                              }`}
                            >
                              <Icon className="w-3 h-3" />
                              {m.label}
                            </button>
                          );
                        })}
                        <button
                          onClick={() => setHeroRotate((v) => !v)}
                          title={heroRotate ? 'หยุดหมุน' : 'หมุนต่อ'}
                          className="p-1.5 rounded-lg text-slate-300 hover:bg-white/10 cursor-pointer"
                        >
                          {heroRotate ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section ref={dockyardRef} className="max-w-6xl mx-auto px-4 sm:px-6 py-14 space-y-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
                    Your Shipyard Fleet
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-0.5">
                    อู่ต่อเรือของคุณ (My Fleet)
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">
                    เลือกโปรเจกต์เพื่อจัดการแผนงาน รายการอะไหล่ และผังต่อสายไฟ
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {[
                    { id: 'all', label: `ทั้งหมด (${projects.length})` },
                    { id: 'active', label: 'กำลังประกอบ' },
                    { id: 'done', label: 'เสร็จสมบูรณ์' },
                  ].map((f) => (
                    <button
                      key={f.id}
                      onClick={() => setFleetFilter(f.id)}
                      className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                        fleetFilter === f.id
                          ? 'bg-[#0b2d3e] text-white shadow-sm'
                          : 'bg-white text-slate-600 border border-slate-200 hover:border-teal-400'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredProjects.map((proj) => (
                  <ProjectCard
                    key={proj.id}
                    proj={proj}
                    onOpen={() => {
                      setSharedProject(null);
                      setActiveProjectId(proj.id);
                      setActiveTab('plan');
                      setView('workspace');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    onDelete={(p) => setProjectToDelete(p)}
                  />
                ))}

                <button
                  onClick={() => setIsNewModalOpen(true)}
                  className="min-h-[240px] rounded-2xl border-2 border-dashed border-slate-300 hover:border-teal-500 bg-white/60 hover:bg-white p-6 flex flex-col items-center justify-center gap-3 text-slate-500 hover:text-teal-700 transition-all cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center">
                    <Plus className="w-6 h-6" />
                  </div>
                  <span className="font-bold text-sm">เพิ่มโปรเจกต์เรือลำใหม่</span>
                </button>
              </div>
            </section>
          </div>
        );
      })()}

      {/* PAGE 2: TEMPLATES GALLERY */}
      {!shareLoading && view === 'templates' && (
        <TemplatesGallery onBack={() => setView('landing')} onUseTemplate={handleUseTemplate} />
      )}

      {/* PAGE 3: PROJECT WORKSPACE */}
      {!shareLoading && view === 'workspace' && activeProject && (() => {
        const st = getStats(activeProject);
        const cgMin = (activeProject.lengthCm * 0.3).toFixed(1);
        const cgMax = (activeProject.lengthCm * 0.35).toFixed(1);

        return (
          <div className="pb-24 animate-fade-slide">
            {isReadOnly && (
              <div className="bg-amber-500 text-[#061b26] px-4 py-2.5 text-xs sm:text-sm font-bold flex flex-wrap items-center justify-center gap-3">
                <span>คุณกำลังดูโปรเจกต์ที่แชร์แบบอ่านอย่างเดียว (Read-only)</span>
                <button
                  onClick={handleCloneSharedProject}
                  className="px-3 py-1 rounded-lg bg-[#061b26] text-teal-300 hover:bg-slate-800 cursor-pointer"
                >
                  + คัดลอกโปรเจกต์นี้ไปอู่ของฉัน
                </button>
              </div>
            )}

            <section className="bg-[#061b26] text-white pt-6 px-4 sm:px-6 border-b border-white/10">
              <div className="max-w-6xl mx-auto space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    onClick={() => {
                      setSharedProject(null);
                      if (window.location.search) window.history.replaceState({}, '', window.location.pathname);
                      setView('landing');
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs sm:text-sm font-semibold text-teal-200 transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>กลับไปอู่ต่อเรือ</span>
                  </button>

                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      onClick={() => setWorkshopMode((v) => !v)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                        workshopMode
                          ? 'bg-teal-400 text-[#061b26]'
                          : 'bg-white/10 hover:bg-white/15 text-slate-200'
                      }`}
                    >
                      <Hammer className="w-3.5 h-3.5" />
                      <span>{workshopMode ? 'โหมดหน้างาน: เปิด' : 'โหมดหน้างาน'}</span>
                    </button>
                    <button
                      onClick={handleShareProject}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-sky-200 transition-colors cursor-pointer"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>แชร์</span>
                    </button>
                    {!isReadOnly && (
                      <button
                        onClick={() => setProjectToDelete(activeProject)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-300 bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/20 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">ลบโปรเจกต์</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <h2 className="text-2xl sm:text-3xl font-bold text-white">{activeProject.name}</h2>
                    <p className="text-sm text-slate-300 mt-1">
                      เรือ{activeProject.hullLabel || 'ท้องแบน'} ยาว {activeProject.lengthCm} ซม. • {activeProject.material} • จุด CG {cgMin}–{cgMax} ซม.
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5 flex-wrap">
                    <div className="px-4 py-2 rounded-xl bg-teal-400/15 border border-teal-400/30 text-teal-300 text-sm font-bold">
                      ความคืบหน้า {st.progress}%
                    </div>
                    <div className="px-3.5 py-2 rounded-xl bg-white/10 text-amber-300 text-xs font-semibold">
                      ขาด {st.missingCount} ชิ้น
                    </div>
                    <div className="px-3.5 py-2 rounded-xl bg-white/10 text-slate-200 text-xs font-semibold hidden sm:block">
                      จ่ายจริง ฿{st.spentBudget.toLocaleString()} / ฿{Number(activeProject.budget).toLocaleString()}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto pt-1">
                  {[
                    { id: 'plan', label: 'แผนงาน & Checklist', icon: Wrench },
                    { id: 'bom', label: 'รายการอะไหล่ (BOM)', icon: Package },
                    { id: 'blueprint', label: 'ผังโครงสร้าง & สายไฟ', icon: Ruler },
                    { id: 'trials', label: 'บันทึกทดสอบน้ำ', icon: Waves },
                    { id: 'skills', label: 'ทักษะการต่อเรือ', icon: BookOpen },
                  ].map((t) => {
                    const Icon = t.icon;
                    const active = activeTab === t.id;
                    return (
                      <button
                        key={t.id}
                        onClick={() => setActiveTab(t.id)}
                        className={`px-4 sm:px-5 py-3 rounded-t-xl text-xs sm:text-sm font-semibold flex items-center gap-2 whitespace-nowrap transition-all cursor-pointer ${
                          active
                            ? 'bg-[#f2f7f9] text-[#061b26] font-bold shadow-sm'
                            : 'text-slate-400 hover:text-white hover:bg-white/5'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{t.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 space-y-6">
              {activeTab === 'plan' && (
                <div className="space-y-3 animate-fade-slide">
                  {activeProject.phases.map((phase) => {
                    const doneCount = phase.tasks.filter((t) => t.completed).length;
                    const isOpen = openPhases[phase.id] !== false;
                    const allDone = phase.tasks.length > 0 && doneCount === phase.tasks.length;

                    return (
                      <div
                        key={phase.id}
                        className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden"
                      >
                        <button
                          onClick={() =>
                            setOpenPhases((prev) => ({ ...prev, [phase.id]: !isOpen }))
                          }
                          className="w-full px-5 py-4 flex items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-3 text-left">
                            <span
                              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                                allDone ? 'bg-emerald-500 text-white' : 'bg-teal-100 text-teal-800'
                              }`}
                            >
                              {allDone ? <Check className="w-4 h-4" /> : doneCount}
                            </span>
                            <div>
                              <div className="font-bold text-slate-900 text-sm sm:text-base">{phase.title}</div>
                              <div className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
                                <span className="inline-flex items-center gap-1">
                                  <Clock className="w-3 h-3" /> {phase.duration}
                                </span>
                                <span>•</span>
                                <span>เสร็จ {doneCount}/{phase.tasks.length}</span>
                              </div>
                            </div>
                          </div>
                          {isOpen ? (
                            <ChevronDown className="w-5 h-5 text-slate-400" />
                          ) : (
                            <ChevronRight className="w-5 h-5 text-slate-400" />
                          )}
                        </button>

                        {isOpen && (
                          <div className="px-5 pb-4 pt-1 border-t border-slate-100 space-y-2">
                            {phase.tasks.map((task) => (
                              <div
                                key={task.id}
                                className={`flex items-start justify-between gap-3 rounded-xl transition-colors ${
                                  workshopMode ? 'p-3.5 bg-slate-50/80' : 'p-2.5'
                                } ${task.completed ? 'bg-emerald-50/50' : 'hover:bg-slate-50'}`}
                              >
                                <button
                                  disabled={isReadOnly}
                                  onClick={() => toggleTask(phase.id, task.id)}
                                  className="flex items-start gap-3 text-left flex-1 cursor-pointer disabled:cursor-default"
                                >
                                  {task.completed ? (
                                    <CheckCircle2 className={`${workshopMode ? 'w-6 h-6' : 'w-5 h-5'} text-emerald-500 shrink-0 mt-0.5`} />
                                  ) : (
                                    <Circle className={`${workshopMode ? 'w-6 h-6' : 'w-5 h-5'} text-slate-300 shrink-0 mt-0.5`} />
                                  )}
                                  <span
                                    className={`${workshopMode ? 'text-base' : 'text-sm'} leading-relaxed ${
                                      task.completed ? 'line-through text-slate-400' : 'text-slate-700'
                                    }`}
                                  >
                                    {task.text}
                                  </span>
                                </button>
                                {!isReadOnly && (
                                  <button
                                    onClick={() => deleteTask(phase.id, task.id)}
                                    className="p-1 text-slate-300 hover:text-rose-500 cursor-pointer"
                                  >
                                    <X className="w-4 h-4" />
                                  </button>
                                )}
                              </div>
                            ))}

                            {!isReadOnly && (
                              <div className="flex gap-2 pt-2">
                                <input
                                  type="text"
                                  placeholder="เพิ่มขั้นตอนย่อยในเฟสนี้..."
                                  value={taskInputs[phase.id] || ''}
                                  onChange={(e) =>
                                    setTaskInputs((prev) => ({ ...prev, [phase.id]: e.target.value }))
                                  }
                                  onKeyDown={(e) => e.key === 'Enter' && addTask(phase.id)}
                                  className="flex-1 text-sm px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-teal-500"
                                />
                                <button
                                  onClick={() => addTask(phase.id)}
                                  className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold cursor-pointer"
                                >
                                  เพิ่ม
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {activeTab === 'bom' && (
                <div className="space-y-4 animate-fade-slide">
                  {/* Budget Summary Bar */}
                  <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-xs text-slate-500">สรุปงบประมาณที่ใช้จริงเทียบงบตั้งไว้</div>
                        <div className="text-xl font-bold text-slate-900 mt-0.5">
                          จ่ายแล้ว <span className="text-teal-700">฿{st.spentBudget.toLocaleString()}</span> / งบตั้งไว้ ฿{Number(activeProject.budget).toLocaleString()}
                        </div>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold ${
                          st.budgetPercent > 100
                            ? 'bg-rose-50 text-rose-700'
                            : st.budgetPercent >= 80
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        ใช้ไป {st.budgetPercent}% • ยังขาดอีก ฿{st.missingCost.toLocaleString()}
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          st.budgetPercent > 100
                            ? 'bg-rose-500'
                            : st.budgetPercent >= 80
                            ? 'bg-amber-500'
                            : 'bg-teal-500'
                        }`}
                        style={{ width: `${Math.min(100, st.budgetPercent)}%` }}
                      />
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex gap-1.5">
                        {[
                          { id: 'all', label: `ทั้งหมด (${activeProject.bom.length})` },
                          { id: 'missing', label: `ยังไม่มี (${st.missingCount})` },
                          { id: 'bought', label: `มีแล้ว (${activeProject.bom.length - st.missingCount})` },
                        ].map((f) => (
                          <button
                            key={f.id}
                            onClick={() => setBomFilter(f.id)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                              bomFilter === f.id ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {f.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="divide-y divide-slate-100">
                      {activeProject.bom
                        .filter((b) =>
                          bomFilter === 'missing' ? !b.bought : bomFilter === 'bought' ? b.bought : true
                        )
                        .map((item) => (
                          <div
                            key={item.id}
                            className={`${workshopMode ? 'py-4' : 'py-3'} flex items-center justify-between gap-3`}
                          >
                            <button
                              disabled={isReadOnly}
                              onClick={() => toggleBom(item.id)}
                              className="flex items-center gap-3 text-left flex-1 cursor-pointer disabled:cursor-default"
                            >
                              {item.bought ? (
                                <CheckCircle2 className={`${workshopMode ? 'w-6 h-6' : 'w-5 h-5'} text-emerald-500 shrink-0`} />
                              ) : (
                                <Circle className={`${workshopMode ? 'w-6 h-6' : 'w-5 h-5'} text-amber-400 shrink-0`} />
                              )}
                              <div>
                                <div
                                  className={`${workshopMode ? 'text-base' : 'text-sm'} font-medium ${
                                    item.bought ? 'line-through text-slate-400' : 'text-slate-800'
                                  }`}
                                >
                                  {item.name}
                                </div>
                                <div className="flex items-center gap-2 mt-0.5">
                                  <span className="text-[11px] text-slate-400">{item.category}</span>
                                  {item.shopUrl && (
                                    <a
                                      href={item.shopUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      onClick={(e) => e.stopPropagation()}
                                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-600 hover:underline"
                                    >
                                      <ExternalLink className="w-3 h-3" /> ลิงก์ร้านค้า
                                    </a>
                                  )}
                                </div>
                              </div>
                            </button>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-bold text-slate-700">{item.price} ฿</span>
                              {!isReadOnly && (
                                <button
                                  onClick={() => deleteBom(item.id)}
                                  className="p-1.5 text-slate-300 hover:text-rose-500 cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                    </div>

                    {!isReadOnly && (
                      <form onSubmit={addBom} className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-12 gap-2">
                        <input
                          type="text"
                          required
                          placeholder="ชื่ออะไหล่ / วัสดุ..."
                          value={newBom.name}
                          onChange={(e) => setNewBom({ ...newBom, name: e.target.value })}
                          className="sm:col-span-4 text-sm px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-teal-500"
                        />
                        <select
                          value={newBom.category}
                          onChange={(e) => setNewBom({ ...newBom, category: e.target.value })}
                          className="sm:col-span-2 text-sm px-3 py-2 rounded-xl bg-slate-50 border border-slate-200"
                        >
                          <option value="โครงสร้าง">โครงสร้าง</option>
                          <option value="ขับเคลื่อน">ขับเคลื่อน</option>
                          <option value="ระบบไฟ">ระบบไฟ</option>
                        </select>
                        <input
                          type="number"
                          placeholder="ราคา ฿"
                          value={newBom.price}
                          onChange={(e) => setNewBom({ ...newBom, price: e.target.value })}
                          className="sm:col-span-2 text-sm px-3 py-2 rounded-xl bg-slate-50 border border-slate-200"
                        />
                        <input
                          type="url"
                          placeholder="ลิงก์ร้านค้า (ถ้ามี)"
                          value={newBom.shopUrl}
                          onChange={(e) => setNewBom({ ...newBom, shopUrl: e.target.value })}
                          className="sm:col-span-3 text-sm px-3 py-2 rounded-xl bg-slate-50 border border-slate-200"
                        />
                        <button
                          type="submit"
                          className="sm:col-span-1 px-3 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-bold cursor-pointer"
                        >
                          เพิ่ม
                        </button>
                      </form>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'blueprint' && (
                <BlueprintPanel
                  activeProject={activeProject}
                  cgMin={cgMin}
                  cgMax={cgMax}
                  onNotify={showToast}
                />
              )}

              {activeTab === 'trials' && (
                <SeaTrialPanel
                  trials={activeProject.trials || []}
                  onAddTrial={addTrial}
                  onDeleteTrial={deleteTrial}
                  readOnly={isReadOnly}
                />
              )}

              {activeTab === 'skills' && (
                <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-3 animate-fade-slide">
                  {activeProject.skills.map((skill) => (
                    <div
                      key={skill.id}
                      className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50/70"
                    >
                      <button
                        disabled={isReadOnly}
                        onClick={() => toggleSkill(skill.id)}
                        className="flex items-center gap-3 text-left flex-1 cursor-pointer disabled:cursor-default"
                      >
                        {skill.learned ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                        ) : (
                          <Circle className="w-5 h-5 text-slate-300 shrink-0" />
                        )}
                        <span
                          className={`text-sm font-medium ${
                            skill.learned ? 'line-through text-slate-400' : 'text-slate-800'
                          }`}
                        >
                          {skill.title}
                        </span>
                      </button>
                      {!isReadOnly && (
                        <button
                          onClick={() => deleteSkill(skill.id)}
                          className="p-1 text-slate-300 hover:text-rose-500 cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}

                  {!isReadOnly && (
                    <form onSubmit={addSkill} className="flex gap-2 pt-2">
                      <input
                        type="text"
                        placeholder="เพิ่มทักษะที่อยากฝึก..."
                        value={newSkillTitle}
                        onChange={(e) => setNewSkillTitle(e.target.value)}
                        className="flex-1 text-sm px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-teal-500"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-bold cursor-pointer"
                      >
                        เพิ่ม
                      </button>
                    </form>
                  )}
                </div>
              )}
            </main>
          </div>
        );
      })()}

      {/* MODAL: CREATE NEW PROJECT */}
      {isNewModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-slide">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900">สร้างโปรเจกต์เรือใหม่</h3>
              <button onClick={() => setIsNewModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateProject} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">ชื่อโปรเจกต์เรือ *</label>
                <input
                  type="text"
                  required
                  placeholder="เช่น เรือสปีดโบ๊ท V2"
                  value={newForm.name}
                  onChange={(e) => setNewForm({ ...newForm, name: e.target.value })}
                  className="w-full text-sm px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-teal-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">ความยาว (ซม.)</label>
                  <input
                    type="number"
                    min="20"
                    max="200"
                    required
                    value={newForm.lengthCm}
                    onChange={(e) => setNewForm({ ...newForm, lengthCm: e.target.value })}
                    className="w-full text-sm px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">งบประมาณ (฿)</label>
                  <input
                    type="number"
                    min="100"
                    step="50"
                    required
                    value={newForm.budget}
                    onChange={(e) => setNewForm({ ...newForm, budget: e.target.value })}
                    className="w-full text-sm px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-teal-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">ทรงเรือ</label>
                <select
                  value={newForm.hullType}
                  onChange={(e) => setNewForm({ ...newForm, hullType: e.target.value })}
                  className="w-full text-sm px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200"
                >
                  <option value="flat-bottom">ท้องแบน (ต่อเร็ว เสถียร)</option>
                  <option value="v-hull">ตัว V (ตัดคลื่นดี)</option>
                  <option value="catamaran">คาตามารัน (ทุ่นคู่ บรรทุกเซนเซอร์)</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsNewModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-sm font-bold bg-teal-600 hover:bg-teal-700 text-white cursor-pointer"
                >
                  สร้างโปรเจกต์
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: DELETE CONFIRMATION */}
      {projectToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-slide">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl p-6 space-y-4 text-center">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-slate-900">ยืนยันการลบโปรเจกต์?</h3>
              <p className="text-sm text-slate-500 mt-1">
                คุณต้องการลบ <strong className="text-slate-800">“{projectToDelete.name}”</strong> ใช่หรือไม่?
              </p>
            </div>
            <div className="flex gap-2.5 pt-2">
              <button
                onClick={() => setProjectToDelete(null)}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                onClick={() => deleteProject(projectToDelete.id)}
                className="flex-1 py-2.5 rounded-xl text-sm font-bold bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
              >
                ลบถาวร
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: SUPABASE SETTINGS */}
      {isDbModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-slide">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
            <div className="px-6 py-4 bg-[#0b2938] text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Database className="w-5 h-5 text-emerald-400" />
                <div>
                  <h3 className="font-bold text-sm sm:text-base">เชื่อมต่อฐานข้อมูล Supabase</h3>
                  <p className="text-[11px] text-teal-200">ซิงค์โปรเจกต์เรือข้ามเครื่องอัตโนมัติ (ฟรี)</p>
                </div>
              </div>
              <button onClick={() => setIsDbModalOpen(false)} className="p-1 text-slate-300 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSupabaseConfig} className="p-6 space-y-4">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">1. สร้างตารางใน Supabase (SQL Editor)</span>
                  <button
                    type="button"
                    onClick={handleCopySql}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-[11px] font-bold cursor-pointer"
                  >
                    <Copy className="w-3 h-3" /> คัดลอก SQL
                  </button>
                </div>
                <pre className="text-[11px] bg-[#0b2938] text-teal-200 p-3 rounded-lg overflow-x-auto leading-relaxed">
                  {SUPABASE_SQL}
                </pre>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">2. Project URL (จาก Settings &gt; API)</label>
                  <input
                    type="url"
                    required
                    placeholder="https://qruhqomvvhsgifgdyyeh.supabase.co"
                    value={dbForm.url}
                    onChange={(e) => setDbForm({ ...dbForm, url: e.target.value })}
                    className="w-full text-sm px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">3. Project API Key (Publishable / anon key)</label>
                  <input
                    type="password"
                    required
                    placeholder="sb_publishable_... หรือ eyJhbGci..."
                    value={dbForm.anonKey}
                    onChange={(e) => setDbForm({ ...dbForm, anonKey: e.target.value })}
                    className="w-full text-sm px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-teal-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2">
                {sbConfig.anonKey ? (
                  <button
                    type="button"
                    onClick={handleDisconnectSupabase}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 cursor-pointer"
                  >
                    ตัดการเชื่อมต่อ
                  </button>
                ) : (
                  <div />
                )}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsDbModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                  >
                    ยกเลิก
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl text-sm font-bold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                  >
                    บันทึกและซิงค์
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TOAST */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#0b2938] text-white px-4 py-2.5 rounded-full shadow-xl text-xs sm:text-sm font-semibold flex items-center gap-2 animate-fade-slide">
          <CheckCircle2 className="w-4 h-4 text-teal-400" />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
