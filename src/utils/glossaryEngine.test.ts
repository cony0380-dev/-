import assert from 'node:assert/strict';
import test from 'node:test';
import { CAMPUS_GLOSSARY, CAMPUS_GLOSSARY_MAP } from '../data/campusGlossary.ts';
import {
  buildInlineTranslations,
  findGlossaryEntry,
  segmentTextWithGlossary,
} from './glossaryEngine.ts';

test('CAMPUS_GLOSSARY includes official CYCU English translations requested by user', () => {
  assert.equal(CAMPUS_GLOSSARY_MAP['維澈樓']?.en, 'Dickson Lee Hall');
  assert.equal(CAMPUS_GLOSSARY_MAP['維澈樓']?.th, 'อาคาร Dickson Lee Hall');
  assert.equal(
    CAMPUS_GLOSSARY_MAP['課務與註冊組']?.en,
    'Curriculum and Registration Division'
  );
  assert.equal(CAMPUS_GLOSSARY_MAP['加選課']?.en, 'Add Courses');
  assert.equal(CAMPUS_GLOSSARY_MAP['註冊']?.en, 'Registration');
  assert.equal(CAMPUS_GLOSSARY_MAP['在學證明']?.en, 'Certificate of Enrollment');
  assert.equal(CAMPUS_GLOSSARY_MAP['成績單']?.en, 'Academic Transcript');
  assert.equal(CAMPUS_GLOSSARY_MAP['週一至週五']?.en, 'Mon–Fri');
  assert.equal(CAMPUS_GLOSSARY_MAP['週一至週五']?.th, 'วันจันทร์–ศุกร์');
  assert.equal(
    CAMPUS_GLOSSARY_MAP['校門右手邊、有星巴克那棟']?.en,
    'Right side inside the Main Gate, the building with Starbucks'
  );
});

test('segmentTextWithGlossary matches longest key first without duplicating substrings', () => {
  const segments = segmentTextWithGlossary(
    '課務與註冊組（維澈樓 1F（校門右手邊、有星巴克那棟））',
    CAMPUS_GLOSSARY
  );
  const terms = segments.filter((s) => s.type === 'term').map((s) => s.value);
  assert.ok(terms.includes('課務與註冊組'));
  assert.ok(!terms.includes('註冊'));
  assert.ok(terms.includes('維澈樓'));
  assert.ok(terms.includes('1F'));
  assert.ok(terms.includes('校門右手邊、有星巴克那棟'));
});

test('segmentTextWithGlossary matches Holistic Education Village North over bare village', () => {
  const segments = segmentTextWithGlossary('全人教育村北棟 1F', CAMPUS_GLOSSARY);
  const terms = segments.filter((s) => s.type === 'term').map((s) => s.value);
  assert.deepEqual(terms, ['全人教育村北棟', '1F']);
});

test('buildInlineTranslations deduplicates repeated entries and returns en/th lines', () => {
  const res = buildInlineTranslations('維澈樓 1F · 維澈樓', CAMPUS_GLOSSARY);
  assert.equal(res.en, 'Dickson Lee Hall · 1st Floor');
  assert.equal(res.th, 'อาคาร Dickson Lee Hall · ชั้น 1');
});

test('findGlossaryEntry returns exact entry or substring fallback safely', () => {
  assert.equal(findGlossaryEntry('出納組', CAMPUS_GLOSSARY)?.en, 'Cashier Division');
  assert.equal(findGlossaryEntry('未知詞彙XYZ', CAMPUS_GLOSSARY), undefined);
});
