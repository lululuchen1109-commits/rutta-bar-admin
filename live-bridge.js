/* Rutta Bar R1 (v44) · Live Local Engine Bridge & 24h Continuous Hands-Free Capture
 * - Auto-detects local Rutta engine (same-origin on 127.0.0.1:41730 or loopback probe)
 * - Gracefully stays silent when opened as a pure static GitHub Pages preview
 * - Implements 24h continuous Mac mic ambient VAD loop:
 *     0.85s pre-roll -> speech detect -> 3.5s silence auto-slice (or 75s rolling chunk)
 *     -> background 16kHz WAV upload -> offline Whisper STT -> auto-push to Antigravity / Codex
 *     (mic stays continuously live; user NEVER clicks "Send" per clip!)
 */
(() => {
  'use strict';

  const DEFAULT_LOCAL = 'http://127.0.0.1:41730';
  const listeners = new Set();

  let baseUrl = '';
  let online = false;
  let statusData = null;
  let sessionsData = [];
  let pollTimer = null;

  // 24h Continuous Ambient Capture State
  let ambientActive = false;
  let ambientMode = 'off'; // 'off' | 'listening' | 'speaking' | 'dispatching'
  let ambientNote = '';
  let lastTranscript = '';
  let lastSeq = null;
  let audioCtx = null;
  let micStream = null;
  let processor = null;
  let preRollChunks = [];
  let speechChunks = [];
  let isSpeaking = false;
  let voiceFrames = 0;
  let silenceSince = 0;
  let speechStartTs = 0;
  let inFlightUploads = 0;
  let currentLevel = 0;

  function emit(type, payload = {}) {
    listeners.forEach((fn) => {
      try { fn(type, payload); } catch (_) {}
    });
  }

  async function fetchJson(url, opts = {}, timeoutMs = 4000) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const res = await fetch(url, { ...opts, signal: ctrl.signal });
      if (!res.ok) return null;
      return await res.json();
    } catch (_) {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  function encodeWav16k(chunks, inputSampleRate) {
    let totalLen = 0;
    for (const c of chunks) totalLen += c.length;
    const merged = new Float32Array(totalLen);
    let off = 0;
    for (const c of chunks) { merged.set(c, off); off += c.length; }
    const targetRate = 16000;
    const ratio = (inputSampleRate || 48000) / targetRate;
    const outLen = Math.max(1, Math.floor(merged.length / ratio));
    const samples = new Int16Array(outLen);
    for (let i = 0; i < outLen; i++) {
      const s = Math.max(-1, Math.min(1, merged[Math.min(merged.length - 1, Math.floor(i * ratio))]));
      samples[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
    }
    const buffer = new ArrayBuffer(44 + samples.length * 2);
    const view = new DataView(buffer);
    const w = (o, str) => { for (let i = 0; i < str.length; i++) view.setUint8(o + i, str.charCodeAt(i)); };
    w(0, 'RIFF');
    view.setUint32(4, 36 + samples.length * 2, true);
    w(8, 'WAVE');
    w(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, targetRate, true);
    view.setUint32(28, targetRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    w(36, 'data');
    view.setUint32(40, samples.length * 2, true);
    new Int16Array(buffer, 44).set(samples);
    return buffer;
  }

  function setAmbientState(mode, note = '') {
    ambientMode = mode;
    if (note !== undefined && note !== null) ambientNote = note;
    emit('ambient', getAmbientState());
  }

  function getAmbientState() {
    return {
      active: ambientActive,
      mode: ambientMode,
      isSpeaking,
      inFlightUploads,
      level: currentLevel,
      note: ambientNote,
      lastTranscript,
      lastSeq
    };
  }

  async function probeEngine() {
    const host = window.location.hostname;
    const isLocalHost = host === '127.0.0.1' || host === 'localhost';
    const candidates = isLocalHost ? [''] : [DEFAULT_LOCAL];
    for (const prefix of candidates) {
      const data = await fetchJson(`${prefix}/api/status`, {}, isLocalHost ? 2000 : 900);
      if (data && data.clients && data.mcpEndpoint) {
        baseUrl = prefix;
        online = true;
        statusData = data;
        const sessRes = await fetchJson(`${prefix}/api/sessions`, {}, 2500);
        if (sessRes && Array.isArray(sessRes.sessions)) {
          sessionsData = sessRes.sessions;
        }
        emit('status', { online, status: statusData, sessions: sessionsData });
        startPolling();
        return true;
      }
    }
    online = false;
    return false;
  }

  async function refresh() {
    if (!online) {
      return probeEngine();
    }
    const [st, sessRes] = await Promise.all([
      fetchJson(`${baseUrl}/api/status`, {}, 2500),
      fetchJson(`${baseUrl}/api/sessions`, {}, 2500)
    ]);
    if (!st) return false;
    statusData = st;
    if (sessRes && Array.isArray(sessRes.sessions)) {
      sessionsData = sessRes.sessions;
    }
    emit('status', { online, status: statusData, sessions: sessionsData });
    return true;
  }

  function startPolling() {
    if (pollTimer) return;
    pollTimer = setInterval(() => {
      if (!document.hidden && online) refresh().catch(() => {});
    }, 6000);
  }

  async function installClient(clientId, opts = {}) {
    if (!online) return { ok: false, offline: true };
    const res = await fetchJson(`${baseUrl}/api/client/${encodeURIComponent(clientId)}/install`, { method: 'POST' }, 8000);
    if (!opts.skipRefresh) await refresh();
    return res || { ok: false, error: 'request_failed' };
  }

  async function uninstallClient(clientId, opts = {}) {
    if (!online) return { ok: false, offline: true };
    const res = await fetchJson(`${baseUrl}/api/client/${encodeURIComponent(clientId)}/uninstall`, { method: 'POST' }, 8000);
    if (!opts.skipRefresh) await refresh();
    return res || { ok: false, error: 'request_failed' };
  }

  async function updateProfile(patch) {
    if (!online) return { ok: false, offline: true };
    const res = await fetchJson(`${baseUrl}/api/profile`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch || {})
    }, 4000);
    await refresh();
    return res || { ok: false };
  }

  async function dispatchUtteranceInBackground(chunks, sampleRate) {
    if (!chunks.length || !online) return;
    const wavBuf = encodeWav16k(chunks, sampleRate);
    inFlightUploads += 1;
    setAmbientState('dispatching', '检测到停顿 · 本机 Whisper 离线转写并自动分发中（持续监听下一句）…');
    try {
      const res = await fetch(`${baseUrl}/api/voice-capture`, {
        method: 'POST',
        headers: { 'Content-Type': 'audio/wav' },
        body: wavBuf
      });
      const out = await res.json();
      if (out && out.ok) {
        lastTranscript = out.transcript || '';
        lastSeq = out.session?.seq || null;
        await refresh();
        emit('dispatched', {
          transcript: lastTranscript,
          session: out.session,
          sttEngine: out.sttEngine || 'local_whisper_small'
        });
        setAmbientState(
          isSpeaking ? 'speaking' : 'listening',
          `✓ 已自动送达 Antigravity（#${lastSeq || ''}）· 持续监听中`
        );
      } else if (out && out.error && out.error !== 'silence_only') {
        setAmbientState(isSpeaking ? 'speaking' : 'listening', `提示：${out.error} · 持续监听中`);
      }
    } catch (err) {
      setAmbientState(isSpeaking ? 'speaking' : 'listening', `后台分发异常：${err.message}`);
    } finally {
      inFlightUploads = Math.max(0, inFlightUploads - 1);
      if (ambientActive && !isSpeaking) {
        setAmbientState(inFlightUploads > 0 ? 'dispatching' : 'listening', ambientNote);
      }
    }
  }

  function flushNow() {
    if (!ambientActive || !speechChunks.length) return false;
    const toSend = speechChunks;
    const sr = audioCtx ? audioCtx.sampleRate : 48000;
    speechChunks = [];
    isSpeaking = false;
    voiceFrames = 0;
    silenceSince = 0;
    dispatchUtteranceInBackground(toSend, sr);
    return true;
  }

  async function startAmbient() {
    if (ambientActive) return { ok: true, alreadyActive: true };
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      return { ok: false, error: 'mic_unavailable' };
    }
    try {
      micStream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
      });
      const AC = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AC();
      if (audioCtx.state === 'suspended') {
        await audioCtx.resume().catch(() => {});
      }
      const src = audioCtx.createMediaStreamSource(micStream);
      processor = audioCtx.createScriptProcessor(4096, 1, 1);
      preRollChunks = [];
      speechChunks = [];
      isSpeaking = false;
      voiceFrames = 0;
      silenceSince = 0;

      processor.onaudioprocess = (e) => {
        if (!ambientActive) return;
        const raw = e.inputBuffer.getChannelData(0);
        const frame = new Float32Array(raw);
        let sum = 0;
        for (let i = 0; i < frame.length; i++) sum += frame[i] * frame[i];
        const rms = Math.sqrt(sum / frame.length);
        currentLevel = Math.min(1, rms * 16);
        emit('level', { level: currentLevel, rms, isSpeaking });

        if (!isSpeaking) {
          preRollChunks.push(frame);
          if (preRollChunks.length > 10) preRollChunks.shift(); // ~0.85s pre-roll
          if (rms > 0.017) {
            voiceFrames += 1;
            if (voiceFrames >= 3) {
              isSpeaking = true;
              speechStartTs = Date.now();
              silenceSince = 0;
              speechChunks = [...preRollChunks];
              preRollChunks = [];
              setAmbientState('speaking', '正在拾音… 说完停顿 3.5 秒自动切段分发（无需手动点发送）');
            }
          } else {
            voiceFrames = Math.max(0, voiceFrames - 1);
          }
        } else {
          speechChunks.push(frame);
          const elapsedSec = (Date.now() - speechStartTs) / 1000;
          if (rms > 0.015) {
            silenceSince = 0;
          } else {
            if (!silenceSince) silenceSince = Date.now();
            if ((Date.now() - silenceSince >= 3500 && elapsedSec >= 1.5) || elapsedSec >= 75) {
              flushNow();
            }
          }
        }
      };

      src.connect(processor);
      processor.connect(audioCtx.destination);
      ambientActive = true;
      setAmbientState('listening', '● 24h 自动拾音已就绪 · 说完停顿 3.5 秒自动推送至 Antigravity');
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err?.name || err?.message || 'mic_denied' };
    }
  }

  function stopAmbient() {
    if (!ambientActive) return;
    if (isSpeaking && speechChunks.length > 6) {
      flushNow();
    }
    ambientActive = false;
    isSpeaking = false;
    currentLevel = 0;
    try { processor && processor.disconnect(); } catch (_) {}
    try { micStream && micStream.getTracks().forEach((tr) => tr.stop()); } catch (_) {}
    try { audioCtx && audioCtx.close(); } catch (_) {}
    processor = null;
    micStream = null;
    audioCtx = null;
    setAmbientState('off', '已静音暂停 · 随时一键恢复 24h 自动拾音');
  }

  window.RuttaLive = {
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    probe: probeEngine,
    refresh,
    isOnline: () => online,
    getBaseUrl: () => baseUrl,
    getStatus: () => statusData,
    getSessions: () => sessionsData,
    getAmbientState,
    installClient,
    uninstallClient,
    updateProfile,
    startAmbient,
    stopAmbient,
    flushNow
  };
})();
