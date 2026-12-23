-- 《生存華語 Plus》D1 Seed SQL
-- 由 scripts/generate-seed.ts 自動從 src/data/mockSentences.ts 產生
-- 共匯入 8 個情境（包含 3 個核心代表情境與完整垂直原型情境）
-- 重新產生指令：npx tsx scripts/generate-seed.ts

INSERT OR REPLACE INTO scenarios (
  id, stage, lesson, scene, title_zh, title_th, standard_text, taiwan_spoken,
  kreng_jai_note, inversion_warning_json, tocfl_a2_tags_json, chunks_json,
  quiz_distractors_th_json, sort_order, updated_at
) VALUES (
  'pre-immigration',
  'pre',
  '《當代》第1冊 第1課：認識新朋友',
  '機場入境通關',
  '海關說明來台讀專班',
  'แจ้ง ตม. ว่ามาเรียนหลักสูตรพิเศษที่ไต้หวัน',
  '您好，我是泰國學生，我來台灣念大學，這是我的錄取通知書。',
  '你好，我是泰國學生，來念大學的，這是錄取通知。',
  '泰語說「ขอโทษนะคะ / รบกวนหน่อยครับ」常先道歉，但在台灣海關窗口直接說「你好，這是⋯」最有禮貌且俐落清楚。',
  '{"wrong_example":"學生泰國 (นักศึกษาไทย)","right_example":"泰國學生","explanation":"泰語修飾語放在名詞後面，華語要倒過來，把「泰國」放在「學生」前面。"}',
  '["你好","泰國","學生","大學","通知書"]',
  '[{"id":"imm-1","text":"你好，","thai":"สวัสดีครับ/ค่ะ","pinyin":"nǐ hǎo,","role_color":"polite","is_slot":false,"difficulty_tag":"normal"},{"id":"imm-2","text":"我是泰國學生，","thai":"ฉันเป็นนักศึกษาไทย","pinyin":"wǒ shì tài guó xué shēng,","role_color":"target","is_slot":false,"difficulty_tag":"radical_clue","radical_hint":{"radical":"子 / 學","meaning":"「學」底下有「子」，代表小孩在房子裡學習，跟學校、學生有關。","family":["學","校","生","字"]}},{"id":"imm-3","text":"來台灣念大學，","thai":"มาเรียนมหาวิทยาลัยที่ไต้หวัน","pinyin":"lái tái wān niàn dà xué,","role_color":"target","is_slot":true,"slot_options":[{"label":"來台灣念大學，","thai":"มาเรียนมหาวิทยาลัยที่ไต้หวัน","pinyin":"lái tái wān niàn dà xué,"},{"label":"來參加新型專班，","thai":"มาเรียนหลักสูตรพิเศษ","pinyin":"lái cān jiā xīn xíng zhuān bān,"},{"label":"來交換一年，","thai":"มาแลกเปลี่ยนหนึ่งปี","pinyin":"lái jiāo huàn yì nián,"},{"label":"來讀華語班，","thai":"มาเรียนคอร์สภาษาจีน","pinyin":"lái dú huá yǔ bān,"}],"difficulty_tag":"taiwan_trap"},{"id":"imm-4","text":"這是我的","thai":"นี่คือ…ของฉัน","pinyin":"zhè shì wǒ de","role_color":"target","is_slot":false,"difficulty_tag":"normal"},{"id":"imm-5","text":"錄取通知書。","thai":"จดหมายตอบรับเข้าเรียน","pinyin":"lù qǔ tōng zhī shū.","role_color":"alert","is_slot":true,"slot_options":[{"label":"錄取通知書。","thai":"จดหมายตอบรับเข้าเรียน","pinyin":"lù qǔ tōng zhī shū."},{"label":"護照跟簽證。","thai":"พาสปอร์ตกับวีซ่า","pinyin":"hù zhào gēn qiān zhèng."},{"label":"入國登記表。","thai":"ใบตม. เข้าประเทศ","pinyin":"rù guó dēng jì biǎo."},{"label":"回程機票。","thai":"ตั๋วเครื่องบินขากลับ","pinyin":"huí chéng jī piào."}],"difficulty_tag":"radical_clue","radical_hint":{"radical":"言 / 讠","meaning":"書面文件常見「言 / 說 / 語 / 護」等與語言或證明相關的部件。","family":["護","語","請","證"]}}]',
  '["ขอโทษครับ ช่วยแนะนำทางไปห้องน้ำและที่รับกระเป๋าหน่อยได้ไหม","ฉันมาท่องเที่ยวไต้หวันห้าวัน พักที่โรงแรมใกล้สถานีไทเปเมน","กระเป๋าเดินทางของฉันหาย ช่วยตรวจสอบให้หน่อยครับ"]',
  0,
  datetime('now')
);

INSERT OR REPLACE INTO scenarios (
  id, stage, lesson, scene, title_zh, title_th, standard_text, taiwan_spoken,
  kreng_jai_note, inversion_warning_json, tocfl_a2_tags_json, chunks_json,
  quiz_distractors_th_json, sort_order, updated_at
) VALUES (
  'pre-mrt-easycard',
  'pre',
  '《當代》第1冊 第3課：買東西',
  '超商買悠遊卡與加值',
  '買悠遊卡並加值現金',
  'ซื้อบัตร EasyCard และเติมเงินสดที่ร้านสะดวกซื้อ',
  '不好意思，我要買一張悠遊卡，並且幫我加值五百塊。',
  '不好意思，買一張悠遊卡，順便幫我加五百。',
  '台灣超商店員節奏快，開口前先說「不好意思」等同泰語「ขอโทษนะครับ」，就能自然接下請求而不顯得生硬。',
  '{"wrong_example":"五百塊加值 (เติมเงิน 500)","right_example":"加值五百塊","explanation":"「加值」是動詞，金額「五百塊」要放在動詞後面，台灣口語常簡稱「加五百」。"}',
  '["不好意思","悠遊卡","加值","五百","塊"]',
  '[{"id":"card-1","text":"不好意思，","thai":"ขอโทษนะครับ/คะ","pinyin":"bù hǎo yì si,","role_color":"polite","is_slot":false,"difficulty_tag":"taiwan_trap"},{"id":"card-2","text":"我要買一張","thai":"ฉันอยากซื้อ…หนึ่งใบ","pinyin":"wǒ yào mǎi yì zhāng","role_color":"target","is_slot":false,"difficulty_tag":"radical_clue","radical_hint":{"radical":"貝","meaning":"「買」與「賣、貴、費、貨」一樣含「貝」，古代貝殼是貨幣，代表金錢交易。","family":["買","賣","貴","費"]}},{"id":"card-3","text":"悠遊卡，","thai":"บัตร EasyCard","pinyin":"yōu yóu kǎ,","role_color":"target","is_slot":true,"slot_options":[{"label":"悠遊卡，","thai":"บัตร EasyCard","pinyin":"yōu yóu kǎ,"},{"label":"一卡通，","thai":"บัตร iPASS","pinyin":"yì kǎ tōng,"},{"label":"塑膠袋，","thai":"ถุงพลาสติก","pinyin":"sù jiāo dài,"},{"label":"透明雨傘，","thai":"ร่มใส","pinyin":"tòu míng yǔ sǎn,"}],"difficulty_tag":"normal"},{"id":"card-4","text":"麻煩幫我","thai":"รบกวนช่วยฉัน…หน่อย","pinyin":"má fán bāng wǒ","role_color":"polite","is_slot":false,"difficulty_tag":"normal"},{"id":"card-5","text":"加值五百塊。","thai":"เติมเงิน 500 เหรียญ","pinyin":"jiā zhí wǔ bǎi kuài.","role_color":"alert","is_slot":true,"slot_options":[{"label":"加值五百塊。","thai":"เติมเงิน 500 เหรียญ","pinyin":"jiā zhí wǔ bǎi kuài."},{"label":"儲值一百塊。","thai":"เติมเงิน 100 เหรียญ","pinyin":"chú zhí yì bǎi kuài."},{"label":"加值一千塊。","thai":"เติมเงิน 1,000 เหรียญ","pinyin":"jiā zhí yì qiān kuài."},{"label":"不用發票。","thai":"ไม่รับใบเสร็จก็ได้","pinyin":"bú yòng fā piào."}],"difficulty_tag":"taiwan_trap"}]',
  '["ขอโทษครับ บัตร EasyCard ของฉันหาย ช่วยยกเลิกบัตรเก่าให้หน่อย","ฉันจะจ่ายเงินด้วยบัตรเครดิต ไม่ใช้เงินสดครับ","ช่วยอุ่นข้าวกล่องนี้และขอตะเกียบหนึ่งคู่ด้วยค่ะ"]',
  1,
  datetime('now')
);

INSERT OR REPLACE INTO scenarios (
  id, stage, lesson, scene, title_zh, title_th, standard_text, taiwan_spoken,
  kreng_jai_note, inversion_warning_json, tocfl_a2_tags_json, chunks_json,
  quiz_distractors_th_json, sort_order, updated_at
) VALUES (
  'pre-dorm-checkin',
  'pre',
  '《當代》第1冊 第5課：我住的地方',
  '大學宿舍報到',
  '領取宿舍鑰匙與問門禁',
  'รับกุญแจหอพักและสอบถามเวลาเคอร์ฟิว',
  '請問我是今天搬進宿舍的泰國新生，這裡晚上有門禁嗎？',
  '請問我今天入住，那個⋯宿舍晚上有門禁嗎？',
  '想問規定時避免直接說「可以晚上回來嗎？」，改用「請問⋯有門禁嗎？」符合台灣的禮貌語氣。',
  NULL,
  '["請問","搬進","宿舍","晚上","門禁"]',
  '[{"id":"dorm-1","text":"請問，","thai":"ขอถามหน่อยครับ/ค่ะ","pinyin":"qǐng wèn,","role_color":"polite","is_slot":false,"difficulty_tag":"radical_clue","radical_hint":{"radical":"青（聲旁）","meaning":"「請」右邊是「青」，提示讀音接近 qīng / qǐng，是 TOCFL A2 超高頻聲旁家族。","family":["請","清","晴","情"]}},{"id":"dorm-2","text":"我是今天報到的","thai":"ฉันมารายงานตัววันนี้","pinyin":"wǒ shì jīn tiān bào dào de","role_color":"target","is_slot":false,"difficulty_tag":"normal"},{"id":"dorm-3","text":"泰國新生，","thai":"นักศึกษาใหม่ชาวไทย","pinyin":"tài guó xīn shēng,","role_color":"target","is_slot":false,"difficulty_tag":"normal"},{"id":"dorm-4","text":"晚上有門禁嗎？","thai":"ตอนกลางคืนมีเคอร์ฟิวไหม","pinyin":"wǎn shàng yǒu mén jìn ma?","role_color":"alert","is_slot":true,"slot_options":[{"label":"晚上有門禁嗎？","thai":"ตอนกลางคืนมีเคอร์ฟิวไหม","pinyin":"wǎn shàng yǒu mén jìn ma?"},{"label":"冷氣卡去哪買？","thai":"บัตรแอร์ซื้อที่ไหน","pinyin":"lěng qì kǎ qù nǎ mǎi?"},{"label":"垃圾要丟哪裡？","thai":"ขยะต้องทิ้งที่ไหน","pinyin":"lè sè yào diū nǎ lǐ?"},{"label":"洗衣機怎麼用？","thai":"เครื่องซักผ้าใช้ยังไง","pinyin":"xǐ yī jī zěn me yòng?"}],"difficulty_tag":"taiwan_trap"}]',
  '["ขอโทษครับ แอร์ในห้องฉันเสีย ช่วยให้ช่างขึ้นมาซ่อมหน่อย","ฉันอยากย้ายห้องไปอยู่ชั้นสองกับเพื่อนคนไทยได้ไหมคะ","พัสดุของฉันมาส่งหรือยัง ฉันสั่งออนไลน์เมื่อวาน"]',
  2,
  datetime('now')
);

INSERT OR REPLACE INTO scenarios (
  id, stage, lesson, scene, title_zh, title_th, standard_text, taiwan_spoken,
  kreng_jai_note, inversion_warning_json, tocfl_a2_tags_json, chunks_json,
  quiz_distractors_th_json, sort_order, updated_at
) VALUES (
  'pre-sim-card',
  'pre',
  '《當代》第1冊 第8課：買東西與選擇',
  '機場辦手機門號',
  '辦理上網預付卡方案',
  'เปิดซิมอินเทอร์เน็ตแบบเติมเงินที่สนามบิน',
  '不好意思，我想辦一張三十天上網吃到飽的預付卡。',
  '不好意思，我要辦三十天吃到飽的預付卡。',
  '台灣電信常用「吃到飽」形容無限流量，不是真的去餐廳吃飯！聽懂這三個字就不會誤會。',
  '{"wrong_example":"預付卡上網無限","right_example":"上網吃到飽的預付卡","explanation":"功能描述「上網吃到飽的」必須放在名詞「預付卡」之前，用「的」連接。"}',
  '["三十天","上網","吃到飽","預付卡"]',
  '[{"id":"sim-1","text":"不好意思，","thai":"ขอโทษนะครับ/คะ","pinyin":"bù hǎo yì si,","role_color":"polite","is_slot":false,"difficulty_tag":"normal"},{"id":"sim-2","text":"我想辦一張","thai":"ฉันอยากเปิด…หนึ่งใบ","pinyin":"wǒ xiǎng bàn yì zhāng","role_color":"target","is_slot":false,"difficulty_tag":"normal"},{"id":"sim-3","text":"三十天","thai":"30 วัน","pinyin":"sān shí tiān","role_color":"alert","is_slot":true,"slot_options":[{"label":"三十天","thai":"30 วัน","pinyin":"sān shí tiān"},{"label":"九十天","thai":"90 วัน","pinyin":"jiǔ shí tiān"},{"label":"一百八十天","thai":"180 วัน","pinyin":"yì bǎi bā shí tiān"},{"label":"十天","thai":"10 วัน","pinyin":"shí tiān"}],"difficulty_tag":"normal"},{"id":"sim-4","text":"上網吃到飽","thai":"อินเทอร์เน็ตไม่อั้น","pinyin":"shàng wǎng chī dào bǎo","role_color":"target","is_slot":false,"difficulty_tag":"taiwan_trap"},{"id":"sim-5","text":"的預付卡。","thai":"ซิมแบบเติมเงิน","pinyin":"de yù fù kǎ.","role_color":"target","is_slot":false,"difficulty_tag":"radical_clue","radical_hint":{"radical":"食 / 飽","meaning":"「吃到飽」裡的「飽」是食字旁，原意是吃得很滿，在台灣引申為「流量無限用」。","family":["飽","飯","飲","餓"]}}]',
  '["ฉันอยากยกเลิกเบอร์โทรศัพท์เดิมและย้ายค่ายครับ","ขอเปลี่ยนเป็นซิมสำหรับโทรอย่างเดียว ไม่ต้องมีอินเทอร์เน็ต","แถวนี้มีปลั๊กไฟให้ชาร์จแบตโทรศัพท์มือถือไหมคะ"]',
  3,
  datetime('now')
);

INSERT OR REPLACE INTO scenarios (
  id, stage, lesson, scene, title_zh, title_th, standard_text, taiwan_spoken,
  kreng_jai_note, inversion_warning_json, tocfl_a2_tags_json, chunks_json,
  quiz_distractors_th_json, sort_order, updated_at
) VALUES (
  'post-beef-noodle',
  'post',
  '《當代》第1冊 第4課：吃飯與口味',
  '牛肉麵店點餐',
  '麵店點餐與禁忌客製',
  'สั่งก๋วยเตี๋ยวและแจ้งข้อจำกัดเรื่องอาหาร',
  '老闆，我要一碗大碗的牛肉麵，請問可以不加香菜、不要辣嗎？',
  '老闆，一碗大碗牛肉麵，不加香菜、不要辣喔。',
  '在台灣小麵店叫「老闆」最自然親切（不必像泰語一直叫พี่或น้อง）；加上句尾「喔 / 謝謝」就有禮貌又道地。',
  '{"wrong_example":"麵牛肉大碗 (ก๋วยเตี๋ยวเนื้อชามใหญ่)","right_example":"大碗牛肉麵","explanation":"華語把份量「大碗」和口味「牛肉」全部放在主詞「麵」的前面！"}',
  '["老闆","一碗","大碗","牛肉麵","香菜","辣"]',
  '[{"id":"noodle-1","text":"老闆，","thai":"เถ้าแก่ / เจ้าของร้าน","pinyin":"lǎo bǎn,","role_color":"polite","is_slot":false,"difficulty_tag":"teochew_bonus","teochew_bonus":{"thai_word":"เถ้าแก่","note":"台語與潮州話的「頭家」就是泰語借詞 เถ้าแก่，台灣小吃店也常叫「老闆／老闆娘」。"}},{"id":"noodle-2","text":"我要一碗大碗","thai":"ฉันเอาหนึ่งชามใหญ่","pinyin":"wǒ yào yì wǎn dà wǎn","role_color":"target","is_slot":true,"slot_options":[{"label":"我要一碗大碗","thai":"ฉันเอาหนึ่งชามใหญ่","pinyin":"wǒ yào yì wǎn dà wǎn"},{"label":"我要一碗小碗","thai":"ฉันเอาหนึ่งชามเล็ก","pinyin":"wǒ yào yì wǎn xiǎo wǎn"},{"label":"幫我外帶一碗","thai":"ห่อกลับบ้านหนึ่งชาม","pinyin":"bāng wǒ wài dài yì wǎn"},{"label":"我在這裡內用","thai":"ฉันทานที่ร้านค่ะ","pinyin":"wǒ zài zhè lǐ nèi yòng"}],"difficulty_tag":"radical_clue","radical_hint":{"radical":"食 / 飠","meaning":"麵館菜單常出現「飯、飲、餓、飽」等食字旁，看到這個部首幾乎都跟吃喝有關。","family":["飯","飲","餓","飽"]}},{"id":"noodle-3","text":"牛肉麵，","thai":"ก๋วยเตี๋ยวเนื้อ","pinyin":"niú ròu miàn,","role_color":"target","is_slot":true,"slot_options":[{"label":"牛肉麵，","thai":"ก๋วยเตี๋ยวเนื้อ","pinyin":"niú ròu miàn,"},{"label":"粿條湯，","thai":"ก๋วยเตี๋ยวน้ำ","pinyin":"guǒ tiáo tāng,"},{"label":"豆腐湯，","thai":"ซุปเต้าหู้","pinyin":"dòu fu tāng,"},{"label":"麻醬麵，","thai":"บะหมี่ซอสงา","pinyin":"má jiàng miàn,"}],"difficulty_tag":"teochew_bonus","teochew_bonus":{"thai_word":"ก๋วยเตี๋ยว / เต้าหู้","note":"「粿條 guǒ tiáo」和泰語 ก๋วยเตี๋ยว 同源，「豆腐 dòu fu」也和泰語 เต้าหู้ 幾乎一樣好記！"}},{"id":"noodle-4","text":"不加香菜，","thai":"ไม่ใส่ผักชี","pinyin":"bù jiā xiāng cài,","role_color":"alert","is_slot":true,"slot_options":[{"label":"不加香菜，","thai":"ไม่ใส่ผักชี","pinyin":"bù jiā xiāng cài,"},{"label":"不吃豬肉，","thai":"ไม่ทานหมู","pinyin":"bù chī zhū ròu,"},{"label":"不要加蔥，","thai":"ไม่ใส่ต้นหอม","pinyin":"bú yào jiā cōng,"},{"label":"清真不含豬，","thai":"ฮาลาลไม่มีหมู","pinyin":"qīng zhēn bù hán zhū,"}],"difficulty_tag":"taiwan_trap"},{"id":"noodle-5","text":"謝謝。","thai":"ขอบคุณครับ/ค่ะ","pinyin":"xiè xie.","role_color":"polite","is_slot":false,"difficulty_tag":"normal"}]',
  '["เถ้าแก่ครับ ขอเก้าอี้เพิ่มอีกหนึ่งตัวกับน้ำซุปหนึ่งถ้วย","ขอเปลี่ยนจากก๋วยเตี๋ยวเป็นข้าวผัดหมูไม่ใส่ไข่ดาว","ร้านนี้รับสแกนจ่ายเงินไหมครับ ฉันไม่มีเงินสดพอ"]',
  4,
  datetime('now')
);

INSERT OR REPLACE INTO scenarios (
  id, stage, lesson, scene, title_zh, title_th, standard_text, taiwan_spoken,
  kreng_jai_note, inversion_warning_json, tocfl_a2_tags_json, chunks_json,
  quiz_distractors_th_json, sort_order, updated_at
) VALUES (
  'post-bubble-tea',
  'post',
  '《當代》第1冊 第4課：點飲料',
  '手搖飲點餐',
  '珍珠奶茶甜度冰塊快答',
  'สั่งชานมไข่มุก เลือกระดับความหวานและน้ำแข็ง',
  '我要一杯大杯的冰珍珠奶茶，微糖、少冰，謝謝。',
  '一杯大杯珍奶，微糖少冰，謝謝！',
  '台灣店員一聽「珍奶」就會立刻反問「甜度冰塊？」。直接接「微糖少冰」最省時間，不必逐字造長句。',
  '{"wrong_example":"奶茶冰 (ชาเย็น)","right_example":"冰奶茶","explanation":"泰國習慣說 ชาเย็น（茶＋冰），但華語「冰」或「熱」一定要放在飲料名稱前面。"}',
  '["一杯","大杯","冰","奶茶","微糖","少冰"]',
  '[{"id":"tea-1","text":"你好，","thai":"สวัสดีครับ/ค่ะ","pinyin":"nǐ hǎo,","role_color":"polite","is_slot":false,"difficulty_tag":"normal"},{"id":"tea-2","text":"我要一杯","thai":"ฉันเอาหนึ่งแก้ว","pinyin":"wǒ yào yì bēi","role_color":"target","is_slot":false,"difficulty_tag":"radical_clue","radical_hint":{"radical":"木","meaning":"「茶（草字頭）」跟「杯（木字旁）」以前分別與植物及木製容器有關。","family":["杯","桌","椅","桃"]}},{"id":"tea-3","text":"冰奶茶，","thai":"ชานมเย็น","pinyin":"bīng nǎi chá,","role_color":"target","is_slot":true,"slot_options":[{"label":"冰奶茶，","thai":"ชานมเย็น","pinyin":"bīng nǎi chá,"},{"label":"珍珠奶茶，","thai":"ชานมไข่มุก","pinyin":"zhēn zhū nǎi chá,"},{"label":"四季春茶，","thai":"ชาอู่หลงซื่อจี้ชุน","pinyin":"sì jì chūn chá,"},{"label":"烏龍鮮奶，","thai":"อู่หลงนมสด","pinyin":"wū lóng xiān nǎi,"}],"difficulty_tag":"teochew_bonus","teochew_bonus":{"thai_word":"ชา (茶)","note":"潮州話／台語「茶」讀作 tê，是泰語 ชา 與英文 tea 的共同源頭！"}},{"id":"tea-4","text":"微糖少冰，","thai":"หวานน้อย (30%) น้ำแข็งน้อย","pinyin":"wēi táng shǎo bīng,","role_color":"alert","is_slot":true,"slot_options":[{"label":"微糖少冰，","thai":"หวานน้อย (30%) น้ำแข็งน้อย","pinyin":"wēi táng shǎo bīng,"},{"label":"無糖去冰，","thai":"ไม่หวาน ไม่ใส่น้ำแข็ง","pinyin":"wú táng qù bīng,"},{"label":"半糖正常冰，","thai":"หวานปานกลาง น้ำแข็งปกติ","pinyin":"bàn táng zhèng cháng bīng,"},{"label":"溫的微糖，","thai":"แบบอุ่น หวานน้อย","pinyin":"wēn de wēi táng,"}],"difficulty_tag":"taiwan_trap"},{"id":"tea-5","text":"需要袋子。","thai":"ขอถุงด้วยครับ/ค่ะ","pinyin":"xū yào dài zi.","role_color":"alert","is_slot":true,"slot_options":[{"label":"需要袋子。","thai":"ขอถุงด้วยครับ/ค่ะ","pinyin":"xū yào dài zi."},{"label":"不用袋子。","thai":"ไม่ต้องใส่ถุงครับ/ค่ะ","pinyin":"bú yòng dài zi."},{"label":"載具謝謝。","thai":"สแกนเก็บใบเสร็จค่ะ","pinyin":"zài jù xiè xie."}],"difficulty_tag":"normal"}]',
  '["ฉันขอซื้อน้ำเปล่าหนึ่งขวดแบบไม่เย็นครับ","ขอเปลี่ยนจากแก้วใหญ่เป็นแก้วกลางและไม่ใส่ไข่มุก","เครื่องดื่มแก้วนี้หวานเกินไป ช่วยทำแก้วใหม่ให้หน่อยได้ไหม"]',
  5,
  datetime('now')
);

INSERT OR REPLACE INTO scenarios (
  id, stage, lesson, scene, title_zh, title_th, standard_text, taiwan_spoken,
  kreng_jai_note, inversion_warning_json, tocfl_a2_tags_json, chunks_json,
  quiz_distractors_th_json, sort_order, updated_at
) VALUES (
  'post-course-add',
  'post',
  '《當代》第2冊 第2課：學校生活',
  '大學選課加簽',
  '禮貌請教授簽加簽單',
  'ขออาจารย์เซ็นใบเพิ่มรายวิชาอย่างสุภาพ',
  '老師不好意思，請問這堂課還可以讓我加簽嗎？謝謝老師。',
  '老師不好意思，請問這門課還能加簽嗎？麻煩您了。',
  '泰語找老師常用「ขอโทษนะครับอาจารย์ รบกวนหน่อย」。翻成華語就是「老師不好意思，請問可以⋯嗎？」，「麻煩您了」非常加分。',
  NULL,
  '["老師","請問","這堂課","可以","加簽"]',
  '[{"id":"course-1","text":"老師不好意思，","thai":"ขอโทษนะครับ/คะอาจารย์","pinyin":"lǎo shī bù hǎo yì si,","role_color":"polite","is_slot":false,"difficulty_tag":"normal"},{"id":"course-2","text":"請問這堂課","thai":"ขอถามหน่อยว่าวิชานี้","pinyin":"qǐng wèn zhè táng kè","role_color":"target","is_slot":true,"slot_options":[{"label":"請問這堂課","thai":"ขอถามหน่อยว่าวิชานี้","pinyin":"qǐng wèn zhè táng kè"},{"label":"請問這個報告","thai":"ขอถามหน่อยว่ารายงานนี้","pinyin":"qǐng wèn zhè ge bào gào"},{"label":"請問這週作業","thai":"ขอถามหน่อยว่าการบ้านสัปดาห์นี้","pinyin":"qǐng wèn zhè zhōu zuò yè"}],"difficulty_tag":"radical_clue","radical_hint":{"radical":"言 / 讠","meaning":"「課」是言字旁，與講課、課程有關；「請、語、說」也都在同一個語意家族。","family":["課","請","說","語"]}},{"id":"course-3","text":"還可以","thai":"ยังสามารถ…ได้ไหม","pinyin":"hái kě yǐ","role_color":"target","is_slot":false,"difficulty_tag":"normal"},{"id":"course-4","text":"加簽嗎？","thai":"เพิ่มรายวิชา (เซ็นเพิ่ม) ได้ไหม","pinyin":"jiā qiān ma?","role_color":"alert","is_slot":true,"slot_options":[{"label":"加簽嗎？","thai":"เพิ่มรายวิชา (เซ็นเพิ่ม) ได้ไหม","pinyin":"jiā qiān ma?"},{"label":"延後交嗎？","thai":"ส่งเลทได้ไหม","pinyin":"yán hòu jiāo ma?"},{"label":"請病假嗎？","thai":"ขอลาป่วยได้ไหม","pinyin":"qǐng bìng jià ma?"},{"label":"旁聽嗎？","thai":"ขอนั่งฟัง (Audit) ได้ไหม","pinyin":"páng tīng ma?"}],"difficulty_tag":"taiwan_trap"},{"id":"course-5","text":"麻煩您了。","thai":"รบกวนด้วยนะครับ/คะ","pinyin":"má fán nín le.","role_color":"polite","is_slot":false,"difficulty_tag":"normal"}]',
  '["อาจารย์ครับ วันนี้ฉันลืมนำหนังสือเรียนมา ขอดูของเพื่อนได้ไหม","ฉันขอลาออกจากวิชานี้เพราะตารางเรียนชนกับงานพาร์ทไทม์","ห้องสอบปลายภาคของวิชานี้อยู่ที่ตึกไหนครับ"]',
  6,
  datetime('now')
);

INSERT OR REPLACE INTO scenarios (
  id, stage, lesson, scene, title_zh, title_th, standard_text, taiwan_spoken,
  kreng_jai_note, inversion_warning_json, tocfl_a2_tags_json, chunks_json,
  quiz_distractors_th_json, sort_order, updated_at
) VALUES (
  'post-clinic',
  'post',
  '《當代》第2冊 第6課：看醫生',
  '診所掛號看病',
  '診所掛號與說明過敏',
  'ลงทะเบียนที่คลินิกและแจ้งอาการแพ้ยา',
  '你好，我要掛號，這是我的健保卡，我對這個藥會過敏。',
  '你好，我要掛號，健保卡給妳。對了，我會過敏喔。',
  '身體不舒服或有藥物過敏時，不用擔心太麻煩別人，一定要主動明確告訴櫃檯與醫師。',
  '{"wrong_example":"卡健保 (บัตรประกันสุขภาพ)","right_example":"健保卡","explanation":"「健康保險」簡稱「健保」，必須放在「卡」前面，唸作「健保卡」。"}',
  '["掛號","健保卡","感冒","藥","過敏"]',
  '[{"id":"clinic-1","text":"你好，","thai":"สวัสดีครับ/ค่ะ","pinyin":"nǐ hǎo,","role_color":"polite","is_slot":false,"difficulty_tag":"normal"},{"id":"clinic-2","text":"我要掛號，","thai":"ฉันมาลงทะเบียนพบแพทย์","pinyin":"wǒ yào guà hào,","role_color":"target","is_slot":false,"difficulty_tag":"taiwan_trap"},{"id":"clinic-3","text":"這是我的健保卡，","thai":"นี่คือบัตรประกันสุขภาพ","pinyin":"zhè shì wǒ de jiàn bǎo kǎ,","role_color":"target","is_slot":false,"difficulty_tag":"normal"},{"id":"clinic-4","text":"我喉嚨痛，","thai":"ฉันเจ็บคอ","pinyin":"wǒ hóu lóng tòng,","role_color":"alert","is_slot":true,"slot_options":[{"label":"我喉嚨痛，","thai":"ฉันเจ็บคอ","pinyin":"wǒ hóu lóng tòng,"},{"label":"我有點發燒，","thai":"ฉันมีไข้นิดหน่อย","pinyin":"wǒ yǒu diǎn fā shāo,"},{"label":"我會藥物過敏，","thai":"ฉันแพ้ยา","pinyin":"wǒ huì yào wù guò mǐn,"},{"label":"我肚子很不舒服，","thai":"ฉันปวดท้องมาก","pinyin":"wǒ dù zi hěn bù shū fu,"}],"difficulty_tag":"radical_clue","radical_hint":{"radical":"疒（病字旁）","meaning":"看到「疒」幾乎都是身體不舒服或疾病相關字，在診所認字超有用！","family":["痛","病","瘦","疲"]}},{"id":"clinic-5","text":"請幫我看一下。","thai":"ช่วยตรวจดูให้หน่อยครับ/ค่ะ","pinyin":"qǐng bāng wǒ kàn yí xià.","role_color":"polite","is_slot":false,"difficulty_tag":"normal"}]',
  '["ฉันขอใบเสร็จค่ารักษาพยาบาลเพื่อเอาไปเบิกเงินครับ","ร้านขายยาที่ใกล้ที่สุดเปิดถึงกี่โมงคะ","ฉันลืมหยิบบัตรประจำตัวนักศึกษามา ขอชำระเงินสดได้ไหม"]',
  7,
  datetime('now')
);
