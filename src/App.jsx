import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  Anchor,
  Ship,
  Plus,
  CheckCircle2,
  Circle,
  AlertCircle,
  Wrench,
  BookOpen,
  Ruler,
  Package,
  Trash2,
  Clock,
  Compass,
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
  ChevronDownCircle,
  Copy,
  Database,
  Cloud,
  CloudOff,
  RefreshCw
} from 'lucide-react';

// ============================================================================
// 1. SUPABASE & LOCAL STORAGE CONFIG
// ============================================================================
const STORAGE_KEY = 'rc_shipyard_studio_projects_v2';
const SUPABASE_CONFIG_KEY = 'rc_shipyard_supabase_config_v1';

// อ่านค่า Environment Variables ของ Vite/Vercel อย่างปลอดภัย
const getViteEnv = (key) => {
  try {
    return (import.meta && import.meta.env && import.meta.env[key]) || '';
  } catch {
    return '';
  }
};

// ค่าเริ่มต้น (รองรับทั้ง Vercel Env Vars และค่าตั้งต้นของโปรเจกต์คุณ)
const DEFAULT_SUPABASE_URL =
  getViteEnv('VITE_SUPABASE_URL') || 'https://qruhqomvvhsgifgdyyeh.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY = getViteEnv('VITE_SUPABASE_ANON_KEY') || '';

const SUPABASE_SQL = `create table if not exists boat_projects (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz default now()
);

alter table boat_projects enable row level security;

create policy "Allow public access for personal shipyard"
on boat_projects for all
using (true)
with check (true);`;

const getSupabaseHeaders = (anonKey, extra = {}) => ({
  apikey: anonKey,
  Authorization: `Bearer ${anonKey}`,
  ...extra
});

const sbFetchProjects = async (url, anonKey) => {
  const cleanUrl = url.replace(/\/+$/, '');
  const res = await fetch(
    `${cleanUrl}/rest/v1/boat_projects?select=id,data,updated_at&order=updated_at.desc`,
    { headers: getSupabaseHeaders(anonKey) }
  );
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const rows = await res.json();
  return rows.map((r) => r.data).filter(Boolean);
};

const sbUpsertProject = async (url, anonKey, projectObj) => {
  const cleanUrl = url.replace(/\/+$/, '');
  const res = await fetch(`${cleanUrl}/rest/v1/boat_projects`, {
    method: 'POST',
    headers: getSupabaseHeaders(anonKey, {
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates'
    }),
    body: JSON.stringify({
      id: projectObj.id,
      data: projectObj,
      updated_at: new Date().toISOString()
    })
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
};

const sbDeleteProject = async (url, anonKey, projId) => {
  const cleanUrl = url.replace(/\/+$/, '');
  const res = await fetch(
    `${cleanUrl}/rest/v1/boat_projects?id=eq.${encodeURIComponent(projId)}`,
    {
      method: 'DELETE',
      headers: getSupabaseHeaders(anonKey)
    }
  );
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
};

// ============================================================================
// 2. PROJECT TEMPLATES & HELPERS
// ============================================================================
const createStarterProject = () => ({
  id: 'proj-rc-speedboat-45',
  name: 'ความฝันของผมคือการต่อเรือ (RC Speedboat 45 ซม.)',
  subtitle: 'เรือสปีดโบ๊ทท้องแบน ฟิวเจอร์บอร์ด 5 มม.',
  hullType: 'flat-bottom',
  hullLabel: 'ท้องแบน',
  lengthCm: 45,
  material: 'ฟิวเจอร์บอร์ด 5 มม.',
  budget: 1000,
  createdAt: Date.now() - 1000,
  phases: [
    {
      id: 'p1',
      title: 'รอบที่ 1: เตรียมของ',
      duration: '~1–2 ชม.',
      tasks: [
        { id: 't1', text: 'สั่งซื้อชุดอิเล็กทรอนิกส์ RC (รีโมท 2.4GHz, ESC 20-30A, มอเตอร์ 380, เซอร์โว SG90, แบต 2S)', completed: false },
        { id: 't2', text: 'ซื้อฟิวเจอร์บอร์ด 5 มม. (A2), กาวร้อน, ซิลิโคนใสกันน้ำ และจาระบีขาว', completed: false }
      ]
    },
    {
      id: 'p2',
      title: 'รอบที่ 2: ขึ้นรูปตัวเรือ',
      duration: '~2–3 ชม. + พักแห้ง 4–6 ชม.',
      tasks: [
        { id: 't3', text: 'ร่างแบบและตัดชิ้นส่วน พื้นเรือ 45x15 ซม., กราบซ้าย-ขวา 46x6 ซม., แผ่นท้าย 15x6 ซม.', completed: false },
        { id: 't4', text: 'ยึดโครงสร้างด้วยกาวร้อนและยาแนวซิลิโคนใสกันน้ำด้านในทั้งหมด พักแห้ง 4–6 ชม.', completed: false }
      ]
    },
    {
      id: 'p3',
      title: 'รอบที่ 3: ลอยน้ำ & ติดตั้งกลไก',
      duration: '~2 ชม.',
      tasks: [
        { id: 't5', text: 'Float Test ลอยในกะละมังถ่วงน้ำหนัก 300 กรัม นาน 15 นาที เช็กรอยรั่ว', completed: false },
        { id: 't6', text: 'เจาะท้องเรือมุม 15° ยัดปลอกเพลา ยาซิลิโคนใน-นอก และอัดจาระบีขาวเต็มปลอก', completed: false },
        { id: 't7', text: 'ติดตั้งหางเสือ เซอร์โว SG90 และดัดลวดคันชักให้ขยับอิสระ', completed: false }
      ]
    },
    {
      id: 'p4',
      title: 'รอบที่ 4: เดินระบบไฟ & เทสต์บนบก',
      duration: '~1 ชม.',
      tasks: [
        { id: 't8', text: 'ยึดมอเตอร์ 380 ต่อข้อต่ออ่อนให้ได้แนวตรงกับเพลา', completed: false },
        { id: 't9', text: 'ต่อสายไฟ แบต -> ESC (ระวังสลับขั้ว) -> มอเตอร์ / เสียบ Servo CH1, ESC CH2', completed: false },
        { id: 't10', text: 'วางแบตหาจุด CG ห่างจากท้ายเรือ 13.5–15.5 ซม. และทำ Dry Run บนบก', completed: false }
      ]
    },
    {
      id: 'p5',
      title: 'รอบที่ 5: ปิดฝา & ลงน้ำจริง',
      duration: '~1 ชม.',
      tasks: [
        { id: 't11', text: 'ตัดดาดฟ้า เจาะช่องเซอร์วิส 10x22 ซม. และซีลขอบฝาด้วยโฟมยาง/เทปใส', completed: false },
        { id: 't12', text: 'ลงสระน้ำนิ่ง วิ่งความเร็วต่ำ 2 นาที ยกเช็กน้ำเข้า และจูนจุด CG', completed: false }
      ]
    }
  ],
  bom: [
    { id: 'b1', name: 'ฟิวเจอร์บอร์ด 5 มม. (A2) + กาวร้อน + ซิลิโคนใส + จาระบีขาว', category: 'โครงสร้าง', price: 110, bought: false },
    { id: 'b2', name: 'มอเตอร์ DC 380 + เพลา 15 ซม. + ข้อต่ออ่อน + ใบจักร 3 แฉก', category: 'ขับเคลื่อน', price: 180, bought: false },
    { id: 'b3', name: 'เซอร์โว SG90 + ชุดหางเสือพลาสติกและลวดคันชัก', category: 'ขับเคลื่อน', price: 90, bought: false },
    { id: 'b4', name: 'Brushed ESC 20–30A (มี BEC 5V)', category: 'ระบบไฟ', price: 140, bought: false },
    { id: 'b5', name: 'รีโมท 2.4GHz + Receiver (เช่น Dumborc X4)', category: 'ระบบไฟ', price: 280, bought: false },
    { id: 'b6', name: 'แบต Li-ion 7.4V 2S + เครื่องชาร์จ', category: 'ระบบไฟ', price: 160, bought: false }
  ],
  skills: [
    { id: 's1', title: 'การตัด-ดัดฟิวเจอร์บอร์ดและยาแนวซิลิโคนกันน้ำ 100%', learned: false },
    { id: 's2', title: 'การเจาะท้องเรือวางมุมปลอกเพลา 15 องศา และอัดจาระบีขาว', learned: false },
    { id: 's3', title: 'การต่อสายไฟ RC (CH1 Servo / CH2 ESC) และเช็กขั้วแบต', learned: false },
    { id: 's4', title: 'การหาและจูนจุดศูนย์ถ่วง (CG 30–35% = 13.5–15.5 ซม.)', learned: false }
  ]
});

const createIotBoatProject = () => ({
  id: 'proj-iot-usv-80',
  name: 'เรือสำรวจ IoT ขนาดกลาง (Smart USV 80 ซม.)',
  subtitle: 'เรือคาตามารันทุ่นคู่ ESP32 + GPS + เซนเซอร์',
  hullType: 'catamaran',
  hullLabel: 'คาตามารัน',
  lengthCm: 80,
  material: 'ท่อ PVC 3 นิ้ว + กล่องกันน้ำ IP65',
  budget: 2800,
  isIoT: true,
  createdAt: Date.now(),
  phases: [
    {
      id: 'iot-p1',
      title: 'รอบที่ 1: จัดซื้อโครงสร้างและชุด IoT',
      duration: '~2 ชม.',
      tasks: [
        { id: 'iot-t1', text: 'เตรียมท่อ PVC 3 นิ้ว ยาว 80 ซม. (2 ท่อน), ฝาปิดหัว-ท้าย และแผ่นดาดฟ้า', completed: false },
        { id: 'iot-t2', text: 'สั่งซื้อ ESP32, กล่องกันน้ำ IP65, Dual ESC 30A, มอเตอร์คู่, Buck 5V 3A', completed: false },
        { id: 'iot-t3', text: 'สั่งซื้อเซนเซอร์ GPS NEO-6M, DS18B20 (วัดอุณหภูมิน้ำ), JSN-SR04T (กันชน)', completed: false }
      ]
    },
    {
      id: 'iot-p2',
      title: 'รอบที่ 2: ประกอบทุ่นคาตามารัน & ซีลกันน้ำ',
      duration: '~3 ชม.',
      tasks: [
        { id: 'iot-t4', text: 'อุดหัว-ท้ายทุ่น PVC ทากาวท่อประปา และยึดโครงดาดฟ้ากว้าง 35 ซม.', completed: false },
        { id: 'iot-t5', text: 'เจาะรูร้อยสายผ่าน Cable Gland กันน้ำบนกล่อง IP65 และทดสอบลอยน้ำรับน้ำหนัก 2 กก.', completed: false }
      ]
    },
    {
      id: 'iot-p3',
      title: 'รอบที่ 3: ติดตั้งมอเตอร์คู่ (Differential Thrust)',
      duration: '~2 ชม.',
      tasks: [
        { id: 'iot-t6', text: 'ยึดมอเตอร์ซ้าย-ขวาที่ท้ายทุ่นทั้งสองข้าง (เลี้ยวด้วยการเร่ง-เบาแต่ละข้าง)', completed: false }
      ]
    },
    {
      id: 'iot-p4',
      title: 'รอบที่ 4: เดินวงจร ESP32 & เขียนโค้ดควบคุม',
      duration: '~3 ชม.',
      tasks: [
        { id: 'iot-t7', text: 'ต่อแบต 3S ผ่าน Buck 5V เลี้ยง ESP32 และเชื่อม GND ร่วมกับ Dual ESC', completed: false },
        { id: 'iot-t8', text: 'เขียนโค้ดคุม PWM ซ้าย/ขวาผ่าน Wi-Fi Web Dashboard หรือ MQTT', completed: false }
      ]
    },
    {
      id: 'iot-p5',
      title: 'รอบที่ 5: ทดสอบลงน้ำจริง & เก็บค่าเซนเซอร์',
      duration: '~1.5 ชม.',
      tasks: [
        { id: 'iot-t9', text: 'ทดสอบวิ่งและรับค่าพิกัด GPS + อุณหภูมิน้ำแบบเรียลไทม์', completed: false }
      ]
    }
  ],
  bom: [
    { id: 'iot-b1', name: 'ท่อ PVC 3 นิ้ว + ข้อต่อ + ดาดฟ้า + กล่องกันน้ำ IP65 + Cable Gland', category: 'โครงสร้าง', price: 450, bought: false },
    { id: 'iot-b2', name: 'ชุดมอเตอร์กันน้ำ + ใบจักรคู่ (ซ้าย-ขวา)', category: 'ขับเคลื่อน', price: 650, bought: false },
    { id: 'iot-b3', name: 'Dual ESC 30A (2 ตัว) + Buck Converter 5V 3A', category: 'ระบบไฟ', price: 420, bought: false },
    { id: 'iot-b4', name: 'บอร์ด ESP32 + GPS NEO-6M + DS18B20 + JSN-SR04T', category: 'ระบบไฟ', price: 680, bought: false },
    { id: 'iot-b5', name: 'แบตเตอรี่ Li-ion 3S 11.1V 2200mAh + ที่ชาร์จ', category: 'ระบบไฟ', price: 600, bought: false }
  ],
  skills: [
    { id: 'iot-s1', title: 'การออกแบบเรือคาตามารัน (Catamaran) และคำนวณแรงลอยตัว', learned: false },
    { id: 'iot-s2', title: 'การควบคุมเลี้ยวแบบ Differential Thrust ด้วย PWM บน ESP32', learned: false },
    { id: 'iot-s3', title: 'การแยกแหล่งจ่ายไฟ Buck 5V และต่อ Common Ground ป้องกันบอร์ดรีเซ็ต', learned: false },
    { id: 'iot-s4', title: 'การอ่านค่า GPS (NMEA) และส่งข้อมูลขึ้น Dashboard ผ่าน Wi-Fi / MQTT', learned: false }
  ]
});

const buildNewProjectTemplate = ({ name, lengthCm, budget, hullType }) => {
  const hullLabels = {
    'flat-bottom': 'ท้องแบน',
    'v-hull': 'ตัว V',
    catamaran: 'คาตามารัน'
  };
  const len = Number(lengthCm) || 50;
  const cgMin = (len * 0.3).toFixed(1);
  const cgMax = (len * 0.35).toFixed(1);
  const id = `proj-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  return {
    id,
    name: name.trim(),
    subtitle: `เรือ${hullLabels[hullType] || 'ท้องแบน'} ${len} ซม.`,
    hullType: hullType || 'flat-bottom',
    hullLabel: hullLabels[hullType] || 'ท้องแบน',
    lengthCm: len,
    material: hullType === 'catamaran' ? 'ท่อ PVC + กล่องกันน้ำ IP65' : 'ฟิวเจอร์บอร์ด 5 มม.',
    budget: Number(budget) || 1200,
    createdAt: Date.now(),
    phases: [
      {
        id: `${id}-p1`,
        title: 'รอบที่ 1: เตรียมของ',
        duration: '~1–2 ชม.',
        tasks: [
          { id: `${id}-t1`, text: 'สั่งซื้อชุดไฟ RC มอเตอร์ ESC รีโมท และแบต', completed: false },
          { id: `${id}-t2`, text: 'เตรียมวัสดุโครงสร้างและซิลิโคนกันน้ำ', completed: false }
        ]
      },
      {
        id: `${id}-p2`,
        title: 'รอบที่ 2: ขึ้นรูปตัวเรือ',
        duration: '~2–3 ชม.',
        tasks: [
          { id: `${id}-t3`, text: `ตัดโครงสร้างตัวเรือยาว ${len} ซม. และประกอบ`, completed: false },
          { id: `${id}-t4`, text: 'ยาแนวซิลิโคนกันน้ำ พักแห้ง 4–6 ชม.', completed: false }
        ]
      },
      {
        id: `${id}-p3`,
        title: 'รอบที่ 3: ลอยน้ำ & กลไก',
        duration: '~2 ชม.',
        tasks: [
          { id: `${id}-t5`, text: 'Float Test เช็กสมดุลและรอยรั่ว 15 นาที', completed: false },
          { id: `${id}-t6`, text: 'ติดตั้งเพลาใบจักร 15° อัดจาระบีขาว และหางเสือ', completed: false }
        ]
      },
      {
        id: `${id}-p4`,
        title: 'รอบที่ 4: ระบบไฟ & เทสต์บนบก',
        duration: '~1 ชม.',
        tasks: [
          { id: `${id}-t7`, text: `วางแบตที่จุด CG ${cgMin}–${cgMax} ซม. และทดสอบบนบก`, completed: false }
        ]
      },
      {
        id: `${id}-p5`,
        title: 'รอบที่ 5: ปิดฝา & ลงน้ำจริง',
        duration: '~1 ชม.',
        tasks: [
          { id: `${id}-t8`, text: 'ซีลฝาครอบกันน้ำและลงทดสอบในสระน้ำนิ่ง', completed: false }
        ]
      }
    ],
    bom: [
      { id: `${id}-b1`, name: 'วัสดุโครงสร้างหลัก + ซิลิโคนใส', category: 'โครงสร้าง', price: Math.round((Number(budget) || 1200) * 0.15), bought: false },
      { id: `${id}-b2`, name: 'ชุดมอเตอร์ + เพลาใบจักร + หางเสือ', category: 'ขับเคลื่อน', price: Math.round((Number(budget) || 1200) * 0.3), bought: false },
      { id: `${id}-b3`, name: 'ESC + รีโมท 2.4GHz + แบตเตอรี่', category: 'ระบบไฟ', price: Math.round((Number(budget) || 1200) * 0.55), bought: false }
    ],
    skills: [
      { id: `${id}-s1`, title: `การขึ้นรูปและกันน้ำเรือทรง${hullLabels[hullType] || 'ท้องแบน'}`, learned: false },
      { id: `${id}-s2`, title: `การหาจุดศูนย์ถ่วง (CG ${cgMin}–${cgMax} ซม.)`, learned: false }
    ]
  };
};

const getStats = (proj) => {
  const allTasks = (proj.phases || []).flatMap((ph) => ph.tasks || []);
  const doneTasks = allTasks.filter((t) => t.completed).length;
  const progress = allTasks.length > 0 ? Math.round((doneTasks / allTasks.length) * 100) : 0;
  const missingItems = (proj.bom || []).filter((b) => !b.bought);
  const missingCost = missingItems.reduce((sum, b) => sum + (Number(b.price) || 0), 0);
  const skills = proj.skills || [];
  const learnedSkills = skills.filter((s) => s.learned).length;
  return {
    progress,
    doneTasks,
    totalTasks: allTasks.length,
    missingCount: missingItems.length,
    missingCost,
    learnedSkills,
    totalSkills: skills.length
  };
};

// ============================================================================
// 3. INTERACTIVE 3D BOAT CANVAS (OCEAN & MOUNTAIN HERO)
// ============================================================================
function Boat3DViewer({ hullModel = 'flat-bottom', viewMode = 'solid', autoRotate = true }) {
  const canvasRef = useRef(null);
  const stateRef = useRef({
    rotY: -0.65,
    rotX: 0.34,
    velY: 0,
    velX: 0,
    isDragging: false,
    lastX: 0,
    lastY: 0,
    propAngle: 0,
    time: 0
  });

  const buildGeometry = useCallback((type) => {
    const faces = [];
    const internals = [
      { center: [-0.78, -0.04, 0], size: [0.75, 0.22, 0.42], color: '#f59e0b' },
      { center: [-0.05, -0.06, 0], size: [0.45, 0.24, 0.24], color: '#38bdf8' },
      { center: [-1.45, -0.06, 0.25], size: [0.36, 0.16, 0.26], color: '#2dd4bf' }
    ];

    if (type === 'catamaran') {
      const makePontoon = (zOff) => {
        const w = 0.28;
        const h = 0.36;
        const pts = [
          [-2.0, -h, zOff - w], [-2.0, -h, zOff + w], [-2.0, h * 0.4, zOff - w], [-2.0, h * 0.4, zOff + w],
          [1.2, -h, zOff - w], [1.2, -h, zOff + w], [1.2, h * 0.4, zOff - w], [1.2, h * 0.4, zOff + w],
          [2.25, -h * 0.1, zOff], [2.1, h * 0.45, zOff]
        ];
        faces.push({ pts: [pts[0], pts[1], pts[5], pts[4]], color: '#0e4a5c' });
        faces.push({ pts: [pts[2], pts[3], pts[7], pts[6]], color: '#1f6e7a' });
        faces.push({ pts: [pts[0], pts[2], pts[6], pts[4]], color: '#14586c' });
        faces.push({ pts: [pts[1], pts[5], pts[7], pts[3]], color: '#14586c' });
        faces.push({ pts: [pts[0], pts[1], pts[3], pts[2]], color: '#0c3b4a' });
        faces.push({ pts: [pts[4], pts[6], pts[9], pts[8]], color: '#24828f' });
        faces.push({ pts: [pts[5], pts[8], pts[9], pts[7]], color: '#24828f' });
        faces.push({ pts: [pts[6], pts[7], pts[9]], color: '#2dd4bf' });
      };
      makePontoon(-0.68);
      makePontoon(0.68);
      const b = [
        [-1.6, 0.15, -0.55], [-1.6, 0.15, 0.55], [1.1, 0.15, 0.55], [1.1, 0.15, -0.55],
        [-1.4, 0.36, -0.45], [-1.4, 0.36, 0.45], [0.9, 0.36, 0.45], [0.9, 0.36, -0.45]
      ];
      faces.push({ pts: [b[4], b[5], b[6], b[7]], color: '#1b6d63' });
      faces.push({ pts: [b[0], b[1], b[5], b[4]], color: '#124e47' });
      faces.push({ pts: [b[1], b[2], b[6], b[5]], color: '#175e56' });
      faces.push({ pts: [b[2], b[3], b[7], b[6]], color: '#175e56' });
      faces.push({ pts: [b[3], b[0], b[4], b[7]], color: '#175e56' });
    } else if (type === 'v-hull') {
      const v = [
        [-2.1, -0.15, -0.78], [-2.1, -0.15, 0.78], [-2.1, -0.52, 0], [-2.1, 0.32, -0.78], [-2.1, 0.32, 0.78],
        [0.5, -0.15, -0.78], [0.5, -0.15, 0.78], [0.5, -0.52, 0], [0.5, 0.32, -0.78], [0.5, 0.32, 0.78],
        [2.35, 0.05, 0], [2.25, 0.36, 0]
      ];
      faces.push({ pts: [v[0], v[2], v[7], v[5]], color: '#0d4759' });
      faces.push({ pts: [v[2], v[1], v[6], v[7]], color: '#0b3c4d' });
      faces.push({ pts: [v[5], v[7], v[10]], color: '#125a70' });
      faces.push({ pts: [v[7], v[6], v[10]], color: '#0f4f63' });
      faces.push({ pts: [v[0], v[5], v[8], v[3]], color: '#1b6e7d' });
      faces.push({ pts: [v[1], v[4], v[9], v[6]], color: '#1b6e7d' });
      faces.push({ pts: [v[5], v[10], v[11], v[8]], color: '#24828f' });
      faces.push({ pts: [v[6], v[9], v[11], v[10]], color: '#24828f' });
      faces.push({ pts: [v[0], v[1], v[4], v[3]], color: '#0c3547' });
      faces.push({ pts: [v[3], v[4], v[9], v[8]], color: '#1e6b5e' });
      faces.push({ pts: [v[8], v[9], v[11]], color: '#2e8b77' });
    } else {
      const p = [
        [-2.25, -0.3, -0.75], [-2.25, -0.3, 0.75], [0.75, -0.3, -0.75], [0.75, -0.3, 0.75],
        [2.25, -0.22, -0.1], [2.25, -0.22, 0.1], [-2.25, 0.3, -0.75], [-2.25, 0.3, 0.75],
        [0.75, 0.3, -0.75], [0.75, 0.3, 0.75], [2.25, 0.22, -0.1], [2.25, 0.22, 0.1]
      ];
      faces.push({ pts: [p[0], p[1], p[3], p[2]], color: '#0c3f52' });
      faces.push({ pts: [p[2], p[3], p[5], p[4]], color: '#0f4d63' });
      faces.push({ pts: [p[0], p[2], p[8], p[6]], color: '#166578' });
      faces.push({ pts: [p[1], p[7], p[9], p[3]], color: '#166578' });
      faces.push({ pts: [p[2], p[4], p[10], p[8]], color: '#1f7c8a' });
      faces.push({ pts: [p[3], p[9], p[11], p[5]], color: '#1f7c8a' });
      faces.push({ pts: [p[0], p[1], p[7], p[6]], color: '#0d3b4d' });
      faces.push({ pts: [p[4], p[5], p[11], p[10]], color: '#2dd4bf' });
      faces.push({ pts: [p[6], p[7], p[9], p[8]], color: '#1c6b5f' });
      faces.push({ pts: [p[8], p[9], p[11], p[10]], color: '#268574' });
      const h = [
        [-1.35, 0.32, -0.48], [-1.35, 0.32, 0.48], [0.85, 0.32, 0.48], [0.85, 0.32, -0.48],
        [-1.25, 0.42, -0.4], [-1.25, 0.42, 0.4], [0.72, 0.42, 0.4], [0.72, 0.42, -0.4]
      ];
      faces.push({ pts: [h[4], h[5], h[6], h[7]], color: '#38bdf8' });
      faces.push({ pts: [h[0], h[1], h[5], h[4]], color: '#0284c7' });
      faces.push({ pts: [h[1], h[2], h[6], h[5]], color: '#0369a1' });
      faces.push({ pts: [h[2], h[3], h[7], h[6]], color: '#0369a1' });
      faces.push({ pts: [h[3], h[0], h[4], h[7]], color: '#0369a1' });
    }

    return { faces, internals };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    const { faces, internals } = buildGeometry(hullModel);

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = parent.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const project = (pt, rotX, rotY, cx, cy, scale) => {
      const [x, y, z] = pt;
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const x1 = x * cosY - z * sinY;
      const z1 = x * sinY + z * cosY;
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);
      const y2 = y * cosX - z1 * sinX;
      const z2 = y * sinX + z1 * cosX;
      const fov = 7.2;
      const depth = fov / (fov + z2 + 3.2);
      return { x: cx + x1 * scale * depth, y: cy - y2 * scale * depth, z: z2, rx: x1, ry: y2 };
    };

    const hexToRgb = (hex) => {
      const n = parseInt(hex.replace('#', ''), 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    };

    const drawBox = (center, size, color, rotX, rotY, cx, cy, scale) => {
      const [bx, by, bz] = center;
      const [sx, sy, sz] = size.map((v) => v / 2);
      const pts = [
        [bx - sx, by - sy, bz - sz], [bx + sx, by - sy, bz - sz],
        [bx + sx, by + sy, bz - sz], [bx - sx, by + sy, bz - sz],
        [bx - sx, by - sy, bz + sz], [bx + sx, by - sy, bz + sz],
        [bx + sx, by + sy, bz + sz], [bx - sx, by + sy, bz + sz]
      ].map((p) => project(p, rotX, rotY, cx, cy, scale));
      const boxFaces = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [2, 3, 7, 6], [0, 3, 7, 4], [1, 2, 6, 5]];
      ctx.fillStyle = color + '99';
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.2;
      boxFaces.forEach((bf) => {
        ctx.beginPath();
        bf.forEach((idx, i) => (i === 0 ? ctx.moveTo(pts[idx].x, pts[idx].y) : ctx.lineTo(pts[idx].x, pts[idx].y)));
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });
    };

    const render = () => {
      const st = stateRef.current;
      st.time += 0.025;
      st.propAngle += 0.28;

      if (!st.isDragging) {
        if (autoRotate) st.rotY += 0.0065;
        st.rotY += st.velY;
        st.rotX += st.velX;
        st.velY *= 0.92;
        st.velX *= 0.92;
        st.rotX = Math.max(-0.55, Math.min(1.0, st.rotX));
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = canvas.width / dpr;
      const height = canvas.height / dpr;
      const cx = width / 2;
      const cy = height / 2 + 8;
      const scale = Math.min(width, height) * 0.255;

      ctx.clearRect(0, 0, width, height);
      const bobY = Math.sin(st.time * 1.4) * 0.05;
      const rollX = st.rotX + Math.sin(st.time * 1.1) * 0.02;

      for (let r = 0; r < 3; r++) {
        const phase = (st.time * 0.4 + r * 0.33) % 1;
        const radius = 1.2 + phase * 1.8;
        ctx.beginPath();
        for (let a = 0; a <= 44; a++) {
          const ang = (a / 44) * Math.PI * 2;
          const pt = project([Math.cos(ang) * radius * 1.25, -0.58, Math.sin(ang) * radius * 0.85], rollX, st.rotY, cx, cy, scale);
          if (a === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.closePath();
        ctx.strokeStyle = `rgba(94, 234, 212, ${(1 - phase) * 0.32})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      const rudderPts = [
        [-2.32, 0.05 + bobY, 0], [-2.58, 0.05 + bobY, 0],
        [-2.58, -0.68 + bobY, 0], [-2.32, -0.68 + bobY, 0]
      ].map((pt) => project(pt, rollX, st.rotY, cx, cy, scale));
      ctx.beginPath();
      rudderPts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.closePath();
      ctx.fillStyle = viewMode === 'wireframe' ? 'rgba(45,212,191,0.18)' : 'rgba(16,185,129,0.85)';
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 1.5;
      ctx.fill();
      ctx.stroke();

      const shaftStart = project([-0.15, -0.05 + bobY, 0], rollX, st.rotY, cx, cy, scale);
      const shaftEnd = project([-2.02, -0.55 + bobY, 0], rollX, st.rotY, cx, cy, scale);
      ctx.beginPath();
      ctx.moveTo(shaftStart.x, shaftStart.y);
      ctx.lineTo(shaftEnd.x, shaftEnd.y);
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 3;
      ctx.stroke();

      for (let b = 0; b < 3; b++) {
        const ang = st.propAngle + (b * Math.PI * 2) / 3;
        const tip = project([-2.05, -0.55 + bobY + Math.sin(ang) * 0.22, Math.cos(ang) * 0.22], rollX, st.rotY, cx, cy, scale);
        ctx.beginPath();
        ctx.moveTo(shaftEnd.x, shaftEnd.y);
        ctx.lineTo(tip.x, tip.y);
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      const projectedFaces = faces.map((f) => {
        const projPts = f.pts.map((pt) => project([pt[0], pt[1] + bobY, pt[2]], rollX, st.rotY, cx, cy, scale));
        const avgZ = projPts.reduce((sum, p) => sum + p.z, 0) / projPts.length;
        const p0 = projPts[0], p1 = projPts[1], p2 = projPts[2];
        const nz = (p1.rx - p0.rx) * (p2.ry - p0.ry) - (p1.ry - p0.ry) * (p2.rx - p0.rx);
        return { projPts, avgZ, color: f.color, light: Math.min(1.25, Math.max(0.65, 0.9 + nz * 0.12)) };
      });
      projectedFaces.sort((a, b) => b.avgZ - a.avgZ);

      projectedFaces.forEach(({ projPts, color, light }) => {
        ctx.beginPath();
        projPts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.closePath();
        if (viewMode === 'solid') {
          const [r, g, b] = hexToRgb(color);
          ctx.fillStyle = `rgba(${Math.min(255, Math.round(r * light))}, ${Math.min(255, Math.round(g * light))}, ${Math.min(255, Math.round(b * light))}, 0.95)`;
          ctx.fill();
          ctx.strokeStyle = 'rgba(186, 230, 253, 0.35)';
          ctx.lineWidth = 1;
          ctx.stroke();
        } else if (viewMode === 'wireframe') {
          ctx.fillStyle = 'rgba(12, 53, 71, 0.14)';
          ctx.fill();
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.88)';
          ctx.lineWidth = 1.3;
          ctx.stroke();
        } else {
          ctx.fillStyle = 'rgba(15, 76, 92, 0.14)';
          ctx.fill();
          ctx.strokeStyle = 'rgba(45, 212, 191, 0.45)';
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      });

      if (viewMode === 'xray') {
        internals.forEach((c) => drawBox([c.center[0], c.center[1] + bobY, c.center[2]], c.size, c.color, rollX, st.rotY, cx, cy, scale));
        const cgPt = project([-0.78, 0.05 + bobY, 0], rollX, st.rotY, cx, cy, scale);
        const pulse = 8 + Math.sin(st.time * 4) * 3;
        ctx.beginPath();
        ctx.arc(cgPt.x, cgPt.y, pulse + 5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(245, 158, 11, 0.25)';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cgPt.x, cgPt.y, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#fbbf24';
        ctx.fill();
        ctx.font = 'bold 12px "Noto Sans Thai", sans-serif';
        ctx.fillStyle = '#fef3c7';
        ctx.fillText('จุด CG (30–35%)', cgPt.x + 12, cgPt.y - 6);
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [hullModel, viewMode, autoRotate, buildGeometry]);

  const onDown = (e) => {
    const x = e.touches ? e.touches[0].clientX : e.clientX;
    const y = e.touches ? e.touches[0].clientY : e.clientY;
    stateRef.current.isDragging = true;
    stateRef.current.lastX = x;
    stateRef.current.lastY = y;
    stateRef.current.velX = 0;
    stateRef.current.velY = 0;
  };
  const onMove = (e) => {
    if (!stateRef.current.isDragging) return;
    const x = e.touches ? e.touches[0].clientX : e.clientX;
    const y = e.touches ? e.touches[0].clientY : e.clientY;
    const dx = x - stateRef.current.lastX;
    const dy = y - stateRef.current.lastY;
    stateRef.current.rotY += dx * 0.009;
    stateRef.current.rotX = Math.max(-0.55, Math.min(1.0, stateRef.current.rotX + dy * 0.007));
    stateRef.current.velY = dx * 0.0025;
    stateRef.current.velX = dy * 0.0018;
    stateRef.current.lastX = x;
    stateRef.current.lastY = y;
  };
  const onUp = () => {
    stateRef.current.isDragging = false;
  };

  return (
    <canvas
      ref={canvasRef}
      onMouseDown={onDown}
      onMouseMove={onMove}
      onMouseUp={onUp}
      onMouseLeave={onUp}
      onTouchStart={onDown}
      onTouchMove={onMove}
      onTouchEnd={onUp}
      className="w-full h-full cursor-grab active:cursor-grabbing touch-none"
    />
  );
}

// ============================================================================
// 4. MAIN APPLICATION
// ============================================================================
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

  const [view, setView] = useState('landing');
  const [activeProjectId, setActiveProjectId] = useState(null);
  const [activeTab, setActiveTab] = useState('plan');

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
  const [newBom, setNewBom] = useState({ name: '', category: 'โครงสร้าง', price: '' });
  const [newSkillTitle, setNewSkillTitle] = useState('');

  const activeProject = useMemo(
    () => projects.find((p) => p.id === activeProjectId) || null,
    [projects, activeProjectId]
  );

  const showToast = useCallback((message) => {
    setToast({ id: Date.now(), message });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  // Auto-save to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
    } catch (err) {
      console.error('LocalStorage save error:', err);
    }
  }, [projects]);

  // Initial Load from Supabase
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
    const textarea = document.createElement('textarea');
    textarea.value = SUPABASE_SQL;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    showToast('คัดลอกคำสั่ง SQL แล้ว นำไปวางใน Supabase SQL Editor ได้เลย ✓');
  };

  const updateActiveProject = (updater) => {
    if (!activeProject) return;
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
    setActiveProjectId(created.id);
    setView('workspace');
    setActiveTab('plan');
    showToast(`สร้างโปรเจกต์ "${created.name}" แล้ว`);
  };

  const toggleTask = (phaseId, taskId) => {
    updateActiveProject((proj) => ({
      ...proj,
      phases: proj.phases.map((ph) =>
        ph.id === phaseId
          ? {
              ...ph,
              tasks: ph.tasks.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t))
            }
          : ph
      )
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
      )
    }));
    setTaskInputs((prev) => ({ ...prev, [phaseId]: '' }));
  };

  const deleteTask = (phaseId, taskId) => {
    updateActiveProject((proj) => ({
      ...proj,
      phases: proj.phases.map((ph) =>
        ph.id === phaseId ? { ...ph, tasks: ph.tasks.filter((t) => t.id !== taskId) } : ph
      )
    }));
  };

  const toggleBom = (bomId) => {
    updateActiveProject((proj) => ({
      ...proj,
      bom: proj.bom.map((b) => (b.id === bomId ? { ...b, bought: !b.bought } : b))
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
          bought: false
        }
      ]
    }));
    setNewBom({ name: '', category: newBom.category, price: '' });
  };

  const deleteBom = (bomId) => {
    updateActiveProject((proj) => ({
      ...proj,
      bom: proj.bom.filter((b) => b.id !== bomId)
    }));
  };

  const toggleSkill = (skillId) => {
    updateActiveProject((proj) => ({
      ...proj,
      skills: proj.skills.map((s) => (s.id === skillId ? { ...s, learned: !s.learned } : s))
    }));
  };

  const addSkill = (e) => {
    e.preventDefault();
    if (!newSkillTitle.trim()) return;
    updateActiveProject((proj) => ({
      ...proj,
      skills: [...proj.skills, { id: `s-${Date.now()}`, title: newSkillTitle.trim(), learned: false }]
    }));
    setNewSkillTitle('');
  };

  const deleteSkill = (skillId) => {
    updateActiveProject((proj) => ({
      ...proj,
      skills: proj.skills.filter((s) => s.id !== skillId)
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
        progress: `${st.progress}%`,
        missingParts: p.bom.filter((b) => !b.bought).map((b) => `${b.name} (${b.price}฿)`),
        remainingTasks: p.phases.flatMap((ph) => ph.tasks.filter((t) => !t.completed).map((t) => t.text))
      };
    });
    const text = `ข้อมูลอู่ต่อเรือ RC Shipyard Studio:\n${JSON.stringify(summary, null, 2)}`;
    const textarea = document.createElement('textarea');
    textarea.value = text;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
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
        @keyframes gentleBounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(6px); }
        }
        .animate-wave { animation: waveSlow 12s ease-in-out infinite; }
        .animate-gentle-bounce { animation: gentleBounce 2.2s ease-in-out infinite; }
      `}</style>

      {/* TOP NAVIGATION BAR */}
      <header className="sticky top-0 z-40 bg-[#0b2938]/92 backdrop-blur-md border-b border-white/10 text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <button
            onClick={() => {
              setView('landing');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-400 to-sky-500 flex items-center justify-center text-[#07202c] shadow-md">
              <Anchor className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div className="text-left">
              <div className="font-bold text-sm sm:text-base leading-tight">RC Shipyard Studio</div>
              <div className="text-[11px] text-teal-300 flex items-center gap-1">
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
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-medium text-teal-100 transition-colors cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>คัดลอกข้อมูลไปแชทหลัก</span>
            </button>

            <button
              onClick={() => setIsNewModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-400 hover:bg-teal-300 text-[#06202b] font-bold text-xs sm:text-sm shadow-sm transition-all active:scale-95 cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>สร้างโปรเจกต์ใหม่</span>
            </button>
          </div>
        </div>
      </header>

      {/* PAGE 1: LANDING */}
      {view === 'landing' && (
        <div>
          <section className="relative min-h-[calc(100vh-4rem)] bg-gradient-to-b from-[#0b2938] via-[#113f52] to-[#1a5661] text-white overflow-hidden flex flex-col justify-between pb-16 pt-6 px-4">
            <svg
              viewBox="0 0 1440 280"
              preserveAspectRatio="none"
              className="absolute bottom-0 left-0 w-full h-[210px] pointer-events-none opacity-45"
            >
              <path
                d="M0,210 L180,105 L360,180 L590,75 L820,175 L1060,95 L1280,185 L1440,120 L1440,280 L0,280 Z"
                fill="#134e4a"
              />
              <path
                d="M0,240 L240,150 L480,220 L740,130 L1020,215 L1290,145 L1440,195 L1440,280 L0,280 Z"
                fill="#0f3c4c"
              />
            </svg>
            <svg
              viewBox="0 0 1440 120"
              preserveAspectRatio="none"
              className="absolute bottom-0 left-[-3%] w-[106%] h-[75px] pointer-events-none animate-wave"
            >
              <path
                d="M0,50 C320,105 640,5 960,55 C1200,90 1350,35 1440,50 L1440,120 L0,120 Z"
                fill="#f2f7f9"
              />
            </svg>

            <div className="relative z-10 text-center max-w-2xl mx-auto space-y-2">
              <h1 className="text-3xl sm:text-5xl font-bold tracking-tight">
                ความฝันของผมคือ <span className="text-teal-300">การต่อเรือ</span>
              </h1>
              <p className="text-sm text-sky-100/80">
                ลากหมุนดูโมเดลเรือ 3D แล้วเลื่อนลงเพื่อจัดการอู่ต่อเรือของคุณ
              </p>
            </div>

            <div className="relative z-10 flex-1 flex flex-col items-center justify-center my-2">
              <div className="w-full max-w-2xl h-[300px] sm:h-[370px]">
                <Boat3DViewer hullModel={heroHull} viewMode={heroMode} autoRotate={heroRotate} />
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2 bg-[#071f2b]/70 backdrop-blur-md border border-white/15 p-1.5 rounded-2xl">
                {[
                  { id: 'solid', label: 'ทึบ', icon: Box },
                  { id: 'wireframe', label: 'แบบแปลน', icon: Layers },
                  { id: 'xray', label: 'เอกซเรย์ CG', icon: Cpu }
                ].map((m) => {
                  const Icon = m.icon;
                  return (
                    <button
                      key={m.id}
                      onClick={() => setHeroMode(m.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                        heroMode === m.id ? 'bg-teal-400 text-[#071f2b]' : 'text-sky-100 hover:bg-white/10'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {m.label}
                    </button>
                  );
                })}
                <div className="w-px h-4 bg-white/20 mx-0.5" />
                <button
                  onClick={() => setHeroRotate((v) => !v)}
                  className="px-2.5 py-1.5 rounded-xl text-xs font-semibold text-sky-100 hover:bg-white/10 flex items-center gap-1 cursor-pointer"
                >
                  {heroRotate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  {heroRotate ? 'หยุดหมุน' : 'หมุนต่อ'}
                </button>
              </div>

              <div className="flex items-center gap-2 mt-3">
                {[
                  { id: 'flat-bottom', label: 'ท้องแบน' },
                  { id: 'v-hull', label: 'ตัว V' },
                  { id: 'catamaran', label: 'คาตามารัน' }
                ].map((h) => (
                  <button
                    key={h.id}
                    onClick={() => setHeroHull(h.id)}
                    className={`px-3.5 py-1 rounded-full text-xs font-medium transition-all cursor-pointer ${
                      heroHull === h.id
                        ? 'bg-white text-[#0b2938] font-bold shadow'
                        : 'bg-white/10 text-sky-100 hover:bg-white/20'
                    }`}
                  >
                    {h.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative z-10 flex justify-center">
              <button
                onClick={() => dockyardRef.current?.scrollIntoView({ behavior: 'smooth' })}
                className="flex flex-col items-center gap-1 text-teal-200 hover:text-white transition-colors cursor-pointer"
              >
                <span className="text-xs font-semibold">ดูอู่ต่อเรือของคุณ ({projects.length})</span>
                <ChevronDownCircle className="w-6 h-6 animate-gentle-bounce" />
              </button>
            </div>
          </section>

          <section ref={dockyardRef} className="max-w-6xl mx-auto px-4 sm:px-6 py-14 space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
                  Your Shipyard
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-0.5">
                  อู่ต่อเรือของคุณ
                </h2>
              </div>
              <button
                onClick={() => setIsNewModalOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0b2938] hover:bg-[#113f52] text-white text-sm font-semibold shadow-sm transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>สร้างโปรเจกต์ใหม่</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map((proj) => {
                const st = getStats(proj);
                return (
                  <div
                    key={proj.id}
                    onClick={() => {
                      setActiveProjectId(proj.id);
                      setActiveTab('plan');
                      setView('workspace');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="group bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col justify-between gap-5"
                  >
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="w-11 h-11 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
                          <Ship className="w-6 h-6" />
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setProjectToDelete(proj);
                          }}
                          title="ลบโปรเจกต์"
                          className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div>
                        <h3 className="text-lg font-bold text-slate-900 group-hover:text-teal-700 transition-colors">
                          {proj.name}
                        </h3>
                        <p className="text-xs text-slate-500 mt-1">
                          เรือ{proj.hullLabel || 'ท้องแบน'} • ยาว {proj.lengthCm} ซม.
                        </p>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex justify-between text-xs font-semibold">
                          <span className="text-slate-500">ความคืบหน้า</span>
                          <span className="text-teal-700">{st.progress}%</span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-teal-500 to-sky-500 rounded-full transition-all duration-500"
                            style={{ width: `${st.progress}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {st.missingCount > 0 ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                            <AlertCircle className="w-3.5 h-3.5" />
                            ขาด {st.missingCount}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            ของครบ
                          </span>
                        )}
                        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
                          งบ {Number(proj.budget).toLocaleString()} ฿
                        </span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-teal-600 group-hover:translate-x-0.5 transition-all" />
                    </div>
                  </div>
                );
              })}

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
      )}

      {/* PAGE 2: PROJECT WORKSPACE */}
      {view === 'workspace' && activeProject && (() => {
        const st = getStats(activeProject);
        const cgMin = (activeProject.lengthCm * 0.3).toFixed(1);
        const cgMax = (activeProject.lengthCm * 0.35).toFixed(1);

        return (
          <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6 pb-24">
            <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-sm space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  onClick={() => setView('landing')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-teal-700 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>กลับไปอู่ต่อเรือ</span>
                </button>

                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
                    <Check className="w-3.5 h-3.5" />
                    บันทึกอัตโนมัติแล้ว
                  </span>
                  <button
                    onClick={() => setProjectToDelete(activeProject)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>ลบโปรเจกต์</span>
                  </button>
                </div>
              </div>

              <div>
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">{activeProject.name}</h2>
                <p className="text-sm text-slate-500 mt-1">
                  เรือ{activeProject.hullLabel || 'ท้องแบน'} ยาว {activeProject.lengthCm} ซม. • {activeProject.material} • จุด CG {cgMin}–{cgMax} ซม.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="bg-[#f2f7f9] rounded-xl p-3.5 border border-slate-200/60">
                  <div className="text-xs text-slate-500 font-medium">ความคืบหน้า</div>
                  <div className="text-xl sm:text-2xl font-bold text-teal-700 mt-0.5">{st.progress}%</div>
                </div>
                <div className="bg-[#f2f7f9] rounded-xl p-3.5 border border-slate-200/60">
                  <div className="text-xs text-slate-500 font-medium">ของที่ยังขาด</div>
                  <div className="text-xl sm:text-2xl font-bold text-amber-600 mt-0.5">
                    {st.missingCount} <span className="text-xs font-medium text-slate-500">ชิ้น</span>
                  </div>
                </div>
                <div className="bg-[#f2f7f9] rounded-xl p-3.5 border border-slate-200/60">
                  <div className="text-xs text-slate-500 font-medium">ทักษะที่เรียนแล้ว</div>
                  <div className="text-xl sm:text-2xl font-bold text-slate-800 mt-0.5">
                    {st.learnedSkills}/{st.totalSkills}
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white p-1.5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-wrap gap-1">
              {[
                { id: 'plan', label: 'แผนงาน', icon: Wrench },
                { id: 'bom', label: 'วัสดุที่ขาด', icon: Package },
                { id: 'skills', label: 'สิ่งที่ต้องเรียนรู้', icon: BookOpen },
                { id: 'blueprint', label: 'แบบแปลน', icon: Ruler }
              ].map((t) => {
                const Icon = t.icon;
                const active = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => setActiveTab(t.id)}
                    className={`flex-1 min-w-[120px] py-2.5 px-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      active ? 'bg-[#0b2938] text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            {activeTab === 'plan' && (
              <div className="space-y-3">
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
                            className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                              allDone ? 'bg-emerald-500 text-white' : 'bg-teal-100 text-teal-800'
                            }`}
                          >
                            {allDone ? <Check className="w-3.5 h-3.5" /> : doneCount}
                          </span>
                          <div>
                            <div className="font-bold text-slate-900 text-sm sm:text-base">
                              {phase.title}
                            </div>
                            <div className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                              <Clock className="w-3 h-3" /> {phase.duration} • เสร็จ {doneCount}/{phase.tasks.length}
                            </div>
                          </div>
                        </div>
                        {isOpen ? (
                          <ChevronDown className="w-4 h-4 text-slate-400" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-slate-400" />
                        )}
                      </button>

                      {isOpen && (
                        <div className="px-5 pb-4 pt-1 border-t border-slate-100 space-y-2.5">
                          {phase.tasks.map((task) => (
                            <div
                              key={task.id}
                              className="group flex items-center justify-between gap-3 py-2 px-3 rounded-xl hover:bg-slate-50 transition-colors"
                            >
                              <button
                                onClick={() => toggleTask(phase.id, task.id)}
                                className="flex items-center gap-3 text-left flex-1 cursor-pointer"
                              >
                                {task.completed ? (
                                  <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                                ) : (
                                  <Circle className="w-5 h-5 text-slate-300 group-hover:text-teal-500 shrink-0" />
                                )}
                                <span
                                  className={`text-sm ${
                                    task.completed ? 'line-through text-slate-400' : 'text-slate-700 font-medium'
                                  }`}
                                >
                                  {task.text}
                                </span>
                              </button>
                              <button
                                onClick={() => deleteTask(phase.id, task.id)}
                                className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-400 hover:text-rose-500 transition-opacity cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ))}

                          <div className="flex items-center gap-2 pt-2">
                            <input
                              type="text"
                              placeholder="+ เพิ่มงานในรอบนี้..."
                              value={taskInputs[phase.id] || ''}
                              onChange={(e) =>
                                setTaskInputs((prev) => ({ ...prev, [phase.id]: e.target.value }))
                              }
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  addTask(phase.id);
                                }
                              }}
                              className="flex-1 text-sm px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-teal-500"
                            />
                            <button
                              onClick={() => addTask(phase.id)}
                              className="px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold cursor-pointer"
                            >
                              เพิ่ม
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {activeTab === 'bom' && (
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
                    {[
                      { id: 'all', label: `ทั้งหมด (${activeProject.bom.length})` },
                      { id: 'missing', label: `ยังขาด (${st.missingCount})` },
                      { id: 'bought', label: `มีแล้ว (${activeProject.bom.length - st.missingCount})` }
                    ].map((f) => (
                      <button
                        key={f.id}
                        onClick={() => setBomFilter(f.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                          bomFilter === f.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                  <div className="text-sm font-bold text-amber-600">
                    งบที่ต้องซื้อเพิ่ม: {st.missingCost.toLocaleString()} ฿
                  </div>
                </div>

                <form onSubmit={addBom} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                  <input
                    type="text"
                    placeholder="ชื่อวัสดุหรืออะไหล่..."
                    value={newBom.name}
                    onChange={(e) => setNewBom({ ...newBom, name: e.target.value })}
                    className="sm:col-span-6 text-sm px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-teal-500"
                  />
                  <select
                    value={newBom.category}
                    onChange={(e) => setNewBom({ ...newBom, category: e.target.value })}
                    className="sm:col-span-3 text-sm px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-teal-500"
                  >
                    <option value="โครงสร้าง">โครงสร้าง</option>
                    <option value="ขับเคลื่อน">ขับเคลื่อน</option>
                    <option value="ระบบไฟ">ระบบไฟ</option>
                  </select>
                  <input
                    type="number"
                    placeholder="ราคา (฿)"
                    value={newBom.price}
                    onChange={(e) => setNewBom({ ...newBom, price: e.target.value })}
                    className="sm:col-span-2 text-sm px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-teal-500"
                  />
                  <button
                    type="submit"
                    className="sm:col-span-1 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold flex items-center justify-center cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </form>

                <div className="divide-y divide-slate-100">
                  {activeProject.bom
                    .filter((b) =>
                      bomFilter === 'missing' ? !b.bought : bomFilter === 'bought' ? b.bought : true
                    )
                    .map((item) => (
                      <div
                        key={item.id}
                        className="py-3 flex items-center justify-between gap-3 group"
                      >
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => toggleBom(item.id)}
                            className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                              item.bought
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                            }`}
                          >
                            {item.bought ? 'มีแล้ว ✓' : 'ยังขาด'}
                          </button>
                          <div>
                            <div
                              className={`text-sm ${
                                item.bought ? 'line-through text-slate-400' : 'text-slate-800 font-medium'
                              }`}
                            >
                              {item.name}
                            </div>
                            <span className="text-[11px] text-slate-400">{item.category}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-bold text-slate-700">
                            {Number(item.price).toLocaleString()} ฿
                          </span>
                          <button
                            onClick={() => deleteBom(item.id)}
                            className="p-1.5 text-slate-300 hover:text-rose-500 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {activeTab === 'skills' && (
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 sm:p-6 space-y-5">
                <form onSubmit={addSkill} className="flex gap-2.5">
                  <input
                    type="text"
                    placeholder="+ เพิ่มหัวข้อหรือทักษะที่ต้องเรียนรู้..."
                    value={newSkillTitle}
                    onChange={(e) => setNewSkillTitle(e.target.value)}
                    className="flex-1 text-sm px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-teal-500"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-bold cursor-pointer"
                  >
                    เพิ่มหัวข้อ
                  </button>
                </form>

                <div className="space-y-2.5">
                  {activeProject.skills.map((skill) => (
                    <div
                      key={skill.id}
                      className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#f7fafc] border border-slate-200/70 group"
                    >
                      <button
                        onClick={() => toggleSkill(skill.id)}
                        className="flex items-center gap-3 text-left flex-1 cursor-pointer"
                      >
                        {skill.learned ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                        ) : (
                          <Circle className="w-5 h-5 text-slate-300 group-hover:text-teal-500 shrink-0" />
                        )}
                        <span
                          className={`text-sm font-medium ${
                            skill.learned ? 'line-through text-slate-400' : 'text-slate-800'
                          }`}
                        >
                          {skill.title}
                        </span>
                      </button>
                      <button
                        onClick={() => deleteSkill(skill.id)}
                        className="p-1.5 text-slate-300 hover:text-rose-500 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'blueprint' && (
              <div className="space-y-5">
                {activeProject.isIoT || activeProject.hullType === 'catamaran' ? (
                  <>
                    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                      <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
                        <span className="font-bold text-slate-800 text-sm flex items-center gap-2">
                          <Ruler className="w-4 h-4 text-teal-600" /> แบบแปลนเรือคาตามารัน IoT ({activeProject.lengthCm} ซม.)
                        </span>
                        <span className="text-xs font-bold text-amber-600">
                          จุด CG: {cgMin}–{cgMax} ซม. • รับน้ำหนัก ~2 กก.
                        </span>
                      </div>
                      <div className="p-4 bg-[#0b2938] overflow-x-auto">
                        <svg viewBox="0 0 780 300" className="w-full min-w-[600px] h-auto">
                          <polygon points="80,40 530,40 610,65 530,90 80,90" fill="#114b5f" stroke="#38bdf8" strokeWidth="2.5" />
                          <polygon points="80,200 530,200 610,225 530,250 80,250" fill="#114b5f" stroke="#38bdf8" strokeWidth="2.5" />
                          <text x="320" y="70" fill="#bae6fd" fontSize="11" textAnchor="middle">ทุ่นซ้าย (ท่อ PVC 3" ยาว {activeProject.lengthCm} ซม.)</text>
                          <text x="320" y="230" fill="#bae6fd" fontSize="11" textAnchor="middle">ทุ่นขวา (ท่อ PVC 3" ยาว {activeProject.lengthCm} ซม.)</text>

                          <rect x="170" y="78" width="300" height="134" rx="8" fill="#134e4a" stroke="#2dd4bf" strokeWidth="2" />
                          <rect x="220" y="102" width="180" height="86" rx="8" fill="#071f2b" stroke="#fbbf24" strokeWidth="2" strokeDasharray="6 3" />
                          <text x="310" y="140" fill="#fef08a" fontSize="12" fontWeight="700" textAnchor="middle">กล่องกันน้ำ IP65</text>
                          <text x="310" y="158" fill="#99f6e4" fontSize="10" textAnchor="middle">ESP32 + Dual ESC + แบต 3S</text>

                          <rect x="466" y="128" width="16" height="34" rx="3" fill="#38bdf8" />
                          <text x="530" y="149" fill="#38bdf8" fontSize="11" fontWeight="700">เซนเซอร์กันชน</text>

                          <rect x="48" y="54" width="32" height="22" rx="4" fill="#10b981" />
                          <rect x="48" y="214" width="32" height="22" rx="4" fill="#10b981" />
                          <text x="64" y="112" fill="#6ee7b7" fontSize="10" textAnchor="middle">มอเตอร์ซ้าย</text>
                          <text x="64" y="272" fill="#6ee7b7" fontSize="10" textAnchor="middle">มอเตอร์ขวา</text>

                          <line x1="295" y1="25" x2="295" y2="275" stroke="#fbbf24" strokeWidth="2" strokeDasharray="4 3" />
                          <text x="295" y="290" fill="#fbbf24" fontSize="11" fontWeight="700" textAnchor="middle">
                            แนว CG ({cgMin}–{cgMax} ซม.) • กว้างรวม ~35 ซม.
                          </text>
                        </svg>
                      </div>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                      <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
                        <span className="font-bold text-slate-800 text-sm flex items-center gap-2">
                          <Zap className="w-4 h-4 text-amber-500" /> ผังระบบไฟ &amp; IoT (ESP32 + Buck 5V + Dual ESC + GPS)
                        </span>
                        <span className="text-xs font-bold text-rose-600">สำคัญ: แยกไฟ 5V ให้ ESP32 และเชื่อม GND ร่วมกัน</span>
                      </div>
                      <div className="p-4 bg-[#0b2938] overflow-x-auto">
                        <svg viewBox="0 0 780 245" className="w-full min-w-[600px] h-auto">
                          <rect x="24" y="88" width="135" height="68" rx="10" fill="#071f2b" stroke="#f59e0b" strokeWidth="2" />
                          <text x="91" y="118" fill="#fbbf24" fontSize="12" fontWeight="700" textAnchor="middle">แบต 3S 11.1V</text>
                          <text x="91" y="138" fill="#fda4af" fontSize="10" textAnchor="middle">2200mAh Li-ion</text>

                          <path d="M159,105 L215,105 L215,48 L265,48" fill="none" stroke="#ef4444" strokeWidth="3" />
                          <path d="M159,138 L215,138 L215,190 L265,190" fill="none" stroke="#f59e0b" strokeWidth="3" />

                          <rect x="265" y="20" width="165" height="60" rx="10" fill="#114b5f" stroke="#38bdf8" strokeWidth="2" />
                          <text x="347" y="47" fill="#fff" fontSize="12" fontWeight="700" textAnchor="middle">Dual ESC 30A (x2)</text>
                          <text x="347" y="65" fill="#bae6fd" fontSize="10" textAnchor="middle">คุมมอเตอร์ซ้าย / ขวา</text>

                          <rect x="265" y="160" width="165" height="60" rx="10" fill="#1e1b4b" stroke="#a78bfa" strokeWidth="2" />
                          <text x="347" y="187" fill="#fff" fontSize="12" fontWeight="700" textAnchor="middle">Buck Converter 5V</text>
                          <text x="347" y="205" fill="#c4b5fd" fontSize="10" textAnchor="middle">แปลงไฟนิ่ง 5V 3A</text>

                          <rect x="495" y="88" width="150" height="72" rx="10" fill="#134e4a" stroke="#2dd4bf" strokeWidth="2.5" />
                          <text x="570" y="120" fill="#fff" fontSize="13" fontWeight="700" textAnchor="middle">ESP32 (Wi-Fi)</text>
                          <text x="570" y="140" fill="#99f6e4" fontSize="10" textAnchor="middle">PWM + Web/MQTT</text>

                          <path d="M430,190 L570,190 L570,160" fill="none" stroke="#a78bfa" strokeWidth="2.5" />
                          <path d="M570,88 L570,50 L430,50" fill="none" stroke="#2dd4bf" strokeWidth="2.5" strokeDasharray="5 3" />
                          <text x="502" y="42" fill="#5eead4" fontSize="10" fontWeight="700" textAnchor="middle">PWM ซ้าย/ขวา</text>

                          <rect x="665" y="30" width="98" height="50" rx="8" fill="#071f2b" stroke="#38bdf8" strokeWidth="1.5" />
                          <text x="714" y="59" fill="#bae6fd" fontSize="11" fontWeight="700" textAnchor="middle">GPS NEO-6M</text>

                          <rect x="665" y="100" width="98" height="50" rx="8" fill="#071f2b" stroke="#10b981" strokeWidth="1.5" />
                          <text x="714" y="129" fill="#6ee7b7" fontSize="11" fontWeight="700" textAnchor="middle">DS18B20 น้ำ</text>

                          <rect x="665" y="170" width="98" height="50" rx="8" fill="#071f2b" stroke="#fbbf24" strokeWidth="1.5" />
                          <text x="714" y="199" fill="#fef08a" fontSize="11" fontWeight="700" textAnchor="middle">JSN-SR04T</text>

                          <line x1="645" y1="108" x2="665" y2="55" stroke="#38bdf8" strokeWidth="2" />
                          <line x1="645" y1="124" x2="665" y2="124" stroke="#10b981" strokeWidth="2" />
                          <line x1="645" y1="142" x2="665" y2="195" stroke="#fbbf24" strokeWidth="2" />
                        </svg>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                      <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
                        <span className="font-bold text-slate-800 text-sm flex items-center gap-2">
                          <Ruler className="w-4 h-4 text-teal-600" /> แบบแปลนตัดฟิวเจอร์บอร์ด &amp; มุมเพลา 15°
                        </span>
                        <span className="text-xs font-bold text-amber-600">
                          จุด CG: {cgMin}–{cgMax} ซม.
                        </span>
                      </div>
                      <div className="p-4 bg-[#0b2938] overflow-x-auto">
                        <svg viewBox="0 0 780 320" className="w-full min-w-[600px] h-auto">
                          <polygon
                            points="60,40 410,40 580,90 580,106 410,156 60,156"
                            fill="#114b5f"
                            stroke="#38bdf8"
                            strokeWidth="2.5"
                          />
                          <rect
                            x="160"
                            y="60"
                            width="230"
                            height="76"
                            rx="6"
                            fill="#071f2b"
                            stroke="#2dd4bf"
                            strokeDasharray="6 4"
                          />
                          <text x="275" y="103" fill="#99f6e4" fontSize="12" textAnchor="middle" fontWeight="600">
                            ช่องเซอร์วิส 10 x 22 ซม.
                          </text>
                          <line x1="230" y1="30" x2="230" y2="170" stroke="#fbbf24" strokeWidth="2" strokeDasharray="4 3" />
                          <text x="230" y="185" fill="#fbbf24" fontSize="11" textAnchor="middle" fontWeight="700">
                            จุด CG ({cgMin}–{cgMax} ซม.)
                          </text>
                          <text x="320" y="28" fill="#e2e8f0" fontSize="12" textAnchor="middle">
                            พื้นเรือ {activeProject.lengthCm} x 15 ซม. (หัวเรียว 2 ซม.)
                          </text>

                          <polygon
                            points="60,220 565,228 580,270 60,270"
                            fill="#134e4a"
                            stroke="#2dd4bf"
                            strokeWidth="2.5"
                          />
                          <line x1="270" y1="245" x2="100" y2="290" stroke="#fbbf24" strokeWidth="3.5" strokeLinecap="round" />
                          <text x="190" y="304" fill="#fbbf24" fontSize="11" fontWeight="700">
                            ปลอกเพลาเอียง 15° (อัดจาระบีขาว)
                          </text>
                          <rect x="44" y="240" width="10" height="50" rx="2" fill="#10b981" />
                          <text x="64" y="304" fill="#6ee7b7" fontSize="11">หางเสือ</text>
                        </svg>
                      </div>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                      <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
                        <span className="font-bold text-slate-800 text-sm flex items-center gap-2">
                          <Zap className="w-4 h-4 text-amber-500" /> ผังต่อสายไฟ (CH1 Servo / CH2 ESC)
                        </span>
                        <span className="text-xs font-bold text-rose-600">ระวังห้ามสลับขั้วแบต (+ / -)</span>
                      </div>
                      <div className="p-4 bg-[#0b2938] overflow-x-auto">
                        <svg viewBox="0 0 780 220" className="w-full min-w-[600px] h-auto">
                          <rect x="30" y="25" width="145" height="65" rx="10" fill="#071f2b" stroke="#f59e0b" strokeWidth="2" />
                          <text x="102" y="55" fill="#fbbf24" fontSize="12" fontWeight="700" textAnchor="middle">แบต 7.4V 2S</text>
                          <text x="102" y="74" fill="#fda4af" fontSize="10" textAnchor="middle">แดง(+) / ดำ(-)</text>

                          <line x1="175" y1="57" x2="290" y2="57" stroke="#ef4444" strokeWidth="3.5" />

                          <rect x="290" y="25" width="170" height="65" rx="10" fill="#114b5f" stroke="#38bdf8" strokeWidth="2" />
                          <text x="375" y="55" fill="#fff" fontSize="12" fontWeight="700" textAnchor="middle">ESC 20-30A</text>
                          <text x="375" y="74" fill="#bae6fd" fontSize="10" textAnchor="middle">BEC 5V ในตัว</text>

                          <line x1="460" y1="57" x2="575" y2="57" stroke="#38bdf8" strokeWidth="3.5" />

                          <rect x="575" y="25" width="155" height="65" rx="10" fill="#134e4a" stroke="#2dd4bf" strokeWidth="2" />
                          <text x="652" y="62" fill="#fff" fontSize="12" fontWeight="700" textAnchor="middle">มอเตอร์ DC 380</text>

                          <line x1="375" y1="90" x2="375" y2="140" stroke="#2dd4bf" strokeWidth="3" strokeDasharray="5 3" />
                          <text x="385" y="120" fill="#5eead4" fontSize="10" fontWeight="700">CH2</text>

                          <rect x="290" y="140" width="170" height="60" rx="10" fill="#071f2b" stroke="#10b981" strokeWidth="2" />
                          <text x="375" y="174" fill="#34d399" fontSize="12" fontWeight="700" textAnchor="middle">Receiver 2.4GHz</text>

                          <line x1="460" y1="170" x2="575" y2="170" stroke="#a78bfa" strokeWidth="3" strokeDasharray="5 3" />
                          <text x="517" y="162" fill="#c4b5fd" fontSize="10" fontWeight="700" textAnchor="middle">CH1</text>

                          <rect x="575" y="140" width="155" height="60" rx="10" fill="#1e1b4b" stroke="#a78bfa" strokeWidth="2" />
                          <text x="652" y="174" fill="#fff" fontSize="12" fontWeight="700" textAnchor="middle">เซอร์โว SG90</text>
                        </svg>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}
          </main>
        );
      })()}

      {/* MODAL: CREATE NEW PROJECT */}
      {isNewModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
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
                <label className="block text-xs font-bold text-slate-600 mb-1">ทรงท้องเรือ</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'flat-bottom', label: 'ท้องแบน' },
                    { id: 'v-hull', label: 'ตัว V' },
                    { id: 'catamaran', label: 'คาตามารัน' }
                  ].map((h) => (
                    <button
                      type="button"
                      key={h.id}
                      onClick={() => setNewForm({ ...newForm, hullType: h.id })}
                      className={`py-2 rounded-xl text-xs font-bold border cursor-pointer transition-all ${
                        newForm.hullType === h.id
                          ? 'bg-teal-50 border-teal-500 text-teal-800'
                          : 'bg-slate-50 border-slate-200 text-slate-600'
                      }`}
                    >
                      {h.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between text-xs">
                <span className="text-amber-800 font-semibold flex items-center gap-1.5">
                  <Compass className="w-4 h-4 text-amber-600" /> จุด CG อัตโนมัติ (30–35%):
                </span>
                <strong className="text-amber-900">
                  {(Number(newForm.lengthCm || 0) * 0.3).toFixed(1)}–{(Number(newForm.lengthCm || 0) * 0.35).toFixed(1)} ซม.
                </strong>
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
                  className="px-5 py-2 rounded-xl text-sm font-bold bg-[#0b2938] hover:bg-[#113f52] text-white cursor-pointer"
                >
                  สร้างโปรเจกต์
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: CONFIRM DELETE PROJECT */}
      {projectToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-2xl space-y-4 text-center">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-slate-900">ยืนยันการลบโปรเจกต์?</h3>
              <p className="text-sm text-slate-500 mt-1">
                คุณต้องการลบ <strong className="text-slate-800">&ldquo;{projectToDelete.name}&rdquo;</strong> ใช่หรือไม่? การกระทำนี้ไม่สามารถย้อนกลับได้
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

      {/* MODAL: SUPABASE DATABASE SETTINGS */}
      {isDbModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
            <div className="px-6 py-4 bg-[#0b2938] text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Database className="w-5 h-5 text-emerald-400" />
                <div>
                  <h3 className="font-bold text-sm sm:text-base">เชื่อมต่อฐานข้อมูล Supabase</h3>
                  <p className="text-[11px] text-teal-200">ซิงค์โปรเจกต์เรือข้ามเครื่องอัตโนมัติ (ฟรี)</p>
                </div>
              </div>
              <button
                onClick={() => setIsDbModalOpen(false)}
                className="p-1 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSupabaseConfig} className="p-6 space-y-4">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">
                    1. สร้างตารางใน Supabase (SQL Editor)
                  </span>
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
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    2. Project URL (จาก Settings &gt; API)
                  </label>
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
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    3. Project API Key (Publishable / anon key)
                  </label>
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

      {/* TOAST NOTIFICATION */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#0b2938] text-white px-4 py-2.5 rounded-full shadow-xl text-xs sm:text-sm font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-teal-400" />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}