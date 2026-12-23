export type OfficeCategory =
  | 'course'
  | 'scholarship'
  | 'dorm'
  | 'international'
  | 'health'
  | 'chinese';

export interface CampusOffice {
  id: string;
  category: OfficeCategory;
  name_zh: string;
  name_th: string;
  building: string;
  floor_room: string;
  hours: string;
  phone: string;
  ext?: string;
  tasks_zh: string[];
  tasks_th: string[];
  nav_query: string;
  related_scenario_id?: string;
  quick_phrases: {
    zh: string;
    th: string;
    pinyin: string;
    type: 'speak' | 'email';
  }[];
}

export const OFFICE_CATEGORY_META: Record<
  OfficeCategory,
  { label_zh: string; label_th: string }
> = {
  course: { label_zh: '課務註冊', label_th: 'ลงทะเบียน' },
  international: { label_zh: '境外輔導', label_th: 'ต่างชาติ' },
  scholarship: { label_zh: '獎學金', label_th: 'ทุนการศึกษา' },
  dorm: { label_zh: '宿舍生活', label_th: 'หอพัก' },
  health: { label_zh: '衛保健康', label_th: 'สุขภาพ' },
  chinese: { label_zh: '華語中心', label_th: 'ภาษาจีน' },
};

export const CAMPUS_OFFICES: CampusOffice[] = [
  {
    id: 'office-registration',
    category: 'course',
    name_zh: '課務與註冊組（聯合行政服務中心）',
    name_th: 'ฝ่ายทะเบียนและจัดตารางเรียน (ศูนย์บริการรวม)',
    building: '維澈樓',
    floor_room: '1F（校門右手邊、有星巴克那棟）',
    hours: '週一至週五 08:30–17:00',
    phone: '03-265-2025',
    ext: '2025',
    tasks_zh: ['加選課', '註冊', '在學證明', '成績單'],
    tasks_th: ['เพิ่ม/ถอนวิชา', 'ลงทะเบียน', 'ใบรับรองนักศึกษา', 'ทรานสคริปต์'],
    nav_query: '中原大學維澈樓 桃園市中壢區中北路200號',
    related_scenario_id: 'course-add-drop',
    quick_phrases: [
      {
        zh: '不好意思，我想申請在學證明和中文成績單。',
        th: 'ขอโทษครับ/ค่ะ ต้องการขอใบรับรองนักศึกษาและทรานสคริปต์ภาษาจีน',
        pinyin: 'bù hǎo yì si, wǒ xiǎng shēn qǐng zài xué zhèng míng hé zhōng wén chéng jì dān.',
        type: 'speak',
      },
      {
        zh: '主旨：詢問加退選課程｜老師/承辦人您好，我是新型專班學生，想詢問本學期加選流程，謝謝。',
        th: 'หัวข้อ: สอบถามการเพิ่มถอนวิชา (แม่แบบอีเมล)',
        pinyin: 'zhǔ zhǐ: xún wèn jiā tuì xuǎn kè chéng',
        type: 'email',
      },
    ],
  },
  {
    id: 'office-intl',
    category: 'international',
    name_zh: '境外學生輔導組（國際處）',
    name_th: 'ฝ่ายดูแลนักศึกษาต่างชาติ (OIA)',
    building: '維澈樓',
    floor_room: '7F（聯合服務櫃檯可先詢問）',
    hours: '週一至週五 08:30–17:00',
    phone: '03-265-1721',
    ext: '1721',
    tasks_zh: ['ARC 居留證', '健保加保', '工作許可證', '急難協助'],
    tasks_th: ['บัตร ARC', 'ประกันสุขภาพ NHI', 'ใบอนุญาตทำงาน', 'ความช่วยเหลือฉุกเฉิน'],
    nav_query: '中原大學維澈樓 桃園市中壢區中北路200號',
    related_scenario_id: 'arc-renewal',
    quick_phrases: [
      {
        zh: '不好意思，我想詢問居留證延期和工作許可怎麼申請。',
        th: 'ขอโทษครับ/ค่ะ อยากสอบถามวิธีต่ออายุ ARC และขอใบอนุญาตทำงาน',
        pinyin: 'bù hǎo yì si, wǒ xiǎng xún wèn jū liú zhèng yán qī hé gōng zuò xǔ kě zěn me shēn qǐng.',
        type: 'speak',
      },
    ],
  },
  {
    id: 'office-scholarship',
    category: 'scholarship',
    name_zh: '生活輔導與獎學金窗口',
    name_th: 'ฝ่ายทุนการศึกษาและสวัสดิการนักศึกษา',
    building: '維澈樓',
    floor_room: '5F（學務處）',
    hours: '週一至週五 08:30–17:00',
    phone: '03-265-2121',
    ext: '2121',
    tasks_zh: ['獎學金', '生活津貼', '請假', '學生平安保險'],
    tasks_th: ['ทุนการศึกษา', 'เบี้ยเลี้ยง', 'การลาเรียน', 'ประกันอุบัติเหตุนักศึกษา'],
    nav_query: '中原大學維澈樓 桃園市中壢區中北路200號',
    quick_phrases: [
      {
        zh: '請問新型專班的生活津貼什麼時候會匯入郵局帳戶？',
        th: 'เบี้ยเลี้ยงโครงการ INTACT จะโอนเข้าบัญชีไปรษณีย์เมื่อไหร่ครับ/ค่ะ',
        pinyin: 'qǐng wèn xīn xíng zhuān bān de shēng huó jīn tiē shén me shí hou huì huì rù yóu jú zhàng hù?',
        type: 'speak',
      },
    ],
  },
  {
    id: 'office-dorm',
    category: 'dorm',
    name_zh: '宿舍服務中心（良善／恩慈宿舍）',
    name_th: 'ศูนย์บริการหอพัก (เหลียงซ่าน / เอินฉือ)',
    building: '良善宿舍／恩慈宿舍',
    floor_room: '1F 管理櫃檯',
    hours: '依校方公告（緊急事項洽 24H 值班室）',
    phone: '03-265-2150',
    ext: '2150',
    tasks_zh: ['宿舍報修', '冷氣卡儲值', '門禁卡補辦', '包裹領取'],
    tasks_th: ['แจ้งซ่อมหอพัก', 'เติมเงินบัตรแอร์', 'ทำบัตรคีย์การ์ดใหม่', 'รับพัสดุ'],
    nav_query: '中原大學良善宿舍 桃園市中壢區大仁街82號',
    related_scenario_id: 'dorm-maintenance',
    quick_phrases: [
      {
        zh: '不好意思，我們房間的冷氣好像不冷，可以幫我們報修嗎？',
        th: 'ขอโทษครับ/ค่ะ แอร์ห้องเราไม่ค่อยเย็น ช่วยแจ้งซ่อมให้หน่อยได้ไหม',
        pinyin: 'bù hǎo yì si, wǒ men fáng jiān de lěng qì hǎo xiàng bù lěng, kě yǐ bāng wǒ men bào xiū ma?',
        type: 'speak',
      },
    ],
  },
  {
    id: 'office-health',
    category: 'health',
    name_zh: '衛生保健組（保健室）',
    name_th: 'หน่วยอนามัยและพยาบาล (ห้องพยาบาล)',
    building: '全人教育村北棟',
    floor_room: '1F',
    hours: '週一至週五 08:30–17:00',
    phone: '03-265-2161',
    ext: '2161',
    tasks_zh: ['新生體檢報告', '發燒不舒服', '外傷包紮', '診所資訊'],
    tasks_th: ['ส่งผลตรวจสุขภาพ', 'ไม่สบาย/มีไข้', 'ทำแผล', 'แนะนำคลินิกใกล้เคียง'],
    nav_query: '中原大學全人教育村 桃園市中壢區中北路200號',
    quick_phrases: [
      {
        zh: '不好意思，我有點發燒、喉嚨痛，我想借量體溫。',
        th: 'ขอโทษครับ/ค่ะ ฉันมีไข้นิดหน่อย เจ็บคอ ขอวัดไข้หน่อยได้ไหม',
        pinyin: 'bù hǎo yì si, wǒ yǒu diǎn fā shāo, hóu lóng tòng, wǒ xiǎng jiè liáng tǐ wēn.',
        type: 'speak',
      },
    ],
  },
  {
    id: 'office-counseling',
    category: 'health',
    name_zh: '諮商中心（心理支持）',
    name_th: 'ศูนย์ให้คำปรึกษาและดูแลสุขภาพจิต',
    building: '全人教育村南棟',
    floor_room: '4F（依校方公告預約）',
    hours: '週一至週五 08:30–17:00',
    phone: '03-265-2171',
    ext: '2171',
    tasks_zh: ['想家調適', '學業壓力', '人際困擾', '保密晤談'],
    tasks_th: ['คิดถึงบ้าน', 'เครียดเรื่องเรียน', 'ปัญหาเพื่อน/รูมเมท', 'ปรึกษาแบบเป็นความลับ'],
    nav_query: '中原大學全人教育村 桃園市中壢區中北路200號',
    quick_phrases: [
      {
        zh: '最近適應有點累，想預約一次聊聊。',
        th: 'ช่วงนี้ปรับตัวเหนื่อยนิดหน่อย อยากนัดคุยปรึกษาครับ/ค่ะ',
        pinyin: 'zuì jìn shì yìng yǒu diǎn lèi, xiǎng yù yuē yí cì liáo liao.',
        type: 'speak',
      },
    ],
  },
  {
    id: 'office-chinese',
    category: 'chinese',
    name_zh: '華語文教學中心',
    name_th: 'ศูนย์การสอนภาษาจีน (CLC)',
    building: '全人教育村',
    floor_room: '依校方公告教室與辦公室',
    hours: '週一至週五 08:30–17:00',
    phone: '03-265-1741',
    ext: '1741',
    tasks_zh: ['華語分班', 'TOCFL A2 輔導', '語言學伴'],
    tasks_th: ['วัดระดับภาษาจีน', 'ติวสอบ TOCFL A2', 'บัดดี้แลกเปลี่ยนภาษา'],
    nav_query: '中原大學全人教育村 桃園市中壢區中北路200號',
    related_scenario_id: 'convenience-store',
    quick_phrases: [
      {
        zh: '請問下一次 TOCFL A2 模擬測驗什麼時候報名？',
        th: 'สอบจำลอง TOCFL A2 รอบต่อไปเปิดสมัครเมื่อไหร่ครับ/ค่ะ',
        pinyin: 'qǐng wèn xià yí cì TOCFL A2 mó nǐ cè yàn shén me shí hou bào míng?',
        type: 'speak',
      },
    ],
  },
  {
    id: 'office-intact',
    category: 'international',
    name_zh: '中原大學校安中心（24H 緊急聯繫）',
    name_th: 'ศูนย์ความปลอดภัยมหาวิทยาลัย (ติดต่อฉุกเฉิน 24 ชม.)',
    building: '行政大樓／警衛室',
    floor_room: '1F（24 小時有人值班）',
    hours: '24 小時全年無休',
    phone: '03-265-2000',
    tasks_zh: ['夜間緊急協助', '交通意外', '遺失物通報'],
    tasks_th: ['ช่วยเหลือฉุกเฉินตอนกลางคืน', 'อุบัติเหตุ', 'แจ้งของหาย'],
    nav_query: '中原大學 桃園市中壢區中北路200號',
    quick_phrases: [
      {
        zh: '不好意思，我遇到緊急狀況，可以派教官來幫忙嗎？',
        th: 'ขอโทษครับ/ค่ะ มีเหตุฉุกเฉิน ช่วยส่งเจ้าหน้าที่มาช่วยหน่อยได้ไหม',
        pinyin: 'bù hǎo yì si, wǒ yù dào jǐn jí zhuàng kuàng, kě yǐ pài jiào guān lái bāng máng ma?',
        type: 'speak',
      },
    ],
  },
];
