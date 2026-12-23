import fs from 'node:fs';
import path from 'node:path';
import { MOCK_SCENARIOS } from '../src/data/mockSentences.ts';

function sqlString(value: string | undefined | null): string {
  if (value === undefined || value === null) return 'NULL';
  return `'${value.replace(/'/g, "''")}'`;
}

function sqlJson(value: unknown): string {
  return sqlString(JSON.stringify(value));
}

const lines: string[] = [
  '-- 《生存華語 Plus》D1 Seed SQL',
  '-- 由 scripts/generate-seed.ts 自動從 src/data/mockSentences.ts 產生',
  `-- 共匯入 ${MOCK_SCENARIOS.length} 個情境（包含 3 個核心代表情境與完整垂直原型情境）`,
  '-- 重新產生指令：npx tsx scripts/generate-seed.ts',
  '',
];

MOCK_SCENARIOS.forEach((item, index) => {
  lines.push(
    `INSERT OR REPLACE INTO scenarios (`,
    `  id, stage, lesson, scene, title_zh, title_th, standard_text, taiwan_spoken,`,
    `  kreng_jai_note, inversion_warning_json, tocfl_a2_tags_json, chunks_json,`,
    `  quiz_distractors_th_json, sort_order, updated_at`,
    `) VALUES (`,
    `  ${sqlString(item.id)},`,
    `  ${sqlString(item.stage)},`,
    `  ${sqlString(item.lesson)},`,
    `  ${sqlString(item.scene)},`,
    `  ${sqlString(item.title_zh)},`,
    `  ${sqlString(item.title_th)},`,
    `  ${sqlString(item.standard_text)},`,
    `  ${sqlString(item.taiwan_spoken)},`,
    `  ${sqlString(item.kreng_jai_note ?? null)},`,
    `  ${item.inversion_warning ? sqlJson(item.inversion_warning) : 'NULL'},`,
    `  ${sqlJson(item.tocfl_a2_tags)},`,
    `  ${sqlJson(item.chunks)},`,
    `  ${sqlJson(item.quiz_distractors_th)},`,
    `  ${index},`,
    `  datetime('now')`,
    `);`,
    ''
  );
});

const outPath = path.resolve(process.cwd(), 'seed.sql');
fs.writeFileSync(outPath, lines.join('\n'), 'utf8');
console.log(`Generated ${outPath} with ${MOCK_SCENARIOS.length} scenarios.`);
