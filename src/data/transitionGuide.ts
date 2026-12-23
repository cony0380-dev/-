export interface AdminChecklistItem {
  id: string;
  title_zh: string;
  title_th: string;
  offsetDays: number;
  isHardDeadline: boolean;
  summary_zh: string;
  summary_th: string;
  penalty_note_zh?: string;
  required_docs: { zh: string; th: string }[];
  related_office_query?: string;
}

export interface TransitStep {
  step: number;
  title_zh: string;
  title_th: string;
  detail_zh: string;
  detail_th: string;
  time_info?: string;
  warning_zh?: string;
}

export interface DietShieldCard {
  id: string;
  label_zh: string;
  label_th: string;
  speak_zh: string;
  pinyin: string;
  color: 'red' | 'amber' | 'green';
  hidden_traps_zh: string[];
  hidden_traps_th: string[];
}

export interface ScamQuizItem {
  id: string;
  scenario_zh: string;
  scenario_th: string;
  isScam: boolean;
  explanation_zh: string;
  explanation_th: string;
}

export interface SlangItem {
  term: string;
  pronunciation: string;
  meaning_zh: string;
  meaning_th: string;
  example_zh: string;
  usage_tag: 'line' | 'campus' | 'address_title';
}

export interface AppEcoItem {
  category_zh: string;
  category_th: string;
  examples: string[];
  when_to_install: 'pre' | 'post';
  signup_requirement: 'Email' | '台灣門號' | 'Email 或台灣門號';
  why_zh: string;
  why_th: string;
}

export interface DriverDestination {
  id: string;
  label_zh: string;
  label_th: string;
  address_zh: string;
  speak_zh: string;
}

export interface TransitQuizItem {
  id: string;
  question_zh: string;
  question_th: string;
  options: { id: string; text_zh: string; isCorrect: boolean }[];
  explanation_zh: string;
  explanation_th: string;
}

export interface LifeAvoidanceCard {
  id: string;
  title_zh: string;
  title_th: string;
  summary_zh: string;
  summary_th: string;
  tips_zh: string[];
}

export interface PackingItem {
  id: string;
  group: 'bring_from_th' | 'buy_in_tw';
  item_zh: string;
  item_th: string;
  note_zh?: string;
}

export interface IcebreakerTask {
  id: string;
  title_zh: string;
  title_th: string;
  sample_zh: string;
  sample_pinyin: string;
}

export interface DualCalendarEvent {
  month: string;
  title_zh: string;
  title_th: string;
  type: 'tw_holiday' | 'th_festival' | 'academic';
  note_zh: string;
}

export interface MoodLogEntry {
  date: string;
  score: 1 | 2 | 3 | 4 | 5;
}

export interface UserTransitionSettings {
  entry_date: string;
  dorm_address: string;
  checklist_done_ids: string[];
  icebreaker_done_ids: string[];
  packing_done_ids: string[];
  mood_logs: MoodLogEntry[];
}

export const IMMIGRATION_TAOYUAN_OFFICE = {
  name_zh: '內政部移民署桃園市服務站',
  name_th: 'สำนักงานตรวจคนเข้าเมือง เถาหยวน (NIA Taoyuan)',
  address_zh: '330 桃園市桃園區縣府路 106 號',
  phone: '03-331-0409',
  hours: '週一至週五 08:00–17:00（國定假日休）',
  nav_query: '內政部移民署桃園市服務站 桃園市桃園區縣府路106號',
};

export const OVERDUE_PENALTY_TIERS = [
  { range: '1–10 日', fine: 'NT$10,000' },
  { range: '11–30 日', fine: 'NT$20,000' },
  { range: '31–60 日', fine: 'NT$30,000' },
  { range: '61–90 日', fine: 'NT$40,000' },
  { range: '91 日以上', fine: 'NT$50,000' },
];

export const ADMIN_CHECKLIST_ITEMS: AdminChecklistItem[] = [
  {
    id: 'admin-arc-apply',
    title_zh: '外僑居留證（ARC）初次申請',
    title_th: 'ยื่นขอทำบัตรถิ่นที่อยู่ (ARC) ครั้งแรก',
    offsetDays: 30,
    isHardDeadline: true,
    summary_zh: '入境翌日起 30 日內提出申請；日後搬家或換宿舍變更地址同樣須於 30 日內辦理。',
    summary_th: 'ต้องยื่นภายใน 30 วันนับจากวันถัดจากวันเข้าไต้หวัน หากย้ายหอ/ที่อยู่ต้องแจ้งเปลี่ยนภายใน 30 วันเช่นกัน',
    penalty_note_zh: '未依限申請或變更地址處 NT$2,000–10,000 罰鍰。',
    required_docs: [
      { zh: '護照與居留簽證正本／影本', th: 'พาสปอร์ตและวีซ่าพำนัก (ตัวจริง/สำเนา)' },
      { zh: '註冊證明／在學證明', th: 'หนังสือรับรองสภาพนักศึกษา' },
      { zh: '2 吋白底證件照', th: 'รูปถ่ายพื้นหลังขาวขนาด 2 นิ้ว' },
      { zh: '住宿證明或租約', th: 'หลักฐานที่พักหรือสัญญาเช่า' },
    ],
    related_office_query: '境外學生輔導組',
  },
  {
    id: 'admin-health-check',
    title_zh: '新生入學健康檢查與報告繳交',
    title_th: 'ตรวจสุขภาพนักศึกษาใหม่และส่งผลตรวจ',
    offsetDays: 14,
    isHardDeadline: false,
    summary_zh: '依學校通知完成指定項目體檢，繳交至全人教育村北棟 1F 衛生保健組。',
    summary_th: 'ตรวจสุขภาพตามกำหนดของมหาวิทยาลัย และนำส่งที่หน่วยอนามัย (อาคารเหนือ ชั้น 1)',
    required_docs: [
      { zh: '居留或入學體檢表（含麻疹／德國麻疹紀錄）', th: 'แบบฟอร์มตรวจสุขภาพและประวัติวัคซีน' },
      { zh: '護照正本', th: 'พาสปอร์ตตัวจริง' },
    ],
    related_office_query: '衛生保健組',
  },
  {
    id: 'admin-post-office',
    title_zh: '郵局開戶（領獎學金／實習津貼用）',
    title_th: 'เปิดบัญชีไปรษณีย์ (สำหรับรับทุน/เบี้ยเลี้ยง)',
    offsetDays: 21,
    isHardDeadline: false,
    summary_zh: '必須本人親辦。提醒台灣有刻印章文化，開戶常需攜帶個人木頭印章。',
    summary_th: 'ต้องไปเปิดด้วยตนเองที่ไปรษณีย์ไต้หวัน และเตรียมตราประทับชื่อภาษาจีน (อินจาง)',
    required_docs: [
      { zh: '護照＋外僑居留證（ARC）', th: 'พาสปอร์ต + บัตร ARC' },
      { zh: '個人印章（台灣刻印店約 NT$50–100）', th: 'ตราประทับชื่อส่วนตัว (สั่งทำร้านใกล้ ม.)' },
      { zh: '學生證與最低存款（約 NT$100）', th: 'บัตรนักศึกษาและเงินฝากขั้นต่ำประมาณ NT$100' },
    ],
  },
  {
    id: 'admin-nhi-enroll',
    title_zh: '全民健保（NHI）滿 6 個月納保',
    title_th: 'เข้าร่วมประกันสุขภาพแห่งชาติไต้หวัน (NHI) ครบ 6 เดือน',
    offsetDays: 180,
    isHardDeadline: true,
    summary_zh: '在臺連續居留滿 6 個月（期間僅限出境 1 次且不逾 30 日，扣除後併計）後強制加保。',
    summary_th: 'พำนักต่อเนื่องครบ 6 เดือน (ออกนอกไต้หวันได้ 1 ครั้งไม่เกิน 30 วัน) ก่อนครบต้องมีประกันกลุ่มนักศึกษา',
    penalty_note_zh: '現行費率每月 NT$826（每學期預收 NT$4,956）；首次製卡免費、補發 NT$200。2024/12/23 起廢止出國停保／復保。',
    required_docs: [
      { zh: '有效外僑居留證（ARC）', th: 'บัตร ARC ที่ยังไม่หมดอายุ' },
      { zh: '2 吋證件照（申辦健保卡用）', th: 'รูปถ่าย 2 นิ้วสำหรับทำบัตร NHI' },
    ],
    related_office_query: '境外學生輔導組',
  },
  {
    id: 'admin-arc-move',
    title_zh: '日後搬家／換宿舍變更 ARC 地址',
    title_th: 'แจ้งเปลี่ยนที่อยู่บนบัตร ARC เมื่อย้ายหอ/บ้าน',
    offsetDays: 30,
    isHardDeadline: true,
    summary_zh: '每次搬離原登記宿舍或租屋處後 30 日內，務必上移民署線上系統更新地址。',
    summary_th: 'ทุกครั้งที่ย้ายหอพักหรือที่อยู่ ต้องอัปเดตที่อยู่ใหม่ภายใน 30 วันผ่านระบบออนไลน์',
    penalty_note_zh: '未依限辦理處 NT$2,000–10,000 罰鍰。',
    required_docs: [
      { zh: '新地址租約或宿舍證明', th: 'สัญญาเช่าใหม่หรือหนังสือรับรองหอพัก' },
      { zh: '原外僑居留證', th: 'บัตร ARC ใบเดิม' },
    ],
  },
];

export const TRANSIT_STEPS: TransitStep[] = [
  {
    step: 1,
    title_zh: '臺灣桃園國際機場（TPE）',
    title_th: 'สนามบินนานาชาติเถาหยวน (TPE)',
    detail_zh: '24 小時營運｜航站南路 9 號｜電話 03-306-2000。領行李出關後先辦台灣網卡並換小額台幣零錢，再依紫色指標往「機場捷運」。',
    detail_th: 'เปิด 24 ชม. หลังผ่าน ตม. แนะนำซื้อซิมและแลกเงินสดย่อย แล้วเดินตามป้ายสีม่วงไป "Airport MRT (機場捷運)"',
    time_info: '出關＋買網卡預估 45–60 分鐘',
  },
  {
    step: 2,
    title_zh: '搭乘機捷至 A22 老街溪站',
    title_th: 'นั่งรถไฟฟ้าสนามบินไปลงสถานี A22 เหลาเจียซี',
    detail_zh: '地址：320 桃園市中壢區中豐路 289 號｜電話 03-286-8789。兩出口皆有電梯；站外可轉桃園客運 118、120、171、1A、5081 或中壢客運 133A、133B。',
    detail_th: 'มีลิฟต์ทั้ง 2 ทางออก ต่อรถเมล์สาย 118, 120, 171, 1A, 5081, 133A, 133B หรือเรียกแท็กซี่ได้',
    time_info: '普通車 T1 約 34 分鐘 / T2 約 31 分鐘｜首班雙向 05:33｜末班往 A12 T1 23:50（約 00:22 抵 T2、00:23 抵 T1）、往 A1 23:03',
    warning_zh: '截至 2026 年底，A22 老街溪站仍為機捷終點站，A23 中壢車站尚未通車；班次請以桃捷官網最新公告為準。',
  },
  {
    step: 3,
    title_zh: '中壢車站／轉乘最後一段到校',
    title_th: 'สถานีจงลี่ / ต่อรถช่วงสุดท้ายเข้ามหาวิทยาลัย',
    detail_zh: '中壢車站地址：32041 桃園市中壢區中和路 139 號｜電話 03-422-3235。從 A22 或中壢車站搭計程車／公車直達中原大學或宿舍。',
    detail_th: 'จากสถานี A22 หรือสถานีรถไฟจงลี่ นั่งแท็กซี่หรือรถเมล์ต่อไปที่ ม.จงหยวน หรือหอพัก',
    time_info: '計程車約 10–15 分鐘',
  },
];

export const DRIVER_DESTINATIONS: DriverDestination[] = [
  {
    id: 'dest-cycu',
    label_zh: '中原大學',
    label_th: 'มหาวิทยาลัยจงหยวน (ประตูหลัก)',
    address_zh: '桃園市中壢區中北路 200 號（中原大學）',
    speak_zh: '不好意思，請載我到中原大學，中北路兩百號，請問可以刷卡嗎？',
  },
  {
    id: 'dest-liangshan',
    label_zh: '良善宿舍',
    label_th: 'หอพักเหลียงซ่าน (Liangshan Dorm)',
    address_zh: '桃園市中壢區大仁街 82 號（良善宿舍）',
    speak_zh: '不好意思，請載我到良善宿舍，大仁街八十二號，請問可以刷卡嗎？',
  },
  {
    id: 'dest-enci',
    label_zh: '恩慈宿舍',
    label_th: 'หอพักเอินฉือ (Enci Dorm)',
    address_zh: '桃園市中壢區大仁二街 35 號（恩慈宿舍）',
    speak_zh: '不好意思，請載我到恩慈宿舍，大仁二街三十五號，請問可以刷卡嗎？',
  },
];

export const TRANSIT_RULES_QUIZ: TransitQuizItem[] = [
  {
    id: 'tr-1',
    question_zh: '在桃園／中壢搭公車，什麼時候要刷悠遊卡？',
    question_th: 'ขึ้นรถเมล์ในไต้หวันต้องแตะบัตร EasyCard ตอนไหน?',
    options: [
      { id: 'a', text_zh: '上車和下車都要各刷一次', isCorrect: true },
      { id: 'b', text_zh: '只有上車刷一次', isCorrect: false },
      { id: 'c', text_zh: '司機喊停再付零錢就好', isCorrect: false },
    ],
    explanation_zh: '台灣多數市區公車採「上下車皆刷卡」，忘記刷下車可能會被鎖卡，下次搭車記得補解鎖。',
    explanation_th: 'รถเมล์ส่วนใหญ่ต้องแตะทั้งตอนขึ้นและลง หากลืมแตะตอนลงบัตรอาจถูกล็อกได้',
  },
  {
    id: 'tr-2',
    question_zh: '進入捷運黃線內與車廂中，哪件事絕對會被罰錢？',
    question_th: 'หลังเข้าเขตเส้นเหลืองในสถานีรถไฟฟ้า MRT ห้ามทำอะไร?',
    options: [
      { id: 'a', text_zh: '看手機回 LINE 訊息', isCorrect: false },
      { id: 'b', text_zh: '吃東西、喝飲料或喝水', isCorrect: true },
      { id: 'c', text_zh: '戴耳機聽音樂', isCorrect: false },
    ],
    explanation_zh: '台灣捷運全區禁食、禁喝水、禁嚼口香糖，違規最高可罰 NT$7,500。',
    explanation_th: 'ห้ามรับประทานอาหาร ดื่มเครื่องดื่มหรือน้ำเปล่าในเขต MRT เด็ดขาด โทษปรับสูงสุด NT$7,500',
  },
  {
    id: 'tr-3',
    question_zh: '剛拿到學生證前，如何買到學生身分的悠遊卡？',
    question_th: 'วิธีใช้บัตร EasyCard สำหรับนักศึกษาทำอย่างไร?',
    options: [
      { id: 'a', text_zh: '超商買一般卡後先用，拿到學生證再依學校規定記名／綁定學生卡', isCorrect: true },
      { id: 'b', text_zh: '在機場給海關蓋章就能免費搭車', isCorrect: false },
      { id: 'c', text_zh: '只要會說泰文就自動打折', isCorrect: false },
    ],
    explanation_zh: '超商（7-11／全家）可先買普通悠遊卡搭車；中原學生證通常具備悠遊卡功能，記名後更有保障。',
    explanation_th: 'ซื้อบัตรธรรมดาที่ร้านสะดวกซื้อใช้ก่อนได้ แล้วค่อยใช้บัตรนักศึกษาที่ผูกระบบภายหลัง',
  },
];

export const DIET_SHIELD_CARDS: DietShieldCard[] = [
  {
    id: 'diet-no-pork',
    label_zh: '不吃豬肉',
    label_th: 'ไม่ทานหมู',
    speak_zh: '不好意思，我不吃豬肉，也不加豬油或肉燥，謝謝。',
    pinyin: 'bù hǎo yì si, wǒ bù chī zhū ròu, yě bù jiā zhū yóu huò ròu zào, xiè xie.',
    color: 'red',
    hidden_traps_zh: ['肉燥／滷肉汁', '豬油拌飯／拌青菜', '豚骨／大骨高湯', '肉鬆／貢丸／火腿'],
    hidden_traps_th: ['น้ำซอสหมูสับพะโล้ (โร่วเจ้า)', 'น้ำมันหมูผัดผัก', 'น้ำซุปกระดูกหมู', 'หมูหยอง / ลูกชิ้นหมู / แฮม'],
  },
  {
    id: 'diet-no-beef',
    label_zh: '不吃牛肉',
    label_th: 'ไม่ทานเนื้อวัว',
    speak_zh: '不好意思，我不吃牛肉，湯也不能用牛骨熬的，謝謝。',
    pinyin: 'bù hǎo yì si, wǒ bù chī niú ròu, tāng yě bù néng yòng niú gǔ áo de, xiè xie.',
    color: 'red',
    hidden_traps_zh: ['牛骨高湯（部分紅燒麵店）', '沙茶醬（留意成分）', '牛肉乾／牛肉丸'],
    hidden_traps_th: ['น้ำซุปกระดูกวัว', 'ซอสซาฉาบางยี่ห้อ', 'เนื้อแดดเดียว / ลูกชิ้นเนื้อ'],
  },
  {
    id: 'diet-vegan',
    label_zh: '吃全素（無蛋奶五辛）',
    label_th: 'ทานเจ (ไม่ทานเนื้อ นม ไข่ และผักกลิ่นฉุน)',
    speak_zh: '不好意思，我吃全素，不吃肉、蛋、奶，也不加蔥蒜洋蔥。',
    pinyin: 'bù hǎo yì si, wǒ chī quán sù, bù chī ròu, dàn, nǎi, yě bù jiā cōng suàn yáng cōng.',
    color: 'green',
    hidden_traps_zh: ['台灣素食店常分「全素／奶蛋素／五辛素」', '雞排醃料或湯底含蒜粉', '柴魚高湯（含魚成分）'],
    hidden_traps_th: ['ร้านมังสวิรัติไต้หวันแบ่งหลายแบบ ต้องระบุชัด', 'ผงหมักไก่ทอดอาจมีผงกระเทียม', 'น้ำซุปปลาโอ (คัตสึโอะ)'],
  },
  {
    id: 'diet-five-pungent',
    label_zh: '五辛素差異提醒',
    label_th: 'ข้อควรรู้เรื่องผักฉุน 5 ชนิด (อู่ซินซู่)',
    speak_zh: '請問這個素食有加蔥、蒜、洋蔥或韭菜嗎？',
    pinyin: 'qǐng wèn zhè ge sù shí yǒu jiā cōng, suàn, yáng cōng huò jiǔ cài ma?',
    color: 'amber',
    hidden_traps_zh: ['蔥、蒜、韭、蕗蕎、興渠（洋蔥常被歸類五辛）', '「素」字招牌不等於無蔥蒜，點餐前先問'],
    hidden_traps_th: ['ต้นหอม กระเทียม กุยช่าย หอมใหญ่ จัดอยู่ในกลุ่มผักฉุน', 'ป้ายมังสวิรัติบางร้านยังใส่กระเทียม/ต้นหอม'],
  },
  {
    id: 'diet-no-cilantro',
    label_zh: '不要香菜',
    label_th: 'ไม่ใส่ผักชี',
    speak_zh: '不好意思，這碗不要加香菜，謝謝！',
    pinyin: 'bù hǎo yì si, zhè wǎn bù yào jiā xiāng cài, xiè xie!',
    color: 'amber',
    hidden_traps_zh: ['大腸麵線', '豬血糕', '潤餅／刈包', '碗粿與貢丸湯'],
    hidden_traps_th: ['หมี่เส้นไส้หมู', 'ขนมเลือดหมู', 'เปาะเปี๊ยะไต้หวัน / กวาเปา', 'ซุปลูกชิ้น'],
  },
  {
    id: 'diet-no-spicy',
    label_zh: '不要辣',
    label_th: 'ไม่เผ็ด',
    speak_zh: '不好意思，這份不要辣，完全不辣，謝謝。',
    pinyin: 'bù hǎo yì si, zhè fèn bù yào là, wán quán bù là, xiè xie.',
    color: 'green',
    hidden_traps_zh: ['胡椒鹽（鹹酥雞常加辣粉，記得說「胡椒不要辣」）', '滷味與麻辣燙湯頭'],
    hidden_traps_th: ['ผงพริกไทยเกลือบางร้านผสมผงพริก', 'ซุปหลู่เว่ย / หม่าล่า'],
  },
];

export const LIFE_AVOIDANCE_CARDS: LifeAvoidanceCard[] = [
  {
    id: 'life-trash',
    title_zh: '追垃圾車與資源回收',
    title_th: 'การทิ้งขยะและแยกขยะรีไซเคิล',
    summary_zh: '台灣多半沒有街邊大垃圾桶，要聽音樂「追垃圾車」或丟進宿舍指定集中區。',
    summary_th: 'ไต้หวันมักไม่มีถังขยะริมทาง ต้องนำขยะไปทิ้งรถขยะหรือจุดรวมขยะของหอพัก',
    tips_zh: ['飲料紙杯要先沖水，杯蓋、吸管與紙杯分開丟', '廚餘（生／熟）與一般垃圾分開', '違規亂丟垃圾最高可罰 NT$6,000'],
  },
  {
    id: 'life-checkout',
    title_zh: '結帳必聽三問：統編／載具／袋子',
    title_th: '3 คำถามยอดฮิตตอนจ่ายเงิน',
    summary_zh: '超商與餐廳結帳時店員講很快，學會直接簡短回答就不會尷尬。',
    summary_th: 'พนักงานมักถามเร็ว ๆ ตอบสั้น ๆ ตามนี้ได้เลย',
    tips_zh: ['「要統編嗎？」→ 不需要就說「不用，謝謝」', '「要載具嗎？」→ 有手機條碼就給掃，沒有就說「印出來」', '「要袋子嗎？」→ 塑膠袋需加購（約 NT$1–2），自備環保袋最省'],
  },
  {
    id: 'life-traffic',
    title_zh: '兩段式左轉與路口禮讓行人',
    title_th: 'ความปลอดภัยบนท้องถนนและทางม้าลาย',
    summary_zh: '機車在多數大路口需「待轉」兩段式左轉；汽車／機車也必須禮讓斑馬線行人。',
    summary_th: 'มอเตอร์ไซค์มักต้องรอเลี้ยวซ้าย 2 จังหวะ และต้องระวังรถเลี้ยวตรงทางม้าลาย',
    tips_zh: ['過馬路走綠燈斑馬線，勿邊看手機邊過', '未依規定戴安全帽或違規轉彎會被開罰'],
  },
  {
    id: 'life-roommate',
    title_zh: '台灣宿舍與室友同住公約',
    title_th: 'มารยาทการอยู่ร่วมกับรูมเมทไต้หวัน',
    summary_zh: '先說清楚生活習慣，可以減少大部分 *Kreng jai* 的內心壓力。',
    summary_th: 'ตกลงกติกาตั้งแต่แรกช่วยให้สบายใจทั้งสองฝ่าย',
    tips_zh: ['冷氣卡儲值與電費平分方式先講好', '深夜（通常 23:00 後）戴耳機、關大燈或用桌燈', '共用冰箱記得貼名字與日期，避免誤拿'],
  },
];

export const PACKING_CHECKLIST: PackingItem[] = [
  { id: 'pack-1', group: 'bring_from_th', item_zh: '護照、錄取通知、簽證影本與電子備份', item_th: 'พาสปอร์ต จดหมายตอบรับ และสำเนาวีซ่า' },
  { id: 'pack-2', group: 'bring_from_th', item_zh: '個人常備藥（腸胃／過敏／止痛）', item_th: 'ยาประจำตัว' },
  { id: 'pack-3', group: 'bring_from_th', item_zh: '家鄉味醬料或少量喜歡零食（不可帶肉類！）', item_th: 'น้ำพริก/ขนมแห้งที่ไม่มีส่วนผสมของเนื้อสัตว์' },
  { id: 'pack-4', group: 'bring_from_th', item_zh: '2 吋白底證件照（至少 4–6 張）', item_th: 'รูปถ่ายพื้นหลังขาว 2 นิ้ว (4–6 รูป)' },
  { id: 'pack-5', group: 'buy_in_tw', item_zh: '冬季防風防水外套與發熱衣（桃園冬天濕冷風大）', item_th: 'เสื้อกันลม/กันฝนและเสื้อฮีทเทค (เถาหยวนหนาวชื้นและลมแรง)' },
  { id: 'pack-6', group: 'buy_in_tw', item_zh: '折疊雨傘與防滑鞋（北部常下雨）', item_th: 'ร่มพับและรองเท้ากันลื่น' },
  { id: 'pack-7', group: 'buy_in_tw', item_zh: '吹風機／電器（泰國 220V ≠ 台灣 110V，落地買最安全）', item_th: 'ไดร์เป่าผม (ไฟไทย 220V ต่างจากไต้หวัน 110V แนะนำซื้อที่ไต้หวัน)' },
  { id: 'pack-8', group: 'buy_in_tw', item_zh: '台灣木頭印章（郵局開戶使用）', item_th: 'ตราประทับชื่อ (ทำที่ร้านในไต้หวันสำหรับเปิดบัญชี)' },
];

export const THAI_TRADE_OFFICE = {
  name_zh: '泰國貿易經濟辦事處（臺北）',
  name_th: 'สำนักงานการค้าและเศรษฐกิจไทย (ไทเป)',
  address_zh: '10666 臺北市大安區市民大道三段 206 號 1 樓',
  phone: '02-2775-2211',
  citizen_ext: '公民服務分機 110–119',
  email: 'tteo.service@gmail.com',
  hours: '週一至週五 09:00–12:00、14:00–17:00',
};

export const SCAM_QUIZ_ITEMS: ScamQuizItem[] = [
  {
    id: 'scam-1',
    scenario_zh: '接到自稱「海關／包裹公司」來電，說你寄違禁品要匯款到安全帳戶才不會被驅逐出境。',
    scenario_th: 'มีสายโทรเข้าอ้างเป็น "ศุลกากร/บริษัทขนส่ง" บอกว่าพัสดุมีของผิดกฎหมาย ต้องโอนเงินเข้าบัญชีปลอดภัยไม่อย่างนั้นจะถูกส่งกลับ',
    isScam: true,
    explanation_zh: '典型假檢警／假海關詐騙！海關與警察絕不會叫你透過電話或 ATM 匯款解除監管。請立刻掛斷並撥 165 查證。',
    explanation_th: 'เป็นการหลอกลวงแน่นอน! เจ้าหน้าที่ไม่เคยสั่งให้โอนเงินทางโทรศัพท์ ให้วางสายและโทร 165 ตรวจสอบทันที',
  },
  {
    id: 'scam-2',
    scenario_zh: 'LINE 群組有人徵「輕鬆高薪兼職」，只要幫忙去超商提款或代收轉帳就能拿 5,000 元佣金。',
    scenario_th: 'มีคนโพสต์ใน LINE หางานพาร์ทไทม์รายได้ดี แค่ช่วยกดเงินสดหรือรับโอนเงินแล้วโอนต่อ จะได้ค่าคอม 5,000 หยวน',
    isScam: true,
    explanation_zh: '這是「車手」詐騙！幫陌生人提款或轉帳會涉及刑事犯罪、凍結帳戶甚至被判刑與遣返。',
    explanation_th: 'นี่คือการหลอกให้เป็น "บัญชีม้า/คนกดเงิน" ผิดกฎหมายอาญาในไต้หวัน เสี่ยงถูกจำคุกและเนรเทศ',
  },
  {
    id: 'scam-3',
    scenario_zh: '網友說「私下換匯率更好」，請你把銀行存摺與提款卡先借他放款幾天，還會給手續費。',
    scenario_th: 'คนรู้จักออนไลน์ชวนแลกเงินนอกระบบ และขอยืมสมุดบัญชีกับบัตร ATM ของเราไปรับเงิน โดยจะให้ค่าตอบแทน',
    isScam: true,
    explanation_zh: '出借存摺、提款卡或密碼給任何人（就算給朋友），都會變成洗錢人頭帳戶！換匯請透過合法銀行或持照管道。',
    explanation_th: 'การให้ยืมสมุดบัญชีหรือบัตร ATM ถือเป็นความผิดร้ายแรงฐานฟอกเงิน ห้ามทำเด็ดขาด',
  },
];

export const SLANG_ITEMS: SlangItem[] = [
  { term: '++', pronunciation: 'jiā jiā', meaning_zh: '算我一份／我也要參加', meaning_th: 'เอาด้วยคน / ขอไปด้วย', example_zh: '晚上吃滷味誰要跟？我 ++！', usage_tag: 'line' },
  { term: 'XD', pronunciation: 'xiào sǐ', meaning_zh: '笑臉符號（大笑、好笑）', meaning_th: 'ขำมาก (อีโมติคอนหน้ายิ้มเอียง)', example_zh: '今天老師點名我剛好睡過頭 XD', usage_tag: 'line' },
  { term: 'QQ', pronunciation: 'kū kū', meaning_zh: '哭臉符號（難過、好慘）', meaning_th: 'ร้องไห้ / เศร้าจัง', example_zh: '這週期中考爆掉了 QQ', usage_tag: 'line' },
  { term: '歐趴', pronunciation: 'ōu pā', meaning_zh: 'All Pass，全部科目都及格', meaning_th: 'สอบผ่านทุกวิชา (All Pass)', example_zh: '祝大家期末全部歐趴！', usage_tag: 'campus' },
  { term: '翹課', pronunciation: 'qiào kè', meaning_zh: '沒請假故意不去上課', meaning_th: 'โดดเรียน', example_zh: '早八的課我真的不敢翹課。', usage_tag: 'campus' },
  { term: '點名', pronunciation: 'diǎn míng', meaning_zh: '老師確認出席紀錄', meaning_th: 'เช็กชื่อเข้าเรียน', example_zh: '這堂課每週都會點名喔！', usage_tag: 'campus' },
  { term: '期中／期末', pronunciation: 'qī zhōng / qī mò', meaning_zh: '期中考週／期末考週', meaning_th: 'สอบกลางภาค / สอบปลายภาค', example_zh: '下週就是期中，圖書館爆滿。', usage_tag: 'campus' },
  { term: '吃土', pronunciation: 'chī tǔ', meaning_zh: '月底沒錢了、荷包見底', meaning_th: 'ช็อตเงิน / กินแกลบปลายเดือน', example_zh: '買完冬衣這禮拜要吃土了。', usage_tag: 'campus' },
  { term: '學長／學姊', pronunciation: 'xué zhǎng / xué jiě', meaning_zh: '同系或同校較高年級的男生／女生（相當於 พี่）', meaning_th: 'รุ่นพี่ชาย / รุ่นพี่หญิง (ใช้แทน พี่)', example_zh: '學姊，請問這份實驗報告怎麼寫？', usage_tag: 'address_title' },
  { term: '老師／教授', pronunciation: 'lǎo shī / jiào shòu', meaning_zh: '對大學授課教師的禮貌稱呼（避免直接叫名字）', meaning_th: 'อาจารย์ (ใช้เรียกครู/อาจารย์อย่างสุภาพ)', example_zh: '老師好，請問下週需要分組報告嗎？', usage_tag: 'address_title' },
];

export const ICEBREAKER_TASKS: IcebreakerTask[] = [
  {
    id: 'ice-1',
    title_zh: '請室友推薦一家附近便當店',
    title_th: 'ชวนรูมเมทแนะนำร้านข้าวกล่องอร่อยแถวมหาวิทยาลัย',
    sample_zh: '欸，你平常都在學校附近吃哪家便當？可以推薦一下嗎？',
    sample_pinyin: 'ēi, nǐ píng cháng dōu zài xué xiào fù jìn chī nǎ jiā biàn dāng?',
  },
  {
    id: 'ice-2',
    title_zh: '用中文跟學伴介紹一種泰國零食',
    title_th: 'แนะนำขนมไทย 1 อย่างให้บัดดี้ไต้หวันเป็นภาษาจีน',
    sample_zh: '這是泰國很有名的零食，有點鹹鹹辣辣的，要不要吃吃看？',
    sample_pinyin: 'zhè shì tài guó hěn yǒu míng de líng shí, yào bù yào chī chī kàn?',
  },
  {
    id: 'ice-3',
    title_zh: '對警衛或宿舍叔叔說早安／辛苦了',
    title_th: 'ทักทาย รปภ. หรือลุงหอพักว่าอรุณสวัสดิ์/เหนื่อยหน่อยนะครับ',
    sample_zh: '早安！謝謝，辛苦了！',
    sample_pinyin: 'zǎo ān! xiè xie, xīn kǔ le!',
  },
  {
    id: 'ice-4',
    title_zh: '在系上 LINE 群組問一次小問題',
    title_th: 'ลองถามคำถามสั้น ๆ ในกลุ่ม LINE ของภาควิชา',
    sample_zh: '不好意思，請問明天的作業是交紙本還是上傳電子檔？謝謝！',
    sample_pinyin: 'bù hǎo yì si, qǐng wèn míng tiān de zuò yè zěn me jiāo?',
  },
  {
    id: 'ice-5',
    title_zh: '找一位同學一起去學校附近的夜市逛逛',
    title_th: 'ชวนเพื่อน 1 คนไปเดินตลาดกลางคืนแถวมหาวิทยาลัย',
    sample_zh: '這週五晚上有空嗎？要不要一起去中原夜市？',
    sample_pinyin: 'zhè zhōu wǔ wǎn shàng yǒu kòng ma? yào bù yào yì qǐ qù zhōng yuán yè shì?',
  },
];

export const DUAL_CALENDAR_EVENTS: DualCalendarEvent[] = [
  { month: '1–2 月', title_zh: '寒假＆農曆春節連假', title_th: 'ปิดเทอมหนาว & ตรุษจีน', type: 'tw_holiday', note_zh: '除夕到初三校外小吃店多半休息，建議提前備好乾糧。' },
  { month: '4 月', title_zh: '清明連假 ＆ 泰國潑水節（Songkran）', title_th: 'วันเช็งเม้ง & วันสงกรานต์ไทย', type: 'th_festival', note_zh: '台灣期中考通常在 4 月中，思鄉時可多跟家人視訊。' },
  { month: '5–6 月', title_zh: '端午節連假 ＆ 期末考週', title_th: 'เทศกาลไหว้บ๊ะจ่าง & สอบปลายภาค', type: 'academic', note_zh: '留意佛日（วันพระ）素食需求，可參考飲食護盾卡。' },
  { month: '9 月', title_zh: '開學週 ＆ 中秋節烤肉', title_th: 'เปิดเทอม & เทศกาลไหว้พระจันทร์', type: 'tw_holiday', note_zh: '台灣大學生超愛中秋節揪團烤肉，是很好的破冰機會！' },
  { month: '10–11 月', title_zh: '國慶連假 ＆ 期中考週', title_th: 'วันชาติไต้หวัน & สอบกลางภาค', type: 'academic', note_zh: '開始轉涼起風，記得準備防風外套。' },
];

export const APP_ECOSYSTEM_ITEMS: AppEcoItem[] = [
  {
    category_zh: '大眾運輸與叫車',
    category_th: 'ขนส่งสาธารณะและเรียกแท็กซี่',
    examples: ['即時公車動態 App', '台鐵／高鐵訂票 App', '合法計程車叫車平台', 'Maps 地圖導航'],
    when_to_install: 'pre',
    signup_requirement: 'Email 或台灣門號',
    why_zh: '落地即可查機捷、公車即時到站時間，搭車叫車留有行程紀錄更安全。',
    why_th: 'เช็กเวลารถเมล์/รถไฟแบบเรียลไทม์ และมีประวัติการเดินทางเมื่อเรียกแท็กซี่',
  },
  {
    category_zh: '餐飲外送',
    category_th: 'สั่งอาหารเดลิเวอรี',
    examples: ['主流外送平台（2 家常見服務）'],
    when_to_install: 'post',
    signup_requirement: '台灣門號',
    why_zh: '暴雨天、生病或期末考週不用出門也能叫餐，也可先確認菜單有無含豬／牛。',
    why_th: 'สะดวกมากช่วงฝนตก ไม่สบาย หรือช่วงสอบ ช่วยเช็กเมนูล่วงหน้าได้',
  },
  {
    category_zh: '行動支付與發票載具',
    category_th: 'จ่ายเงินมือถือและบาร์โค้ดใบเสร็จ (Invoice)',
    examples: ['常見行動支付錢包', '電子發票手機條碼載具 App', '網銀／郵局 App'],
    when_to_install: 'post',
    signup_requirement: '台灣門號',
    why_zh: '超商夜市普遍支援掃碼付款，綁定發票載具還能自動對獎（台灣發票可中現金獎！）。',
    why_th: 'จ่ายสะดวกและผูกใบเสร็จชิงโชคอัตโนมัติ (ใบเสร็จไต้หวันลุ้นรางวัลเงินสดได้)',
  },
  {
    category_zh: '大學校務與通訊',
    category_th: 'ระบบมหาวิทยาลัยและการสื่อสาร',
    examples: ['LINE（系上／班級／社團必備）', '學校行動校務 App（課表／成績／請假）', '學習平台 LMS'],
    when_to_install: 'pre',
    signup_requirement: 'Email',
    why_zh: '台灣大學幾乎所有公告、分組報告與教授臨時停課通知都在 LINE 群組發布。',
    why_th: 'ประกาศสำคัญ กลุ่มทำงาน และแจ้งหยุดเรียนในไต้หวันใช้ LINE เกือบทั้งหมด',
  },
  {
    category_zh: '地震與豪雨天氣警報',
    category_th: 'แจ้งเตือนแผ่นดินไหวและอากาศ',
    examples: ['地震速報 App', '氣象署天氣預報 App', '手機內建國家級警報設定'],
    when_to_install: 'pre',
    signup_requirement: 'Email',
    why_zh: '台灣地震與颱風較多，提前開好震度提醒與雨勢警報能降低第一次遇到的慌張。',
    why_th: 'ไต้หวันมีแผ่นดินไหวและไต้ฝุ่นบ่อย การเปิดแจ้งเตือนล่วงหน้าช่วยให้รับมือได้ปลอดภัย',
  },
];
