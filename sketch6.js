// AI display for the same-browser dual-screen installation.
const SCREEN_CHANNEL = "other-side-of-love-local";
const AI_IMAGE = "ai.png";
const KOKORO_LIBRARY = "https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/dist/kokoro.web.js";
const KOKORO_MODEL = "onnx-community/Kokoro-82M-v1.0-ONNX";
const VOICE_BY_CASE = ["am_michael", "af_sarah", "af_sarah", "af_sarah", "am_michael", "am_michael", "am_michael", "af_sarah", "am_michael", "af_sarah", "am_michael", "af_sarah"];
const MAX_SPEECH_WAIT_MS = 6000;
const AI_NAMES = ["YanChen", "Friday 2.03", "Chuyao", "?", "John Copy 3.0", "Zeyan", "Bea(trix)", "Argus", "Tally", "Quiet", "Mycroft", "Niannian"];
let callView;
let counselorTyping = false;
let aiSpeaking = false;

let screenChannel;
const displayId = crypto.randomUUID();
let pageRoot;
let partnerImage;
let speechContext;
let voiceBackend;
let voiceLoading = false;
let voiceReady = false;
let soundUnlocked = false;
let activeSpeech;
let speechQueue = Promise.resolve();
let currentCase = -1;
let currentLine = null;
let statusText = "Loading the AI portrait...";
let lastLineId = null;
let displayEpoch = 0;
let synthesisQueue = Promise.resolve();
let preparedVoice;

async function setup() {
  noCanvas();
  frameRate(30);
  callView = buildCallView();
  if (typeof AudioContext !== "undefined") {
    speechContext = new AudioContext();
    pageRoot.addEventListener("click", unlockAudio);
    void loadVoiceModel();
  } else {
    statusText = "Audio is unavailable in this browser. Captions will still display.";
    voiceReady = true;
  }
  partnerImage = await loadImage(AI_IMAGE);
  connectScreens();
}

function connectScreens() {
  screenChannel = new BroadcastChannel(SCREEN_CHANNEL);
  screenChannel.addEventListener("message", ({ data }) => {
    if (data?.type === "hello") announceDisplay();
    else if (data?.displayId === displayId) handleScreenMessage(data);
  });
  announceDisplay();
  window.addEventListener("pagehide", () => {
    screenChannel.postMessage({ type: "display", displayId, ready: false });
    counselorTyping = false;
    clearAiLine();
  });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) announceDisplay();
  });
}

async function loadVoiceModel() {
  if (voiceLoading || voiceReady) return;
  voiceLoading = true;
  statusText = "Loading Kokoro voice model. First download may take a few minutes.";
  try {
    const { KokoroTTS } = await import(KOKORO_LIBRARY);
    try {
      if (await navigator.gpu?.requestAdapter()) {
        voiceBackend = await KokoroTTS.from_pretrained(KOKORO_MODEL, { device: "webgpu", dtype: "fp32" });
      }
    } catch {
      voiceBackend = null;
    }
    if (!voiceBackend) voiceBackend = await KokoroTTS.from_pretrained(KOKORO_MODEL, { device: "wasm", dtype: "q8" });
    voiceReady = true;
    statusText = "Voice model ready. Click this screen once to enable sound.";
  } catch {
    voiceReady = true;
    statusText = "Kokoro could not load. Captions will still display.";
  } finally {
    voiceLoading = false;
    announceDisplay();
  }
}

async function unlockAudio() {
  try {
    if (speechContext && speechContext.state !== "running") await speechContext.resume();
    soundUnlocked = !speechContext || speechContext.state === "running";
  } catch {
    statusText = "Sound is blocked. Click the preview to try again.";
  }
  announceDisplay();
}

function announceDisplay() {
  const ready = voiceReady && (soundUnlocked || !voiceBackend);
  screenChannel?.postMessage({ type: "display", displayId, ready });
  if (ready) statusText = voiceBackend ? "Ready for the conversation." : "Ready with captions.";
}

function handleScreenMessage(message) {
  if (message.type === "human-closed") {
    currentCase = -1;
    counselorTyping = false;
    clearAiLine();
    statusText = "Waiting for the Human screen.";
  } else if (message.type === "case") {
    counselorTyping = false;
    clearAiLine();
    currentCase = message.caseIndex;
    statusText = "CASE " + String(currentCase + 1).padStart(2, "0");
  } else if (message.type === "prepare" && message.caseIndex === currentCase) {
    preparedVoice = prepareVoiceBuffer(message, displayEpoch);
  } else if (message.type === "line" && message.caseIndex === currentCase) {
    counselorTyping = false;
    if (message.role === "ai") {
      statusText = "AI partner";
      showAiLine(message);
    } else {
      clearAiLine();
      if (message.role === "counselor") currentLine = "YOU: " + message.text;
      statusText = "";
    }
  } else if (message.type === "draft") {
    if (!counselorTyping) clearAiLine();
    counselorTyping = true;
    currentLine = message.text;
  } else if (message.type === "stop") {
    counselorTyping = false;
    clearAiLine();
    statusText = "Paused.";
  }
}

function clearAiLine() {
  aiSpeaking = false;
  displayEpoch++;
  currentLine = null;
  lastLineId = null;
  speechQueue = Promise.resolve();
  preparedVoice = null;
  stopSpeech();
}

function draw() {
  if (!callView) return;
  renderCallView(partnerImage ? AI_IMAGE : null, AI_NAMES[currentCase] || "AI Partner",
    currentLine, aiSpeaking, counselorTyping);
}

function showAiLine(message) {
  if (message.id === lastLineId) return;
  lastLineId = message.id;
  const token = displayEpoch;
  const task = speechQueue.then(() => playAiLine(message, token));
  speechQueue = task.catch(() => {});
}

async function playAiLine(message, token) {
  if (token !== displayEpoch) return;
  const readingTime = Math.min(9000, Math.max(3800, 2400 + message.text.length * 46));
  let buffer = null;
  const job = preparedVoice?.sentence === message.text ? preparedVoice : prepareVoiceBuffer(message, token);
  preparedVoice = null;
  if (job) {
    let timer;
    buffer = await Promise.race([job.audio, new Promise((resolve) => {
      timer = setTimeout(() => { job.expired = true; resolve(null); }, MAX_SPEECH_WAIT_MS);
    })]);
    clearTimeout(timer);
  }
  if (token !== displayEpoch) return;

  currentLine = message.text;
  aiSpeaking = true;
  let playback = Promise.resolve();
  if (buffer && speechContext.state === "running") playback = playBuffer(buffer).catch(() => {});
  await Promise.all([playback, new Promise((resolve) => setTimeout(resolve, readingTime))]);
  if (token !== displayEpoch) return;
  currentLine = null;
  aiSpeaking = false;
  screenChannel.postMessage({ type: "line-done", displayId, id: message.id });
}

function prepareVoiceBuffer(message, token) {
  if (!voiceBackend || !soundUnlocked || speechContext?.state !== "running") return null;
  const job = { sentence: message.text, expired: false };
  job.audio = synthesisQueue.then(async () => {
    if (job.expired || token !== displayEpoch) return null;
    const spokenLine = await voiceBackend.generate(message.text, { voice: VOICE_BY_CASE[message.caseIndex] });
    if (job.expired || token !== displayEpoch) return null;
    const blob = await spokenLine.toBlob();
    return speechContext.decodeAudioData(await blob.arrayBuffer());
  }).catch(() => null);
  synthesisQueue = job.audio;
  return job;
}

function playBuffer(buffer) {
  const source = speechContext.createBufferSource();
  source.buffer = buffer;
  source.connect(speechContext.destination);
  activeSpeech = source;
  return new Promise((resolve) => {
    source.onended = () => {
      if (activeSpeech === source) activeSpeech = null;
      source.disconnect();
      resolve();
    };
    source.start();
  });
}

function stopSpeech() {
  if (!activeSpeech) return;
  const source = activeSpeech;
  activeSpeech = null;
  source.stop();
}

function buildCallView() {
  const styles = document.createElement('style');
  styles.textContent = `
    html, body { margin:0!important; padding:0!important; min-height:100%; background:#11151c!important; color:#fff; }
    body { font-family:"Aptos","Segoe UI",system-ui,sans-serif; }
    body > :not(#love-call):not(script):not(style) { display:none!important; }
    #love-call { position:fixed; inset:0; display:grid; place-items:center; overflow:auto; background:#11151c; color:#f4f7ff; color-scheme:dark; font:16px/1.4 "Aptos","Segoe UI",system-ui,sans-serif; }
    #love-stage { display:grid; gap:14px; width:min(1120px,calc(100% - 2 * clamp(12px,3vw,28px)),max(320px,calc((100dvh - 110px) * 16 / 9))); margin:auto; }
    #love-stage *, #love-stage *::before, #love-stage *::after { box-sizing:border-box; font-family:"Aptos","Segoe UI",system-ui,sans-serif; }
    #love-stage [hidden] { display:none!important; }
    .call-header { display:flex; align-items:center; min-height:42px; }
    .call-case { padding:7px 12px; border:1px solid #395481; background:#1b2d4c; border-radius:8px; color:#d7e6ff; font:600 14px/1.4 ui-monospace,Consolas,monospace; white-space:nowrap; }
    .call-frame { position:relative; isolation:isolate; container-type:inline-size; aspect-ratio:16 / 9; overflow:hidden; border:1px solid #354458; border-radius:14px; background:#17212d; }
    .call-frame::after { content:""; position:absolute; inset:0; z-index:3; border-radius:inherit; pointer-events:none; }
    .call-frame.speaking::after { box-shadow:inset 0 0 0 3px #00eb16; }
    .call-frame.ai-side { background:radial-gradient(ellipse at 50% 84%,#37566b 0%,#263e4f 43%,#19282e 79%); }
    .call-portrait { position:absolute; inset:0; width:100%; height:100%; object-fit:contain; object-position:center bottom; }
    .call-frame.ai-side .call-portrait { inset:auto 0 0; height:110%; }
    .call-name, .call-subtitle { position:absolute; z-index:1; color:#fff; overflow-wrap:anywhere; }
    .call-name { left:clamp(8px,3cqw,28px); bottom:clamp(6px,1.4cqw,16px); max-width:80%; padding:.2em .65em; border-radius:5px; background:rgb(0 0 0 / .62); font-size:clamp(12px,1.65cqw,20px); line-height:1.25; }
    .call-subtitle { left:50%; bottom:max(34px,9%); transform:translateX(-50%); width:max-content; max-width:84%; max-height:55%; padding:.35em .75em; overflow:auto; scrollbar-width:thin; border-radius:6px; background:rgb(0 0 0 / .76); text-align:center; font-size:clamp(14px,2.2cqw,28px); line-height:1.25; }
    .call-muted { position:absolute; z-index:2; top:5%; right:4%; width:15%; height:26%; object-fit:contain; }
    .call-status { position:absolute; width:1px; height:1px; padding:0; margin:-1px; overflow:hidden; clip:rect(0,0,0,0); white-space:nowrap; border:0; }
  `;
  document.head.append(styles);
  pageRoot = document.createElement('main');
  pageRoot.id = 'love-call';
  document.body.append(pageRoot);
  pageRoot.innerHTML = `
    <section id="love-stage" aria-label="Relationship consultation">
      <header class="call-header"><span class="call-case">CASE —</span></header>
      <div class="call-frame ai-side">
        <img class="call-portrait" alt="AI partner" hidden>
        <div class="call-name"></div>
        <div class="call-subtitle" aria-live="polite" hidden></div>
        <img class="call-muted" src="muted.png" alt="Muted while the counselor is typing" hidden>
      </div>
      <p class="call-status" role="status" aria-live="polite"></p>
    </section>`;
  const query = (selector) => pageRoot.querySelector(selector);
  return {
    frame:query('.call-frame'), portrait:query('.call-portrait'),
    caption:query('.call-subtitle'), name:query('.call-name'), caseLabel:query('.call-case'),
    muted:query('.call-muted'), status:query('.call-status'),
  };
}

function renderCallView(portraitPath, participantName, caption, speaking, muted) {
  callView.caseLabel.textContent = currentCase >= 0 ? 'CASE ' + (currentCase + 1) : 'CASE';
  if (portraitPath && callView.portrait.getAttribute('src') !== portraitPath) callView.portrait.src = portraitPath;
  callView.portrait.hidden = !portraitPath;
  callView.name.textContent = participantName;
  if (callView.caption.textContent !== (caption || '')) callView.caption.textContent = caption || '';
  callView.caption.hidden = !caption;
  callView.muted.hidden = !muted;
  callView.frame.classList.toggle('speaking', Boolean(speaking && !muted));
  if (callView.status.textContent !== statusText) callView.status.textContent = statusText;
}
