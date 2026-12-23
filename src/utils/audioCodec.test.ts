import assert from 'node:assert/strict';
import test from 'node:test';
import {
  extractBase64Payload,
  mapMicrophoneError,
  normalizeAudioMimeType,
  pickSupportedAudioMimeType,
  validateAudioPayload,
} from './audioCodec.ts';

test('pickSupportedAudioMimeType checks codecs priority order', () => {
  assert.equal(
    pickSupportedAudioMimeType((m) => m === 'audio/webm;codecs=opus' || m === 'audio/webm'),
    'audio/webm;codecs=opus'
  );
  assert.equal(
    pickSupportedAudioMimeType((m) => m === 'audio/webm'),
    'audio/webm'
  );
  assert.equal(
    pickSupportedAudioMimeType((m) => m === 'audio/mp4'),
    'audio/mp4'
  );
  assert.equal(pickSupportedAudioMimeType(() => false), '');
});

test('normalizeAudioMimeType strips codecs and normalizes Safari variants', () => {
  assert.equal(normalizeAudioMimeType('audio/webm;codecs=opus'), 'audio/webm');
  assert.equal(normalizeAudioMimeType('AUDIO/MP4; codecs=mp4a.40.2'), 'audio/mp4');
  assert.equal(normalizeAudioMimeType('audio/x-m4a'), 'audio/mp4');
  assert.equal(normalizeAudioMimeType(''), 'audio/webm');
});

test('extractBase64Payload removes data URL prefix and whitespace', () => {
  assert.equal(
    extractBase64Payload('data:audio/webm;codecs=opus;base64,GkXf oA==\n'),
    'GkXfoA=='
  );
  assert.equal(extractBase64Payload('AAAA'), 'AAAA');
});

test('validateAudioPayload accepts valid audio and rejects empty/unsupported/bad base64', () => {
  const ok = validateAudioPayload('audio/webm;codecs=opus', 'data:audio/webm;base64,GkXfoA==');
  assert.equal(ok.ok, true);
  if (ok.ok) {
    assert.equal(ok.mimeType, 'audio/webm');
    assert.equal(ok.audioBase64, 'GkXfoA==');
  }

  const empty = validateAudioPayload('audio/mp4', 'data:audio/mp4;base64,');
  assert.equal(empty.ok, false);
  if (!empty.ok) assert.equal(empty.code, 'EMPTY_AUDIO');

  const badMime = validateAudioPayload('text/plain', 'AAAA');
  assert.equal(badMime.ok, false);
  if (!badMime.ok) assert.equal(badMime.code, 'UNSUPPORTED_AUDIO_MIME');

  const badB64 = validateAudioPayload('audio/webm', 'not!valid!base64');
  assert.equal(badB64.ok, false);
  if (!badB64.ok) assert.equal(badB64.code, 'INVALID_BASE64');
});

test('mapMicrophoneError produces bilingual messages for permission and device failures', () => {
  const denied = mapMicrophoneError({ name: 'NotAllowedError' });
  assert.match(denied.zh, /權限/);
  assert.match(denied.th, /ไมโครโฟน/);

  const iframeDenied = mapMicrophoneError(
    { name: 'NotAllowedError', message: 'Permission denied' },
    { inIframe: true }
  );
  assert.equal(iframeDenied.suggestNewTab, true);
  assert.match(iframeDenied.zh, /在新分頁開啟/);
  assert.equal(iframeDenied.detail, 'NotAllowedError: Permission denied');

  const policyBlocked = mapMicrophoneError(
    { name: 'NotAllowedError', message: 'Permissions policy violation: microphone is not allowed in this document.' }
  );
  assert.equal(policyBlocked.suggestNewTab, true);
  assert.match(policyBlocked.zh, /iframe/);

  const sysDenied = mapMicrophoneError({ name: 'NotAllowedError', message: 'Permission denied by system' });
  assert.match(sysDenied.zh, /作業系統/);

  const missing = mapMicrophoneError({ name: 'NotFoundError' });
  assert.match(missing.zh, /找不到麥克風/);
});
