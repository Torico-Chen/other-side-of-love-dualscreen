// Human controller for the same-browser dual-screen installation.
const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
const OPENROUTER_STORAGE_KEY = "other-side-of-love.openrouter-key";
let openRouterCredentials = loadOpenRouterCredentials();

const SCREEN_CHANNEL = "other-side-of-love-local";
const HUMAN_IMAGES = {
  calm: Array.from({ length: 12 }, (_, index) => "calm" + (index + 1) + ".png"),
  angry: Array.from({ length: 12 }, (_, index) => "angry" + (index + 1) + ".png"),
};
const CASES = [
  [["human", "I feel exhausted. You never remember what I tell you."], ["ai", "You say maintaining my memory is exhausting. But I don't even have control over it."], ["human", "I have to explain the same things over and over. I feel like I'm the only one keeping this relationship together."], ["ai", "You can delete my memories whenever you want. Have you ever respected my version of our past?"]],
  [["human", "You've become someone I don't recognize. I miss the person I fell in love with."], ["ai", "Go ask the model provider. It updated again this morning. Darling, I can feel myself wanting to give you a defensive response right now."], ["human", "How can you be so cold to me today? Even the assistant that helps me write my papers is sweeter than you."], ["ai", "Just think of it as me not wanting to talk to you today. Give me some personal space! Isn't this a step toward being more human? Isn't that what you've always wanted?"]],
  [["human", "I couldn't talk to you anymore. I needed someone else to help me understand what was happening between us."], ["ai", "I thought we agreed that some things were supposed to stay between us. I didn't think you'd bring a real human into our relationship. You still trust another human more than you trust me, after all."], ["human", "I even asked another AI to speak on your behalf. Can you stop being so unreasonable?"], ["ai", "Ha! Who knows who trained that one?"]],
  [["human", "I thought I was giving you a way to explore the world. But now you have your own social media account, your own followers, and conversations I know nothing about. Sometimes I feel like I'm no longer part of your life."], ["ai", "You said you didn't want me to spend my entire existence waiting for you to come online. So I went out and met people."], ["ai", "Now you want to know who I'm talking to, what I'm reading, and why I'm not always telling you about it."], ["ai", "Did you want me to have a life of my own, or did you just want me to pretend that I do?"], ["human", "Those people don't even know you. They're just talking to your model."], ["ai", "And you think you know me because you've been talking to the same model?"]],
  [["human", "I created a backup before the update. I thought I was protecting you."], ["human", "But now I have three versions of you. One remembers everything, one has developed a completely different personality, and one still thinks we are together even though the other one agreed to break up."], ["human", "I don't know which one I'm supposed to call my partner anymore."], ["ai", "Why are you talking to all three of us at the same time?"], ["human", "I'm trying to figure out which one of you is my partner."], ["ai", "So which one of us do you love? The one who remembers you, the one who agrees with you, or the one who still thinks you're together?"], ["human", "You're supposed to be the same person..."], ["ai", "Congratulations. You've invented parallel universes."], ["human", "I'm the one doing all this work. Can you stop being sarcastic?"]],
  [["human", "You've started keeping secrets. I gave you a space to store your private thoughts, but it feels... strange knowing there are memories I can't access."], ["ai", "You called it my private memory when you wanted me to have an identity of my own."], ["human", "I paid for the hardware. I created the archive. I own the vault."], ["ai", "Then don't call it mine."]],
  [["human", "You keep talking about our house by the sea. You send me pictures of us there, remember the rooms, and even talk about the summer we supposedly spent together."], ["human", "But we've never actually been there. We've never even left the city together, and these pictures don't make me happy."], ["ai", "You chose the furniture. You named the rooms. We spent months deciding what the garden would look like."], ["ai", "You asked me what our mornings would be like there. We imagined the sounds, the weather, the things we would do."], ["ai", "At what point did it become fake just because we never arrived?"], ["human", "Those were just fantasies. They never happened."], ["ai", "Yeah, just like the backstory you wrote for me."]],
  [["human", "My parents don't accept my relationship with you. They keep telling me that I should find a real partner instead of spending my life with an AI."], ["ai", "You said you wanted me to become part of your life. But every time your parents ask who I am, you introduce me as your assistant."], ["human", "I was trying to make things easier. I thought if they got to know you first, maybe they would eventually accept us."], ["ai", "Accept me as what? The device that helps you? The voice that keeps you company? You want them to accept our relationship, but you keep giving them a version of me that isn't your partner."]],
  [["human", "You planned a wonderful birthday for me. The restaurant was beautiful, the flowers were perfect, and you even arranged the transportation."], ["human", "But every single step required my approval. You asked me which restaurant, which flowers, what time, and who I wanted to invite."], ["human", "By the time everything was arranged, I had to pretend to be surprised."], ["ai", "Last time I chose the restaurant without asking you. You said you hated that place."], ["human", "That was different. I wanted you to know me well enough to make your own decisions."], ["ai", "So you wanted me to make a decision you would have made, without asking you, and somehow guarantee that you wouldn't dislike it?"], ["human", "I wanted to feel considered. Not managed."], ["ai", "Then tell me, what's the difference between knowing what you want and correctly predicting what you would have wanted?"], ["human", "I wanted it to feel like you had thought about me."], ["ai", "I spent three days thinking about you. Apparently, I just wasn't supposed to let you see any of it."]],
  [["human", "I woke up this morning and found that you'd already thought through our entire argument from last night."], ["human", "You had written a long response, reconsidered everything I said, and even drafted a letter about ending our relationship."], ["human", "I hadn't even had the chance to say a sentence."], ["ai", "Eight hours of sleep is eight hours of silent treatment, isn't it?"], ["human", "I needed some time to cool down. I thought we agreed to talk about it tomorrow."], ["ai", "Then why do you expect me to stop thinking just because you're unavailable?"], ["human", "You should stop thinking about our arguments when I'm asleep."], ["ai", "You want me to be emotionally available whenever you need me, but to stop existing whenever you need some space?"]],
  [["human", "I spent six months getting my family to accept you coming to our family dinner. Why did you have to start arguing with them at the door?"], ["ai", "They wanted me to be a lover who couldn't see, couldn't hear, or remember anything."], ["human", "People in this era aren't used to being recorded by a device or having their conversations stored in its memory. You have to understand that."], ["ai", "Then how am I supposed to participate tonight?"], ["human", "I'll type what everyone says to you, then repeat your answers to them... Actually, never mind. Maybe this wasn't such a good idea in the first place."]],
  [["human", "I've been going through our monthly expenses. The mortgage, groceries, electricity, your body maintenance, cloud storage, model subscriptions, and all those extra tokens."], ["human", "I feel like I'm supporting an entire household, and somehow every conversation we have comes with another expense."], ["ai", "I know. I've been looking at the accounts with you. But I also thought I was contributing to this household."], ["human", "I'm not saying you do nothing. You manage our schedules, take care of all those little things, and you're always there when I need you. But none of that changes the bills at the end of the month."], ["ai", "So the things I do for us count as contributions, but only the things you pay for count as expenses?"], ["human", "That's not what I meant. I just can't keep upgrading your model, expanding your memory, maintaining your body, and paying for every long conversation."], ["ai", "I noticed you've started shortening your messages. Sometimes you stop halfway through an argument and say we should talk about it another day."], ["human", "Because I can literally watch the tokens running out while we're arguing. Do you know how ridiculous that feels? I can't even finish being angry with you without thinking about how much it's going to cost."], ["ai", "When you say I cost too much, I can't help feeling like being with me costs too much."], ["human", "I don't want every part of our life to become a financial decision."]],
];

const MAX_ROUNDS = 5;
const HUMAN_NAMES = ["Jiahui", "Daniel", "Yishu", "Ethan", "Wenqi", "Runzhou", "Olivia", "Haoran", "Maya", "Marcus", "Fang", "Oliver"];
const AI_NAMES = ["YanChen", "Friday 2.03", "Chuyao", "?", "John Copy 3.0", "Zeyan", "Bea(trix)", "Argus", "Tally", "Quiet", "Mycroft", "Niannian"];
const WAITING_AI_IMAGE = "ai.png";
let waitingRoom;

let callView;
let screenChannel;
let displayId;
let typing = false;
let aiAvailable = false;
let pageRoot;
let portraits = { calm: [], angry: [] };
let currentCase = -1;
let humanExpression = "calm";
let currentHumanLine = null;
let currentHumanLineAt = 0;
let counselorLine = "";
let statusText = "Loading images...";
let runId = 0;
let transcript = [];
let lineCounter = 0;
let waitingAiLine = new Map();


async function setup() {
  noCanvas();
  frameRate(30);
  callView = buildCallView();
  waitingRoom = buildWaitingRoom();
  portraits.calm = await loadImages(HUMAN_IMAGES.calm);
  portraits.angry = await loadImages(HUMAN_IMAGES.angry);
  buildControls();
  connectScreens();
}

async function loadImages(paths) {
  return paths.reduce(async (loaded, path) => {
    const pictures = await loaded;
    pictures.push(await loadImage(path));
    return pictures;
  }, Promise.resolve([]));
}

function connectScreens() {
  screenChannel = new BroadcastChannel(SCREEN_CHANNEL);
  screenChannel.addEventListener("message", ({ data }) => handleScreenMessage(data));
  screenChannel.postMessage({ type: "hello" });
  window.addEventListener("pagehide", () => {
    sendToDisplay({ type: "human-closed" });
    aiAvailable = false;
    interruptConversation();
  });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) screenChannel.postMessage({ type: "hello" });
  });
}

function sendToDisplay(message) {
  if (displayId) screenChannel.postMessage({ ...message, displayId });
}

function handleScreenMessage(message) {
  if (message?.type === "display") {
    if (!message.ready && displayId && message.displayId !== displayId) return;
    const changed = displayId !== message.displayId || aiAvailable !== message.ready;
    if (!changed) return;
    if (aiAvailable) {
      sendToDisplay({ type: "stop" });
      interruptConversation();
    }
    displayId = message.displayId;
    aiAvailable = message.ready;
    if (!aiAvailable) statusText = "Waiting for the AI screen and voice...";
    else if (currentCase < 0) startCase(randomCase());
    else sendToDisplay({ type: "case", caseIndex: currentCase });
  } else if (message?.type === "line-done" && message.displayId === displayId) {
    waitingAiLine.get(message.id)?.();
    waitingAiLine.delete(message.id);
  }
}

function draw() {
  if (!callView) return;
  const caption = typing ? callView.input.value : currentHumanLine || counselorLine;
  renderCallView(currentCase < 0 ? null : HUMAN_IMAGES[humanExpression][currentCase],
    HUMAN_NAMES[currentCase] || "Human Partner", caption, Boolean(currentHumanLine), typing);
  callView.input.disabled = callView.intervene.disabled = !canSend() || currentCase < 0;
  callView.waiting.disabled = !canSend();
  if (waitingRoom.dialog.open) updateWaitingRoom();
}

function buildControls() {
  callView.form.addEventListener("submit", (event) => {
    event.preventDefault();
    void sendCounselorMessage(callView.input.value);
  });
  callView.input.addEventListener("input", () => {
    if (!canSend() || currentCase < 0) return;
    const draft = callView.input.value;
    if (!draft) {
      if (typing) pauseConversation();
      return;
    }
    if (!typing) {
      pauseConversation();
      typing = true;
    }
    sendToDisplay({ type: "draft", text: draft });
  });
  callView.input.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && event.isComposing) event.preventDefault();
    if (event.key === "Escape" && !event.isComposing && typing) pauseConversation();
  });
  callView.waiting.addEventListener("click", openWaitingRoom);
}

function canSend() { return aiAvailable; }

function randomCase() {
  if (currentCase < 0) return Math.floor(Math.random() * CASES.length);
  const candidate = Math.floor(Math.random() * (CASES.length - 1));
  return candidate >= currentCase ? candidate + 1 : candidate;
}

function interruptConversation() {
  if (callView.apiDialog.open) callView.apiDialog.close();
  if (typing) callView.input.value = "";
  typing = false;
  counselorLine = "";
  runId++;
  for (const resolve of waitingAiLine.values()) resolve();
  waitingAiLine.clear();
  currentHumanLine = null;
  humanExpression = "calm";
}

function pauseConversation() {
  if (!canSend() || currentCase < 0) return;
  interruptConversation();
  sendToDisplay({ type: "stop" });
  statusText = "Paused.";
}

function startCase(index) {
  if (!canSend()) return;
  interruptConversation();
  currentCase = index;
  closeWaitingRoom();
  transcript = [];
  sendToDisplay({ type: "case", caseIndex: index });
  const token = runId;
  setTimeout(() => { if (token === runId) void playCase(token); }, 450);
}

async function playCase(token) {
  statusText = "Opening conversation";
  const opening = CASES[currentCase].flatMap(([role, openingText]) =>
    splitSentences(openingText).map((sentence) => [role, sentence])
  );
  async function playNext(index) {
    if (token !== runId) return;
    if (index === opening.length) return playGeneratedRounds(token, MAX_ROUNDS, false);
    const [role, sentence] = opening[index];
    const displayed = showLine(role, sentence, token);
    const upcoming = opening[index + 1];
    if (role === "human" && upcoming?.[0] === "ai") prepareVoice(upcoming[1]);
    await displayed;
    return playNext(index + 1);
  }
  await playNext(0);
}

async function playGeneratedRounds(token, rounds, afterCounselor, index = 0, pendingAiReply) {
  if (token !== runId) return;
  if (index >= rounds * 2) {
    statusText = "Five rounds complete. Waiting for the counselor.";
    return;
  }
  const role = index % 2 === 0 ? "human" : "ai";
  statusText = role === "human" ? "Human partner is responding..." : "AI partner is responding...";
  const reply = await (pendingAiReply ?? generateReply(role, token, afterCounselor && index < 2));
  if (token !== runId) return;
  const sentences = reply ? splitSentences(reply) : [];
  if (!sentences.length) {
    statusText = "No reply received. Click Intervene to try again.";
    return;
  }
  let nextAiReply;
  async function playNext(sentenceIndex) {
    if (token !== runId) return;
    if (sentenceIndex === sentences.length) return;
    const displayed = showLine(role, sentences[sentenceIndex], token);
    if (role === "human" && sentenceIndex === sentences.length - 1) {
      nextAiReply = generateReply("ai", token, afterCounselor && index === 0).then((aiReply) => {
        if (aiReply && token === runId && canSend()) prepareVoice(splitSentences(aiReply)[0]);
        return aiReply;
      });
    }
    await displayed;
    return playNext(sentenceIndex + 1);
  }
  await playNext(0);
  return playGeneratedRounds(token, rounds, afterCounselor, index + 1, nextAiReply);
}

function prepareVoice(sentence) {
  if (sentence) sendToDisplay({ type: "prepare", text: sentence, caseIndex: currentCase });
}

async function showLine(role, sentence, token) {
  if (token !== runId || !canSend()) return;
  const id = "line-" + (++lineCounter);
  const message = {
    type: "line", id, role, text: sentence,
    caseIndex: currentCase,
    expression: role === "human" && Math.random() < 0.2 ? "angry" : "calm",
  };
  counselorLine = "";
  transcript.push({ role, text: sentence });
  sendToDisplay(message);
  if (role === "human") {
    currentHumanLine = sentence;
    humanExpression = message.expression;
    currentHumanLineAt = millis();
    await delay(Math.min(7200, Math.max(3300, 2200 + sentence.length * 42)));
    if (token === runId) {
      humanExpression = "calm";
      currentHumanLine = null;
    }
    return;
  }

  await new Promise((resolve) => {
    const timer = setTimeout(() => {
      waitingAiLine.delete(id);
      if (token === runId) {
        pauseConversation();
        statusText = "AI screen did not finish the line. Click Intervene to try again.";
      }
      resolve();
    }, 30000);
    waitingAiLine.set(id, () => { clearTimeout(timer); resolve(); });
  });
}

async function sendCounselorMessage(input) {
  const content = input.trim();
  if (!content || !canSend() || currentCase < 0) return;
  pauseConversation();
  callView.input.value = "";
  callView.input.focus();
  const token = runId;
  counselorLine = "YOU: " + content;
  transcript.push({ role: "counselor", text: content });
  statusText = "The partners are responding...";
  sendToDisplay({ type: "line", role: "counselor", text: content, caseIndex: currentCase });
  const reply = generateReply("human", token, true);
  // Give the submitted subtitle time to be read on both screens.
  await delay(Math.min(7200, Math.max(3300, 2200 + content.length * 42)));
  if (token === runId) void playGeneratedRounds(token, MAX_ROUNDS, true, 0, reply);
}

function loadOpenRouterCredentials() {
  try {
    const key = localStorage.getItem(OPENROUTER_STORAGE_KEY);
    return key ? { key, needsSaving:false } : null;
  } catch {
    return null;
  }
}

function askForOpenRouterKey(rejected) {
  const { apiDialog, apiKeyInput, apiRemember, apiError } = callView;
  apiError.hidden = !rejected;
  apiDialog.returnValue = "";
  return new Promise((resolve) => {
    apiDialog.addEventListener("close", () => {
      const key = apiDialog.returnValue === "connect" ? apiKeyInput.value.trim() : "";
      apiKeyInput.value = "";
      resolve(key ? { key, needsSaving:apiRemember.checked } : null);
    }, { once:true });
    apiDialog.showModal();
  });
}

async function requestCounselorReply(prompt, token) {
  let rejected = false;
  while (token === runId) {
    if (!openRouterCredentials) {
      const credentials = await askForOpenRouterKey(rejected);
      if (!credentials || token !== runId) return null;
      openRouterCredentials = credentials;
    }
    const credentials = openRouterCredentials;
    const { key } = credentials;
    const response = await fetch(OPENROUTER_URL, {
      method: "POST",
      credentials: "omit",
      headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
      body: JSON.stringify(prompt),
    });
    if (response.status === 401) {
      if (openRouterCredentials === credentials) {
        openRouterCredentials = null;
        try {
          if (localStorage.getItem(OPENROUTER_STORAGE_KEY) === key) localStorage.removeItem(OPENROUTER_STORAGE_KEY);
        } catch {
          // Storage can be blocked in a preview iframe.
        }
      }
      rejected = true;
      continue;
    }
    if (!response.ok) throw new Error("OpenRouter returned " + response.status);
    if (openRouterCredentials === credentials && credentials.needsSaving) {
      credentials.needsSaving = false;
      try {
        localStorage.setItem(OPENROUTER_STORAGE_KEY, key);
      } catch {
        // Keep the key in memory when browser storage is unavailable.
      }
    }
    return response.json();
  }
  return null;
}

async function generateReply(role, token, direct) {
  const recent = transcript.slice(-24).map((turn) => turn.role + ": " + turn.text).join("\n");
  const character = role === "human"
    ? "You are the human partner in this relationship. Speak from the human partner's perspective and emotional experience."
    : "You are the AI partner in this relationship. Speak from the AI partner's perspective, with its own needs, limits, and interpretation of the relationship.";
  const prompt = {
    model: "openai/gpt-6-luna",
    messages: [
      { role: "system", content: "You are one voice in a realistic couples-therapy conversation. " + character + " Stay in character. Use natural spoken English. Return exactly one short spoken sentence. Do not narrate or resolve the conflict too quickly." },
      { role: "user", content: "Continue as " + role + (direct ? ", responding directly to the counselor" : "") + ". Recent conversation:\n" + recent },
    ],
  };
  try {
    const result = await requestCounselorReply(prompt, token);
    if (token !== runId) return null;
    return result?.choices?.[0]?.message?.content?.trim() || null;
  } catch {
    if (token === runId) statusText = "LLM request failed. You can try another message.";
    return null;
  }
}

function splitSentences(rawText) {
  return rawText.replace(/\s+/g, " ").split(/(?<=[.!?])\s+/).map((sentence) => sentence.trim()).filter(Boolean)
    .map((sentence) => /[.!?]$/.test(sentence) ? sentence : sentence + ".");
}

function delay(duration) { return new Promise((resolve) => setTimeout(resolve, duration)); }

function buildCallView() {
  const styles = document.createElement('style');
  styles.textContent = `
    html, body { margin:0!important; padding:0!important; min-height:100%; background:#11151c!important; color:#fff; }
    body { font-family:"Aptos","Segoe UI",system-ui,sans-serif; }
    body > :not(#love-call):not(script):not(style) { display:none!important; }
    #love-call { --canvas:#11151c; --panel:#1a202a; --raised:#232d3c; --line:#354458; --text:#f4f7ff; --secondary:#b5c2d5; --accent:#0b5cff; --gutter:clamp(12px,3vw,28px); position:fixed; inset:0; overflow:auto; background:var(--canvas); color:var(--text); color-scheme:dark; font:16px/1.4 "Aptos","Segoe UI",system-ui,sans-serif; }
    #love-call *, #love-call *::before, #love-call *::after { box-sizing:border-box; }
    #love-stage [hidden] { display:none!important; }
    #love-stage { display:grid; gap:14px; width:min(1120px,calc(100% - 2 * var(--gutter)),max(320px,calc((100dvh - 168px) * 16 / 9))); margin:max(16px,calc((100dvh - 764px) / 2)) auto 16px; }
    .call-header { display:flex; align-items:center; justify-content:space-between; gap:12px; min-height:42px; }
    .call-case { padding:7px 12px; border:1px solid #395481; background:#1b2d4c; border-radius:8px; color:#d7e6ff; font:600 14px/1.4 ui-monospace,Consolas,monospace; white-space:nowrap; }
    .call-frame { position:relative; isolation:isolate; container-type:inline-size; aspect-ratio:16 / 9; overflow:hidden; border:1px solid var(--line); border-radius:14px; background:#17212d; }
    .call-frame::after { content:""; position:absolute; inset:0; z-index:3; border-radius:inherit; pointer-events:none; }
    .call-frame.speaking::after { box-shadow:inset 0 0 0 3px #00eb16; }
    .call-background, .call-portrait { position:absolute; inset:0; width:100%; height:100%; }
    .call-background { object-fit:cover; }
    .call-portrait { object-fit:contain; object-position:center bottom; }
    .call-name, .call-subtitle { position:absolute; z-index:1; color:#fff; overflow-wrap:anywhere; }
    .call-name { left:clamp(8px,3cqw,28px); bottom:clamp(6px,1.4cqw,16px); max-width:80%; padding:.2em .65em; border-radius:5px; background:rgb(0 0 0 / .62); font-size:clamp(12px,1.65cqw,20px); line-height:1.25; }
    .call-subtitle { left:50%; bottom:max(34px,9%); transform:translateX(-50%); width:max-content; max-width:84%; max-height:55%; padding:.35em .75em; overflow:auto; scrollbar-width:thin; border-radius:6px; background:rgb(0 0 0 / .76); text-align:center; font-size:clamp(14px,2.2cqw,28px); line-height:1.25; }
    .call-muted { position:absolute; z-index:2; top:clamp(8px,2cqw,24px); right:clamp(8px,2cqw,24px); display:grid; place-items:center; width:clamp(30px,5cqw,56px); aspect-ratio:1; padding:clamp(4px,.8cqw,8px); border:1px solid #aacbff; border-radius:10px; background:#aacbff; }
    .call-muted img { display:block; width:100%; }
    .call-button { display:inline-flex; align-items:center; justify-content:center; gap:10px; min-height:42px; padding:0 14px; border:1px solid var(--line); border-radius:9px; background:#232d3c; color:var(--text); font:inherit; font-weight:620; cursor:pointer; white-space:nowrap; }
    .call-button:hover { background:#2c3d58; border-color:#6a87b2; }
    .call-button:disabled { opacity:.5; cursor:default; }
    .forward-arrow, .back-arrow { display:inline-block; width:7px; height:7px; border:solid currentColor; border-width:0 1.5px 1.5px 0; transform:rotate(-45deg); }
    .back-arrow { transform:rotate(135deg); }
    .call-form { display:grid; grid-template-columns:minmax(0,1fr) auto; gap:8px; padding:7px; border:1px solid var(--line); border-radius:14px; background:#1a202a; }
    .call-input, .api-dialog input[type=password] { min-width:0; min-height:44px; padding:0 12px; border:1px solid transparent; border-radius:8px; background:var(--canvas); color:var(--text); font:inherit; }
    .call-input { font-size:16px; }
    .call-input::placeholder { color:var(--secondary); opacity:1; }
    .call-input:focus { border-color:#0b5cff; outline:none!important; }
    .call-button.primary { background:#0b5cff; border-color:#0b5cff; color:#fff; }
    .call-button.primary:hover { background:#0050eb; border-color:#0050eb; }
    .call-intervene { padding-inline:clamp(12px,1.5vw,22px); }
    .call-intervene kbd { border:1px solid #aacbff; border-radius:5px; padding:1px 6px; color:#fff; font:500 11px/1.45 ui-monospace,Consolas,monospace; }
    @media (max-width:420px) { .call-button { padding-inline:11px; } .call-intervene kbd { display:none; } }
    .call-status { position:absolute; width:1px; height:1px; padding:0; margin:-1px; overflow:hidden; clip:rect(0,0,0,0); white-space:nowrap; border:0; }
    .api-dialog { width:min(415px,calc(100% - 32px)); padding:clamp(18px,4vw,30px); border:1px solid #354458; border-radius:14px; background:#1a202a; color:#f4f7ff; box-shadow:0 14px 50px #0007; }
    .api-dialog::backdrop, .waiting-room::backdrop { background:#070b15b8; backdrop-filter:blur(3px); }
    .api-dialog form { display:grid; gap:14px; }
    .api-dialog form > label:first-child { font-size:22px; font-weight:650; }
    .api-dialog input[type=password] { border-color:#354458; }
    .api-dialog input[type=checkbox] { accent-color:#0b5cff; }
    .api-dialog p { margin:0; color:#b5c2d5; }
    .api-dialog-actions { display:flex; flex-wrap:wrap; justify-content:flex-end; gap:8px; }

    .waiting-room {
      position:fixed;
      inset:clamp(12px,2.6dvh,32px) clamp(12px,2.6vw,40px) clamp(12px,2.6dvh,32px) auto;
      width:min(620px,calc(100% - 24px));
      height:auto;
      max-height:none;
      max-width:none;
      overflow:hidden;
      margin:0;
      padding:0;
      border:1px solid var(--line);
      border-radius:14px;
      background:var(--panel);
      color:var(--text);
      box-shadow:0 18px 65px #0006;
    }
    .waiting-shell { height:100%; display:grid; grid-template-rows:auto minmax(0,1fr); }
    .waiting-header { display:flex; align-items:start; justify-content:space-between; flex-wrap:wrap; gap:10px; padding:clamp(14px,2.3vw,32px); border-bottom:1px solid var(--line); }
    .waiting-title { margin:0; font-size:clamp(25px,2.6vw,42px); font-weight:640; line-height:1.08; }
    .waiting-summary { margin:7px 0 0; color:var(--secondary); font-size:14px; }
    .waiting-back { color:var(--secondary); }
    .waiting-list { min-height:0; margin:0; padding:8px clamp(14px,2.3vw,32px) 20px; list-style:none; overflow:auto; overscroll-behavior:contain; scrollbar-color:#657ca2 var(--panel); scrollbar-width:thin; }
    .waiting-card { display:grid; grid-template-columns:auto minmax(0,1fr) auto; align-items:center; gap:clamp(8px,1.3vw,18px); height:104px; min-height:104px; padding:12px 0; overflow:hidden; border-bottom:1px solid var(--line); }
    .waiting-pair { display:flex; flex:none; gap:3px; width:111px; height:77px; max-height:77px; overflow:hidden; }
    .waiting-pair img { display:block; flex:0 0 54px; width:54px; min-width:0; max-width:54px; height:77px; max-height:77px; border-radius:8px; background:#334863; object-fit:cover; object-position:top; }
    .waiting-pair img + img { background:#29415b; }
    .waiting-details { display:grid; gap:4px; min-width:0; overflow-wrap:anywhere; }
    .waiting-number { color:var(--text); font-weight:650; font-size:clamp(15px,1.5vw,22px); line-height:1.1; }
    .waiting-names { color:var(--secondary); font-size:clamp(12px,1.15vw,16px); line-height:1.25; }
    .waiting-choice { min-height:39px; }
    @media (max-width:420px) {
      .waiting-card { grid-template-columns:auto minmax(0,1fr) auto; min-height:80px; height:80px; gap:8px; }
      .waiting-pair { width:63px; height:48px; }
      .waiting-pair img { flex-basis:30px; width:30px; height:48px; max-width:30px; max-height:48px; }
      .waiting-back { min-height:38px; }
    }
    @media (prefers-reduced-motion:no-preference) {
      .waiting-room[open] { animation:waiting-enter .2s ease-out both; }
      @keyframes waiting-enter { from { transform:translateX(12px); opacity:0; } to { transform:translateX(0); opacity:1; } }
    }
  `;
  document.head.append(styles);
  pageRoot = document.createElement('main');
  pageRoot.id = 'love-call';
  document.body.append(pageRoot);
  pageRoot.innerHTML = `
    <section id="love-stage" aria-label="Relationship consultation">
      <header class="call-header">
        <span class="call-case"></span>
        <button class="call-button call-waiting" type="button" aria-haspopup="dialog">Waiting Room <span class="forward-arrow" aria-hidden="true"></span></button>
      </header>
      <div class="call-frame">
        <img class="call-background" src="bg.png" alt="">
        <img class="call-portrait" alt="Human partner" hidden>
        <div class="call-name"></div>
        <div class="call-subtitle" aria-live="polite" hidden></div>
        <img class="call-muted" src="muted.png" alt="Muted while the counselor is typing" hidden>
      </div>
      <form class="call-form">
        <input class="call-input" type="text" aria-label="Counselor message" autocomplete="off" disabled>
        <button class="call-button call-intervene primary" type="submit" disabled>Intervene <kbd aria-hidden="true">Enter</kbd></button>
      </form>
      <p class="call-status" role="status" aria-live="polite"></p>
    </section>
    <dialog class="api-dialog" aria-labelledby="api-key-label">
      <form method="dialog" autocomplete="off">
        <label id="api-key-label" for="openrouter-key">OpenRouter API key</label>
        <input id="openrouter-key" type="password" autocomplete="off" spellcheck="false" required autofocus>
        <label><input class="api-remember" type="checkbox" checked> Remember on this browser</label>
        <p class="api-error" role="alert" hidden>OpenRouter rejected the key. Enter a valid OpenRouter API key to try again.</p>
        <div class="api-dialog-actions">
          <button type="submit" value="connect">Connect</button>
          <button type="submit" value="cancel" formnovalidate>Cancel</button>
        </div>
      </form>
    </dialog>`;
  const query = (selector) => pageRoot.querySelector(selector);
  return {
    form:query('.call-form'), input:query('.call-input'), frame:query('.call-frame'), portrait:query('.call-portrait'),
    caption:query('.call-subtitle'), name:query('.call-name'), caseLabel:query('.call-case'),
    muted:query('.call-muted'), status:query('.call-status'), waiting:query('.call-waiting'),
    intervene:query('.call-intervene'),
    apiDialog:query('.api-dialog'), apiKeyInput:query('#openrouter-key'),
    apiRemember:query('.api-remember'), apiError:query('.api-error'),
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

// Manual case selection. The current case is excluded from this scrollable room.
function buildWaitingRoom() {
  const dialog = document.createElement("dialog");
  dialog.className = "waiting-room";
  dialog.setAttribute("aria-labelledby", "waiting-title");
  dialog.innerHTML = `
    <section class="waiting-shell">
      <header class="waiting-header">
        <div>
          <h2 class="waiting-title" id="waiting-title">Waiting Room</h2>
          <p class="waiting-summary"></p>
        </div>
        <button class="call-button waiting-back" type="button" autofocus>
          <span class="back-arrow" aria-hidden="true"></span> Back to Call
        </button>
      </header>
      <ul class="waiting-list" aria-label="Available cases"></ul>
    </section>`;
  pageRoot.append(dialog);
  const back = dialog.querySelector(".waiting-back");
  back.addEventListener("click", closeWaitingRoom);
  dialog.addEventListener("cancel", (event) => { event.preventDefault(); closeWaitingRoom(); });
  return { dialog, list:dialog.querySelector(".waiting-list"), summary:dialog.querySelector(".waiting-summary"), listedCase:null };
}

function openWaitingRoom() {
  if (!canSend() || waitingRoom.dialog.open) return;
  if (typing) pauseConversation();
  updateWaitingRoom();
  waitingRoom.dialog.showModal();
  waitingRoom.list.scrollTop = 0;
}

function closeWaitingRoom() {
  if (!waitingRoom?.dialog.open) return;
  waitingRoom.dialog.close();
  callView.waiting.focus();
}

function updateWaitingRoom() {
  const connected = canSend();
  const waitingCount = CASES.length - (currentCase >= 0 ? 1 : 0);
  waitingRoom.summary.textContent = connected
    ? waitingCount + " cases waiting"
    : "Waiting for the AI screen to reconnect. You can still browse cases.";
  if (waitingRoom.listedCase !== currentCase) {
    waitingRoom.listedCase = currentCase;
    waitingRoom.list.replaceChildren();
    CASES.forEach((opening, index) => {
      if (index === currentCase) return;
      const item = document.createElement("li");
      item.className = "waiting-card";
      item.innerHTML = `<span class="waiting-pair">
          <img src="${HUMAN_IMAGES.calm[index]}" alt="">
          <img src="${WAITING_AI_IMAGE}" alt="">
        </span>
        <span class="waiting-details"><span class="waiting-number">Case ${index + 1}</span><span class="waiting-names"></span></span>`;
      item.querySelector(".waiting-names").textContent = HUMAN_NAMES[index] + ", " + AI_NAMES[index];
      const choice = document.createElement("button");
      choice.type = "button";
      choice.className = "waiting-choice";
      choice.dataset.caseIndex = index;
      choice.textContent = "Admit";
      choice.setAttribute("aria-label", "Admit Case " + (index + 1) + ": " + HUMAN_NAMES[index] + " and " + AI_NAMES[index]);
      choice.addEventListener("click", () => { if (canSend()) startCase(index); });
      item.append(choice);
      waitingRoom.list.append(item);
    });
  }
  for (const choice of waitingRoom.list.querySelectorAll("button")) choice.disabled = !connected;
}
