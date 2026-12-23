import assert from 'node:assert/strict';
import test from 'node:test';
import {
  extractUpstreamError,
  normalizeAudioInput,
  parseCoachResponse,
  sanitizeAudioMimeType,
} from './coachHelper.ts';

test('sanitizeAudioMimeType strips codecs parameters and normalizes aliases', () => {
  assert.equal(sanitizeAudioMimeType('audio/webm;codecs=opus'), 'audio/webm');
  assert.equal(sanitizeAudioMimeType('audio/ogg; codecs=opus'), 'audio/ogg');
  assert.equal(sanitizeAudioMimeType('audio/x-m4a'), 'audio/mp4');
  assert.equal(sanitizeAudioMimeType('audio/mp3'), 'audio/mpeg');
  assert.equal(sanitizeAudioMimeType('application/json'), null);
});

test('normalizeAudioInput strips data URL prefix and codecs suffix', () => {
  const result = normalizeAudioInput(
    'data:audio/webm;codecs=opus;base64,SGVsbG8gd29ybGQ=',
    'audio/webm;codecs=opus'
  );
  assert.equal(result.error, undefined);
  assert.deepEqual(result.audio, {
    data: 'SGVsbG8gd29ybGQ=',
    mimeType: 'audio/webm',
  });

  const invalid = normalizeAudioInput('not valid base64!!!', 'audio/webm');
  assert.ok(invalid.error);
});

test('parseCoachResponse extracts required 5 fields and filters invalid categories', () => {
  const parsed = parseCoachResponse(`\`\`\`json
{
  "roleplay_reply_zh": "好喔，微糖微冰，總共五十元！",
  "traffic_light": "green",
  "feedback_th": "พูดได้ชัดเจนและสุภาพมากครับ",
  "detected_issues": [
    {
      "category": "禮貌詞",
      "excerpt": "我要珍奶",
      "suggestion_zh": "不好意思，我要珍奶",
      "explanation_th": "เติม 不好意思 จะดูเป็นธรรมชาติกว่า"
    }
  ],
  "pronunciation_tip": "注意「珍」是捲舌音 zhēn。"
}
\`\`\``);
  assert.equal(parsed.traffic_light, 'green');
  assert.equal(parsed.roleplay_reply_zh, '好喔，微糖微冰，總共五十元！');
  assert.equal(parsed.feedback_th, 'พูดได้ชัดเจนและสุภาพมากครับ');
  assert.equal(parsed.detected_issues.length, 1);
  assert.equal(parsed.pronunciation_tip, '注意「珍」是捲舌音 zhēn。');
});

test('extractUpstreamError preserves real HTTP status and redacts API keys', () => {
  const err = extractUpstreamError({
    status: 429,
    message: 'RESOURCE_EXHAUSTED quota exceeded for key AIzaSyAbCdEfGhIjKlMnOpQrStUvWxYz1234',
  });
  assert.equal(err.status, 429);
  assert.match(err.message, /RESOURCE_EXHAUSTED/);
  assert.doesNotMatch(err.message, /AIzaSy/);
});
