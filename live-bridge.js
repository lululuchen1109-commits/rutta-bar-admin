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
  let audioEngineData = null;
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
  let webSpeechRec = null;
  let webSpeechBuf = [];
  let webSpeechTimer = null;
  let activeCaptureEngine = 'offline_onnx'; // 'offline_onnx' | 'browser_speech'

  function emit(type, payload = {}) {
    listeners.forEach((fn) => {
      try { fn(type, payload); } catch (_) {}
    });
  }

  async function fetchJson(url, opts = {}, timeoutMs = 4000) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const extra = (url.startsWith('http://127.0.0.1') || url.startsWith('http://localhost')) ? { targetAddressSpace: 'loopback' } : {};
      const res = await fetch(url, { ...extra, ...opts, signal: ctrl.signal });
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

  let retryProbeTimer = null;

  function scheduleRetryProbe() {
    if (retryProbeTimer || online) return;
    retryProbeTimer = setTimeout(() => {
      retryProbeTimer = null;
      if (!online) probeEngine().catch(() => {});
    }, 1500);
  }

  async function probeEngine(opts = {}) {
    const host = window.location.hostname;
    const isLocalHost = host === '127.0.0.1' || host === 'localhost';
    const candidates = isLocalHost ? [''] : [DEFAULT_LOCAL, 'http://localhost:41730'];
    const timeoutMs = opts.interactive ? 3000 : (isLocalHost ? 2000 : 1200);
    for (const prefix of candidates) {
      const data = await fetchJson(`${prefix}/api/status`, {}, timeoutMs);
      if (data && data.clients && data.mcpEndpoint) {
        baseUrl = prefix;
        online = true;
        if (retryProbeTimer) { clearTimeout(retryProbeTimer); retryProbeTimer = null; }
        statusData = data;
        // Fetch sessions immediately without blocking primary UI on optional fallback /api/audio/engine!
        const sessRes = await fetchJson(`${prefix}/api/sessions`, {}, 2500);
        if (sessRes && Array.isArray(sessRes.sessions)) {
          sessionsData = sessRes.sessions;
        }
        emit('status', { online, status: statusData, sessions: sessionsData, audioEngine: audioEngineData });
        startPolling();
        // Load fallback audio engine status asynchronously in background
        fetchJson(`${prefix}/api/audio/engine`, {}, 3500).then((engRes) => {
          if (engRes) {
            audioEngineData = engRes;
            emit('status', { online, status: statusData, sessions: sessionsData, audioEngine: audioEngineData });
          }
        }).catch(() => {});
        return true;
      }
    }
    online = false;
    scheduleRetryProbe();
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
    emit('status', { online, status: statusData, sessions: sessionsData, audioEngine: audioEngineData });
    fetchJson(`${baseUrl}/api/audio/engine`, {}, 3500).then((engRes) => {
      if (engRes) audioEngineData = engRes;
    }).catch(() => {});
    return true;
  }

  let sseSource = null;
  let sseRefreshTimer = null;
  let pendingForegroundRefresh = false;
  let visibilityWired = false;

  function wireForegroundCatchup() {
    if (visibilityWired) return;
    visibilityWired = true;
    const onForeground = () => {
      if (!document.hidden && pendingForegroundRefresh && online) {
        pendingForegroundRefresh = false;
        refresh().catch(() => {});
      }
    };
    try { document.addEventListener('visibilitychange', onForeground); } catch {}
    try { window.addEventListener('focus', onForeground); } catch {}
  }

  function connectEventStream() {
    wireForegroundCatchup();
    if (sseSource || typeof EventSource === 'undefined' || !online) return;
    try {
      const es = new EventSource(`${baseUrl}/api/events`);
      sseSource = es;
      es.addEventListener('update', () => {
        if (document.hidden) {
          pendingForegroundRefresh = true;
          return;
        }
        if (sseRefreshTimer) clearTimeout(sseRefreshTimer);
        sseRefreshTimer = setTimeout(() => {
          sseRefreshTimer = null;
          if (document.hidden) {
            pendingForegroundRefresh = true;
            return;
          }
          if (online) refresh().catch(() => {});
        }, 60);
      });
      es.onerror = () => {
        try { es.close(); } catch {}
        sseSource = null;
      };
    } catch {}
  }

  function startPolling() {
    connectEventStream();
    if (pollTimer) return;
    pollTimer = setInterval(() => {
      if (!document.hidden && online) {
        if (!sseSource) connectEventStream();
        refresh().catch(() => {});
      }
    }, 15000);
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
      const extra = baseUrl.startsWith('http://127.0.0.1') ? { targetAddressSpace: 'loopback' } : {};
      const res = await fetch(`${baseUrl}/api/voice-capture`, {
        ...extra,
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

  async function ingestBrowserSpeechText(text) {
    const clean = String(text || '').trim();
    if (!clean || clean.length < 2 || !online) return;
    inFlightUploads += 1;
    setAmbientState('dispatching', '检测到停顿 · 自动整理并分发中（持续监听下一句）…');
    try {
      const res = await fetchJson(`${baseUrl}/api/ingest`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript: clean,
          source: 'browser_speech_live'
        })
      }, 8000);
      if (res && res.ok && !res.skipped) {
        lastTranscript = clean;
        lastSeq = res.session?.seq || null;
        await refresh();
        emit('dispatched', {
          transcript: clean,
          session: res.session,
          sttEngine: 'browser_speech_live'
        });
        setAmbientState('listening', `✓ 已自动送达已连 AI（#${lastSeq || ''}）· 持续监听中`);
      }
    } catch (err) {
      setAmbientState('listening', `后台分发异常：${err.message}`);
    } finally {
      inFlightUploads = Math.max(0, inFlightUploads - 1);
      if (ambientActive) setAmbientState(inFlightUploads > 0 ? 'dispatching' : 'listening', ambientNote);
    }
  }

  function flushBrowserSpeechNow() {
    if (webSpeechTimer) { clearTimeout(webSpeechTimer); webSpeechTimer = null; }
    const joined = webSpeechBuf.join(' ').trim();
    webSpeechBuf = [];
    if (joined.length >= 2) {
      ingestBrowserSpeechText(joined);
      return true;
    }
    return false;
  }

  function flushNow() {
    if (!ambientActive) return false;
    if (activeCaptureEngine === 'browser_speech') {
      return flushBrowserSpeechNow();
    }
    if (!speechChunks.length) return false;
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
    const hasOfflineStt = Boolean(audioEngineData?.ok || statusData?.hasLocalWhisper);
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

    // Cross-platform zero-dependency fallback (Windows / fresh Mac without Python/ONNX/Whisper)
    if (!hasOfflineStt && SR) {
      try {
        activeCaptureEngine = 'browser_speech';
        webSpeechBuf = [];
        webSpeechRec = new SR();
        webSpeechRec.lang = (navigator.language || '').toLowerCase().startsWith('en') ? 'en-US' : 'zh-CN';
        webSpeechRec.continuous = true;
        webSpeechRec.interimResults = true;
        webSpeechRec.onresult = (event) => {
          let interim = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const chunk = (event.results[i][0]?.transcript || '').trim();
            if (!chunk) continue;
            if (event.results[i].isFinal) {
              webSpeechBuf.push(chunk);
              if (webSpeechTimer) clearTimeout(webSpeechTimer);
              webSpeechTimer = setTimeout(() => { flushBrowserSpeechNow(); }, 2800);
            } else {
              interim += chunk;
            }
          }
          isSpeaking = Boolean(interim || webSpeechBuf.length);
          currentLevel = interim ? 0.65 : 0.15;
          emit('level', { level: currentLevel, rms: 0.04, isSpeaking });
          if (interim) {
            setAmbientState('speaking', `正在识别：${interim.slice(0, 32)}…`);
          }
        };
        webSpeechRec.onend = () => {
          if (ambientActive && activeCaptureEngine === 'browser_speech') {
            try { webSpeechRec.start(); } catch (_) {}
          }
        };
        webSpeechRec.onerror = (ev) => {
          if (ev?.error === 'not-allowed') {
            ambientActive = false;
            setAmbientState('off', '麦克风权限被拒绝，请在浏览器地址栏允许麦克风');
          }
        };
        webSpeechRec.start();
        ambientActive = true;
        setAmbientState('listening', '● 24h 浏览器实时语音识别已就绪（免装 Python/Whisper · 停顿自动推送）');
        return { ok: true, engine: 'browser_speech' };
      } catch (err) {
        return { ok: false, error: err?.message || 'speech_recognition_failed' };
      }
    }

    activeCaptureEngine = 'offline_onnx';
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
    if (activeCaptureEngine === 'browser_speech') {
      flushBrowserSpeechNow();
      ambientActive = false;
      isSpeaking = false;
      currentLevel = 0;
      try { webSpeechRec && webSpeechRec.stop(); } catch (_) {}
      webSpeechRec = null;
      setAmbientState('off', '已静音暂停 · 随时一键恢复 24h 自动拾音');
      return;
    }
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

  async function recordShortWav(seconds = 4.0) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      return { ok: false, error: 'mic_unavailable' };
    }
    let stream = null;
    let ctx = null;
    let proc = null;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
      });
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
      if (ctx.state === 'suspended') await ctx.resume().catch(() => {});
      const src = ctx.createMediaStreamSource(stream);
      proc = ctx.createScriptProcessor(4096, 1, 1);
      const chunks = [];
      proc.onaudioprocess = (e) => { chunks.push(new Float32Array(e.inputBuffer.getChannelData(0))); };
      src.connect(proc);
      proc.connect(ctx.destination);
      await new Promise((r) => setTimeout(r, Math.max(2000, seconds * 1000)));
      const sr = ctx.sampleRate || 48000;
      proc.disconnect();
      stream.getTracks().forEach((tr) => tr.stop());
      ctx.close().catch(() => {});
      return { ok: true, wavBuf: encodeWav16k(chunks, sr) };
    } catch (err) {
      try { proc && proc.disconnect(); } catch (_) {}
      try { stream && stream.getTracks().forEach((tr) => tr.stop()); } catch (_) {}
      try { ctx && ctx.close(); } catch (_) {}
      return { ok: false, error: err?.message || 'mic_denied' };
    }
  }

  async function enrollVoiceprintFromMic({ name, role = '', speakerId = '', seconds = 4.0, append = false }) {
    if (!online) return { ok: false, error: 'offline' };
    const rec = await recordShortWav(seconds);
    if (!rec.ok) return rec;
    const sid = speakerId || `spk_${Date.now().toString(36)}`;
    const extra = baseUrl.startsWith('http://127.0.0.1') ? { targetAddressSpace: 'loopback' } : {};
    const res = await fetch(`${baseUrl}/api/voiceprints/enroll`, {
      ...extra,
      method: 'POST',
      headers: {
        'Content-Type': 'audio/wav',
        'X-Speaker-Id': sid,
        'X-Speaker-Name': encodeURIComponent(name || '成员'),
        'X-Speaker-Role': encodeURIComponent(role || ''),
        'X-Append': append ? '1' : '0'
      },
      body: rec.wavBuf
    });
    const out = await res.json();
    await refresh();
    return out;
  }

  async function deleteVoiceprint(speakerId) {
    if (!online) return { ok: false, error: 'offline' };
    const out = await fetchJson(`${baseUrl}/api/voiceprints/delete`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ speakerId })
    }, 6000);
    await refresh();
    return out || { ok: false };
  }

  async function processAudioFile(file) {
    if (!online || !file) return { ok: false, error: 'offline_or_no_file' };
    const buf = await file.arrayBuffer();
    const extra = baseUrl.startsWith('http://127.0.0.1') ? { targetAddressSpace: 'loopback' } : {};
    const res = await fetch(`${baseUrl}/api/audio/process-file`, {
      ...extra,
      method: 'POST',
      headers: {
        'Content-Type': 'application/octet-stream',
        'X-Filename': encodeURIComponent(file.name || 'meeting.wav')
      },
      body: buf
    });
    const out = await res.json();
    await refresh();
    if (out && out.ok) {
      emit('dispatched', {
        transcript: out.diarized?.transcript || '',
        session: out.session,
        sttEngine: 'onnx_multi_speaker'
      });
    }
    return out;
  }

  async function toggleNativeDaemon(enable) {
    if (!online) return { ok: false, error: 'offline' };
    const ep = enable ? '/api/audio/native-daemon/start' : '/api/audio/native-daemon/stop';
    const out = await fetchJson(`${baseUrl}${ep}`, { method: 'POST' }, 5000);
    await refresh();
    return out || { ok: false };
  }

  async function recomputeAgent() {
    if (!online) return { ok: false, error: 'offline' };
    const out = await fetchJson(`${baseUrl}/api/agent/recompute`, { method: 'POST' }, 120000);
    await refresh();
    return out || { ok: false };
  }

  async function queryAgent(query) {
    if (!online) return { ok: false, error: 'offline' };
    const out = await fetchJson(`${baseUrl}/api/agent/query`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query })
    }, 8000);
    return out || { ok: false };
  }

  async function rebuildMemoryIndex() {
    if (!online) return { ok: false, error: 'offline' };
    const out = await fetchJson(`${baseUrl}/api/memory/rebuild`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ forceAll: true })
    }, 30000);
    await refresh();
    return out || { ok: false };
  }

  async function connectNotion(token) {
    if (!online) return { ok: false, error: 'offline' };
    const out = await fetchJson(`${baseUrl}/api/notion/connect`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token })
    }, 25000);
    await refresh();
    return out || { ok: false, error: 'network_error' };
  }

  async function saveNotionOAuthApp(payload) {
    if (!online) return { ok: false, error: 'offline' };
    const out = await fetchJson(`${baseUrl}/api/notion/oauth/app-config`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload || {})
    }, 10000);
    await refresh();
    return out || { ok: false };
  }

  async function disconnectNotion() {
    if (!online) return { ok: false, error: 'offline' };
    const out = await fetchJson(`${baseUrl}/api/notion/disconnect`, { method: 'POST' }, 8000);
    await refresh();
    return out || { ok: false };
  }

  async function scanNotion() {
    if (!online) return { ok: false, error: 'offline' };
    const out = await fetchJson(`${baseUrl}/api/notion/scan`, { method: 'POST' }, 25000);
    await refresh();
    return out || { ok: false };
  }

  async function updateNotionConfig(patch) {
    if (!online) return { ok: false, error: 'offline' };
    const out = await fetchJson(`${baseUrl}/api/notion/config`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch || {})
    }, 10000);
    await refresh();
    return out || { ok: false };
  }

  async function bootstrapNotion(parentPageId = '') {
    if (!online) return { ok: false, error: 'offline' };
    const out = await fetchJson(`${baseUrl}/api/notion/bootstrap`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ parentPageId })
    }, 35000);
    await refresh();
    return out || { ok: false };
  }

  async function previewNotionSync(opts = {}) {
    if (!online) return { ok: false, error: 'offline' };
    const out = await fetchJson(`${baseUrl}/api/notion/preview`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(opts)
    }, 15000);
    return out || { ok: false };
  }

  async function confirmAndSyncNotion(opts = {}) {
    if (!online) return { ok: false, error: 'offline' };
    const out = await fetchJson(`${baseUrl}/api/notion/confirm-and-sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(opts)
    }, 60000);
    await refresh();
    return out || { ok: false };
  }

  async function syncNotionNow(opts = {}) {
    if (!online) return { ok: false, error: 'offline' };
    const out = await fetchJson(`${baseUrl}/api/notion/sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(opts)
    }, 45000);
    await refresh();
    return out || { ok: false };
  }

  async function undoNotionAction(undoId) {
    if (!online) return { ok: false, error: 'offline' };
    const out = await fetchJson(`${baseUrl}/api/notion/undo`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ undoId })
    }, 20000);
    await refresh();
    return out || { ok: false };
  }

  async function dismissNotionNotification(notificationId = '') {
    if (!online) return { ok: false, error: 'offline' };
    const out = await fetchJson(`${baseUrl}/api/notion/notifications/dismiss`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ notificationId })
    }, 8000);
    await refresh();
    return out || { ok: false };
  }

  async function getNotionBriefing(opts = {}) {
    if (!online) return { ok: false, error: 'offline' };
    const out = await fetchJson(`${baseUrl}/api/notion/briefing`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(opts || {})
    }, 15000);
    return out || { ok: false };
  }

  async function launchRuttaBars() {
    if (!online) return { ok: false, error: 'offline' };
    const out = await fetchJson(`${baseUrl}/api/bridge/ruttabars/launch`, { method: 'POST' }, 8000);
    await refresh();
    return out || { ok: false };
  }

  async function syncRuttaBarsNow() {
    if (!online) return { ok: false, error: 'offline' };
    const out = await fetchJson(`${baseUrl}/api/bridge/ruttabars/sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({})
    }, 15000);
    await refresh();
    return out || { ok: false };
  }

  async function getRawTranscriptCatalog() {
    if (!online) return { ok: false, error: 'offline' };
    const out = await fetchJson(`${baseUrl}/api/raw-transcripts`, {}, 6000);
    return out || { ok: false };
  }

  async function getRawTranscriptDay(day = 'latest') {
    if (!online) return { ok: false, error: 'offline' };
    const safeDay = day || 'latest';
    const out = await fetchJson(`${baseUrl}/api/raw-transcripts/${encodeURIComponent(safeDay)}`, {}, 8000);
    return out || { ok: false };
  }

  window.RuttaLive = {
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    probe: probeEngine,
    refresh,
    isOnline: () => online,
    getBaseUrl: () => baseUrl,
    getStatus: () => statusData,
    getSessions: () => sessionsData,
    getAudioEngine: () => audioEngineData,
    getAmbientState,
    installClient,
    uninstallClient,
    updateProfile,
    startAmbient,
    stopAmbient,
    flushNow,
    enrollVoiceprintFromMic,
    deleteVoiceprint,
    processAudioFile,
    toggleNativeDaemon,
    recomputeAgent,
    queryAgent,
    rebuildMemoryIndex,
    connectNotion,
    saveNotionOAuthApp,
    disconnectNotion,
    scanNotion,
    updateNotionConfig,
    bootstrapNotion,
    confirmAndSyncNotion,
    previewNotionSync,
    syncNotionNow,
    undoNotionAction,
    dismissNotionNotification,
    getNotionBriefing,
    launchRuttaBars,
    syncRuttaBarsNow,
    getRawTranscriptCatalog,
    getRawTranscriptDay
  };
})();
