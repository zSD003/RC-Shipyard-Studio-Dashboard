export const createStarterProject = () => ({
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
        { id: 't2', text: 'ซื้อฟิวเจอร์บอร์ด 5 มม. (A2), กาวร้อน, ซิลิโคนใสกันน้ำ และจาระบีขาว', completed: false },
      ],
    },
    {
      id: 'p2',
      title: 'รอบที่ 2: ขึ้นรูปตัวเรือ',
      duration: '~2–3 ชม. + พักแห้ง 4–6 ชม.',
      tasks: [
        { id: 't3', text: 'ร่างแบบและตัดชิ้นส่วน พื้นเรือ 45x15 ซม., กราบซ้าย-ขวา 46x6 ซม., แผ่นท้าย 15x6 ซม.', completed: false },
        { id: 't4', text: 'ยึดโครงสร้างด้วยกาวร้อนและยาแนวซิลิโคนใสกันน้ำด้านในทั้งหมด พักแห้ง 4–6 ชม.', completed: false },
      ],
    },
    {
      id: 'p3',
      title: 'รอบที่ 3: ลอยน้ำ & ติดตั้งกลไก',
      duration: '~2 ชม.',
      tasks: [
        { id: 't5', text: 'Float Test ลอยในกะละมังถ่วงน้ำหนัก 300 กรัม นาน 15 นาที เช็กรอยรั่ว', completed: false },
        { id: 't6', text: 'เจาะท้องเรือมุม 15° ยัดปลอกเพลา ยาซิลิโคนใน-นอก และอัดจาระบีขาวเต็มปลอก', completed: false },
        { id: 't7', text: 'ติดตั้งหางเสือ เซอร์โว SG90 และดัดลวดคันชักให้ขยับอิสระ', completed: false },
      ],
    },
    {
      id: 'p4',
      title: 'รอบที่ 4: เดินระบบไฟ & เทสต์บนบก',
      duration: '~1 ชม.',
      tasks: [
        { id: 't8', text: 'ยึดมอเตอร์ 380 ต่อข้อต่ออ่อนให้ได้แนวตรงกับเพลา', completed: false },
        { id: 't9', text: 'ต่อสายไฟ แบต -> ESC (ระวังสลับขั้ว) -> มอเตอร์ / เสียบ Servo CH1, ESC CH2', completed: false },
        { id: 't10', text: 'วางแบตหาจุด CG ห่างจากท้ายเรือ 13.5–15.5 ซม. และทำ Dry Run บนบก', completed: false },
      ],
    },
    {
      id: 'p5',
      title: 'รอบที่ 5: ปิดฝา & ลงน้ำจริง',
      duration: '~1 ชม.',
      tasks: [
        { id: 't11', text: 'ตัดดาดฟ้า เจาะช่องเซอร์วิส 10x22 ซม. และซีลขอบฝาด้วยโฟมยาง/เทปใส', completed: false },
        { id: 't12', text: 'ลงสระน้ำนิ่ง วิ่งความเร็วต่ำ 2 นาที ยกเช็กน้ำเข้า และจูนจุด CG', completed: false },
      ],
    },
  ],
  bom: [
    { id: 'b1', name: 'ฟิวเจอร์บอร์ด 5 มม. (A2) + กาวร้อน + ซิลิโคนใส + จาระบีขาว', category: 'โครงสร้าง', price: 110, bought: false, shopUrl: '', note: '' },
    { id: 'b2', name: 'มอเตอร์ DC 380 + เพลา 15 ซม. + ข้อต่ออ่อน + ใบจักร 3 แฉก', category: 'ขับเคลื่อน', price: 180, bought: false, shopUrl: '', note: '' },
    { id: 'b3', name: 'เซอร์โว SG90 + ชุดหางเสือพลาสติกและลวดคันชัก', category: 'ขับเคลื่อน', price: 90, bought: false, shopUrl: '', note: '' },
    { id: 'b4', name: 'Brushed ESC 20–30A (มี BEC 5V)', category: 'ระบบไฟ', price: 140, bought: false, shopUrl: '', note: '' },
    { id: 'b5', name: 'รีโมท 2.4GHz + Receiver (เช่น Dumborc X4)', category: 'ระบบไฟ', price: 280, bought: false, shopUrl: '', note: '' },
    { id: 'b6', name: 'แบต Li-ion 7.4V 2S + เครื่องชาร์จ', category: 'ระบบไฟ', price: 160, bought: false, shopUrl: '', note: '' },
  ],
  skills: [
    { id: 's1', title: 'การตัด-ดัดฟิวเจอร์บอร์ดและยาแนวซิลิโคนกันน้ำ 100%', learned: false },
    { id: 's2', title: 'การเจาะท้องเรือวางมุมปลอกเพลา 15 องศา และอัดจาระบีขาว', learned: false },
    { id: 's3', title: 'การต่อสายไฟ RC (CH1 Servo / CH2 ESC) และเช็กขั้วแบต', learned: false },
    { id: 's4', title: 'การหาและจูนจุดศูนย์ถ่วง (CG 30–35% = 13.5–15.5 ซม.)', learned: false },
  ],
  trials: [],
});

export const createIotBoatProject = () => ({
  id: 'proj-iot-usv-80',
  name: 'เรือสำรวจ IoT ขนาดกลาง (Smart USV 80 ซม.)',
  subtitle: 'เรือคาตามารันทุ่นคู่ ESP32 + GPS + เซนเซอร์',
  hullType: 'catamaran',
  hullLabel: 'คาตามารัน',
  lengthCm: 80,
  material: 'ท่อ PVC 3 นิ้ว + กล่องกันน้ำ IP65',
  budget: 2800,
  createdAt: Date.now(),
  phases: [
    {
      id: 'iot-p1',
      title: 'รอบที่ 1: จัดซื้อโครงสร้างและชุด IoT',
      duration: '~2 ชม.',
      tasks: [
        { id: 'iot-t1', text: 'เตรียมท่อ PVC 3 นิ้ว ยาว 80 ซม. (2 ท่อน), ฝาปิดหัว-ท้าย และแผ่นดาดฟ้า', completed: false },
        { id: 'iot-t2', text: 'สั่งซื้อ ESP32, กล่องกันน้ำ IP65, Dual ESC 30A, มอเตอร์คู่, Buck 5V 3A', completed: false },
        { id: 'iot-t3', text: 'สั่งซื้อเซนเซอร์ GPS NEO-6M, DS18B20 (วัดอุณหภูมิน้ำ), JSN-SR04T (กันชน)', completed: false },
      ],
    },
    {
      id: 'iot-p2',
      title: 'รอบที่ 2: ประกอบทุ่นคาตามารัน & ซีลกันน้ำ',
      duration: '~3 ชม.',
      tasks: [
        { id: 'iot-t4', text: 'อุดหัว-ท้ายทุ่น PVC ทากาวท่อประปา และยึดโครงดาดฟ้ากว้าง 35 ซม.', completed: false },
        { id: 'iot-t5', text: 'เจาะรูร้อยสายผ่าน Cable Gland กันน้ำบนกล่อง IP65 และทดสอบลอยน้ำรับน้ำหนัก 2 กก.', completed: false },
      ],
    },
    {
      id: 'iot-p3',
      title: 'รอบที่ 3: ติดตั้งมอเตอร์คู่ (Differential Thrust)',
      duration: '~2 ชม.',
      tasks: [
        { id: 'iot-t6', text: 'ยึดมอเตอร์ซ้าย-ขวาที่ท้ายทุ่นทั้งสองข้าง (เลี้ยวด้วยการเร่ง-เบาแต่ละข้าง)', completed: false },
      ],
    },
    {
      id: 'iot-p4',
      title: 'รอบที่ 4: เดินวงจร ESP32 & เขียนโค้ดควบคุม',
      duration: '~3 ชม.',
      tasks: [
        { id: 'iot-t7', text: 'ต่อแบต 3S ผ่าน Buck 5V เลี้ยง ESP32 และเชื่อม GND ร่วมกับ Dual ESC', completed: false },
        { id: 'iot-t8', text: 'เขียนโค้ดคุม PWM ซ้าย/ขวาผ่าน Wi-Fi Web Dashboard หรือ MQTT', completed: false },
      ],
    },
    {
      id: 'iot-p5',
      title: 'รอบที่ 5: ทดสอบลงน้ำจริง & เก็บค่าเซนเซอร์',
      duration: '~1.5 ชม.',
      tasks: [
        { id: 'iot-t9', text: 'ทดสอบวิ่งและรับค่าพิกัด GPS + อุณหภูมิน้ำแบบเรียลไทม์', completed: false },
      ],
    },
  ],
  bom: [
    { id: 'iot-b1', name: 'ท่อ PVC 3 นิ้ว + ข้อต่อ + ดาดฟ้า + กล่องกันน้ำ IP65 + Cable Gland', category: 'โครงสร้าง', price: 450, bought: false, shopUrl: '', note: '' },
    { id: 'iot-b2', name: 'ชุดมอเตอร์กันน้ำ + ใบจักรคู่ (ซ้าย-ขวา)', category: 'ขับเคลื่อน', price: 650, bought: false, shopUrl: '', note: '' },
    { id: 'iot-b3', name: 'Dual ESC 30A (2 ตัว) + Buck Converter 5V 3A', category: 'ระบบไฟ', price: 420, bought: false, shopUrl: '', note: '' },
    { id: 'iot-b4', name: 'บอร์ด ESP32 + GPS NEO-6M + DS18B20 + JSN-SR04T', category: 'ระบบไฟ', price: 680, bought: false, shopUrl: '', note: '' },
    { id: 'iot-b5', name: 'แบตเตอรี่ Li-ion 3S 11.1V 2200mAh + ที่ชาร์จ', category: 'ระบบไฟ', price: 600, bought: false, shopUrl: '', note: '' },
  ],
  skills: [
    { id: 'iot-s1', title: 'การออกแบบเรือคาตามารัน (Catamaran) และคำนวณแรงลอยตัว', learned: false },
    { id: 'iot-s2', title: 'การควบคุมเลี้ยวแบบ Differential Thrust ด้วย PWM บน ESP32', learned: false },
    { id: 'iot-s3', title: 'การแยกแหล่งจ่ายไฟ Buck 5V และต่อ Common Ground ป้องกันบอร์ดรีเซ็ต', learned: false },
    { id: 'iot-s4', title: 'การอ่านค่า GPS (NMEA) และส่งข้อมูลขึ้น Dashboard ผ่าน Wi-Fi / MQTT', learned: false },
  ],
  trials: [],
});

export const HULL_TEMPLATES = [
  {
    key: 'tpl-speedboat-45',
    name: 'Speedboat ท้องแบน V1 (45 ซม.)',
    subtitle: 'เหมาะกับมือใหม่ ต่อไว งบประหยัด วิ่งสระน้ำนิ่ง',
    hullType: 'flat-bottom',
    hullLabel: 'ท้องแบน',
    lengthCm: 45,
    budget: 1000,
    difficulty: 'ง่าย (มือใหม่)',
    material: 'ฟิวเจอร์บอร์ด 5 มม.',
    highlights: ['มอเตอร์ DC 380', 'ESC 20–30A', 'แบต 7.4V 2S'],
  },
  {
    key: 'tpl-vhull-60',
    name: 'V-Hull Racing Pro (60 ซม.)',
    subtitle: 'ตัดคลื่นได้ดี เลี้ยวคม เหมาะสำหรับทำความเร็วสูง',
    hullType: 'v-hull',
    hullLabel: 'ตัว V',
    lengthCm: 60,
    budget: 1800,
    difficulty: 'ปานกลาง',
    material: 'ไม้อัดบาง 3 มม. / พลาสวูด',
    highlights: ['Brushless 2212', 'ESC 40A Watercooled', 'แบต 11.1V 3S'],
  },
  {
    key: 'tpl-catamaran-80',
    name: 'Smart USV Catamaran (80 ซม.)',
    subtitle: 'ทุ่นคู่ทรงตัวสูง บรรทุกกล้อง/เซนเซอร์ ESP32 ได้นิ่ง',
    hullType: 'catamaran',
    hullLabel: 'คาตามารัน',
    lengthCm: 80,
    budget: 2800,
    difficulty: 'ขั้นกลาง–สูง',
    material: 'ท่อ PVC 3 นิ้ว + กล่องกันน้ำ IP65',
    highlights: ['Differential Thrust คู่', 'ESP32 + GPS', 'แบต 11.1V 3S'],
  },
  {
    key: 'tpl-airboat-50',
    name: 'Airboat ลุยน้ำตื้น (50 ซม.)',
    subtitle: 'ใช้ใบพัดอากาศด้านบน ไม่มีเพลาใต้น้ำ ลุยกอหญ้าได้',
    hullType: 'flat-bottom',
    hullLabel: 'ท้องแบน',
    lengthCm: 50,
    budget: 1400,
    difficulty: 'ง่าย–ปานกลาง',
    material: 'ฟิวเจอร์บอร์ด 5 มม. + แท่นมอเตอร์',
    highlights: ['Brushless 2212 + ใบพัด 6 นิ้ว', 'หางเสือลมคู่', 'แบต 11.1V 3S'],
  },
];

export const buildNewProjectTemplate = ({ name, lengthCm, budget, hullType, material, subtitle }) => {
  const hullLabels = {
    'flat-bottom': 'ท้องแบน',
    'v-hull': 'ตัว V',
    catamaran: 'คาตามารัน',
  };
  const len = Number(lengthCm) || 50;
  const cgMin = (len * 0.3).toFixed(1);
  const cgMax = (len * 0.35).toFixed(1);
  const id = `proj-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  return {
    id,
    name: name.trim(),
    subtitle: subtitle || `เรือ${hullLabels[hullType] || 'ท้องแบน'} ${len} ซม.`,
    hullType: hullType || 'flat-bottom',
    hullLabel: hullLabels[hullType] || 'ท้องแบน',
    lengthCm: len,
    material: material || (hullType === 'catamaran' ? 'ท่อ PVC + กล่องกันน้ำ IP65' : 'ฟิวเจอร์บอร์ด 5 มม.'),
    budget: Number(budget) || 1200,
    createdAt: Date.now(),
    phases: [
      {
        id: `${id}-p1`,
        title: 'รอบที่ 1: เตรียมของ',
        duration: '~1–2 ชม.',
        tasks: [
          { id: `${id}-t1`, text: 'สั่งซื้อชุดไฟ RC มอเตอร์ ESC รีโมท และแบต', completed: false },
          { id: `${id}-t2`, text: 'เตรียมวัสดุโครงสร้างและซิลิโคนกันน้ำ', completed: false },
        ],
      },
      {
        id: `${id}-p2`,
        title: 'รอบที่ 2: ขึ้นรูปตัวเรือ',
        duration: '~2–3 ชม.',
        tasks: [
          { id: `${id}-t3`, text: `ตัดโครงสร้างตัวเรือยาว ${len} ซม. และประกอบ`, completed: false },
          { id: `${id}-t4`, text: 'ยาแนวซิลิโคนกันน้ำ พักแห้ง 4–6 ชม.', completed: false },
        ],
      },
      {
        id: `${id}-p3`,
        title: 'รอบที่ 3: ลอยน้ำ & กลไก',
        duration: '~2 ชม.',
        tasks: [
          { id: `${id}-t5`, text: 'Float Test เช็กสมดุลและรอยรั่ว 15 นาที', completed: false },
          { id: `${id}-t6`, text: 'ติดตั้งเพลาใบจักร 15° อัดจาระบีขาว และหางเสือ', completed: false },
        ],
      },
      {
        id: `${id}-p4`,
        title: 'รอบที่ 4: ระบบไฟ & เทสต์บนบก',
        duration: '~1 ชม.',
        tasks: [
          { id: `${id}-t7`, text: `วางแบตที่จุด CG ${cgMin}–${cgMax} ซม. และทดสอบบนบก`, completed: false },
        ],
      },
      {
        id: `${id}-p5`,
        title: 'รอบที่ 5: ปิดฝา & ลงน้ำจริง',
        duration: '~1 ชม.',
        tasks: [
          { id: `${id}-t8`, text: 'ซีลฝาครอบกันน้ำและลงทดสอบในสระน้ำนิ่ง', completed: false },
        ],
      },
    ],
    bom: [
      { id: `${id}-b1`, name: 'วัสดุโครงสร้างหลัก + ซิลิโคนใส', category: 'โครงสร้าง', price: Math.round((Number(budget) || 1200) * 0.15), bought: false, shopUrl: '', note: '' },
      { id: `${id}-b2`, name: 'ชุดมอเตอร์ + เพลาใบจักร + หางเสือ', category: 'ขับเคลื่อน', price: Math.round((Number(budget) || 1200) * 0.3), bought: false, shopUrl: '', note: '' },
      { id: `${id}-b3`, name: 'ESC + รีโมท 2.4GHz + แบตเตอรี่', category: 'ระบบไฟ', price: Math.round((Number(budget) || 1200) * 0.55), bought: false, shopUrl: '', note: '' },
    ],
    skills: [
      { id: `${id}-s1`, title: `การขึ้นรูปและกันน้ำเรือทรง${hullLabels[hullType] || 'ท้องแบน'}`, learned: false },
      { id: `${id}-s2`, title: `การหาจุดศูนย์ถ่วง (CG ${cgMin}–${cgMax} ซม.)`, learned: false },
    ],
    trials: [],
  };
};

export const getStats = (proj) => {
  const allTasks = (proj.phases || []).flatMap((ph) => ph.tasks || []);
  const doneTasks = allTasks.filter((t) => t.completed).length;
  const progress = allTasks.length > 0 ? Math.round((doneTasks / allTasks.length) * 100) : 0;
  const bom = proj.bom || [];
  const missingItems = bom.filter((b) => !b.bought);
  const boughtItems = bom.filter((b) => b.bought);
  const missingCost = missingItems.reduce((sum, b) => sum + (Number(b.price) || 0), 0);
  const spentBudget = boughtItems.reduce((sum, b) => sum + (Number(b.price) || 0), 0);
  const plannedTotal = bom.reduce((sum, b) => sum + (Number(b.price) || 0), 0);
  const budget = Number(proj.budget) || 1;
  const budgetPercent = Math.round((spentBudget / budget) * 100);
  const skills = proj.skills || [];
  const learnedSkills = skills.filter((s) => s.learned).length;

  return {
    progress,
    doneTasks,
    totalTasks: allTasks.length,
    missingCount: missingItems.length,
    missingCost,
    spentBudget,
    plannedTotal,
    budgetPercent,
    learnedSkills,
    totalSkills: skills.length,
  };
};

export const calculateRcPower = ({ lengthCm, weightGrams, batteryCells, batteryMah, avgAmps }) => {
  const len = Number(lengthCm) || 50;
  const wt = Number(weightGrams) || 750;
  const mah = Number(batteryMah) || 2200;
  const amps = Math.max(1, Number(avgAmps) || 8);
  const cells = Number(batteryCells) || 2;

  const voltage = (cells * 3.7).toFixed(1);
  const recommendedEsc = Math.ceil((amps * 1.6) / 5) * 5;
  const runtimeMin = Math.round(((mah / 1000) * 0.8 / amps) * 60);
  const cgMin = (len * 0.3).toFixed(1);
  const cgMax = (len * 0.35).toFixed(1);
  const suggestedMotor = wt > 1400 ? '540/550 Brushed หรือ Brushless 2836' : wt > 900 ? '390 Brushed หรือ Brushless 2212' : '380 Brushed (7.4V)';

  return {
    voltage,
    recommendedEsc,
    runtimeMin,
    cgMin,
    cgMax,
    suggestedMotor,
  };
};
