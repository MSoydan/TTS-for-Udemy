// === Udemy TTS PRO (Akıllı Hız, Ton Modu ve İnsansı Ses Optimizasyonu) ===

let settings = {
  ttsVoice: null,
  ttsPitch: 1.0,
  ttsRate: 1.0,
  ttsAutoSpeed: false,
  ttsPauseSync: true, // YENİ: Varsayılan olarak video durduğunda ses de durur
  ttsMergeMax: 3, // Bir blokta en fazla kaç cümle birleşebilir (1 = birleştirme kapalı)
  ttsShortChars: 50, // Bu karakterden kısa cümleler "kısa" sayılır ve birleştirilir
  ttsAutoTranscript: true, // YENİ: Ders açılınca transkript panelini otomatik aç
};

let ttsQueue = [];
let isSpeaking = false;
let lastSpokenBlockIndex = -1;
let observer = null;
let videoElement = null;
// Konuşma durumu (pause/resume yerine kendi takibimiz)
let currentUtter = null; // Şu an okunan utterance
let currentText = ""; // Şu an okunan metin
let lastCharIndex = 0; // Son okunan kelimenin metindeki yeri (onboundary)
let pendingResumeText = null; // Durdurulan konuşmanın kalan kısmı
let lastAutoOpenedUrl = null; // Transkripti otomatik açtığımız son ders adresi
// Geri/ileri sarma ve takılma takibi
let lastVideoTime = 0; // Videonun son bilinen saniyesi
let seekTimer = null; // Sarma sonrası transkriptin güncellenmesini bekler
let lastSeekAt = 0; // Son gerçek sarmanın zamanı
let transcriptKey = ""; // Ekrandaki transkriptin hangi derse ait olduğu
let watchdog = null; // onend gelmezse kuyruğun kilitlenmesini önler

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "updateSettings") {
    const previousSettings = settings;
    settings = request.settings;

    const speechSettingsChanged =
      previousSettings.ttsVoice !== settings.ttsVoice ||
      previousSettings.ttsPitch !== settings.ttsPitch ||
      previousSettings.ttsRate !== settings.ttsRate ||
      previousSettings.ttsAutoSpeed !== settings.ttsAutoSpeed;

    const mergeSettingsChanged =
      previousSettings.ttsMergeMax !== settings.ttsMergeMax ||
      previousSettings.ttsShortChars !== settings.ttsShortChars;

    // Transkript otomatik açma yeni açıldıysa hemen dene
    if (!previousSettings.ttsAutoTranscript && settings.ttsAutoTranscript) {
      lastAutoOpenedUrl = null;
      autoOpenTranscript();
      enableTranscriptAutoscroll();
    }

    // Birleştirme ayarı değişince bloklar farklı olur; kuyruğu sıfırla ve yeniden başla
    if (mergeSettingsChanged) {
      resetSpeech();
      ttsTrigger();
    }

    // Hız/ses değişince cümleyi baştan değil, kaldığı yerden yeni ayarla sürdür
    if (speechSettingsChanged && isSpeaking) {
      interruptSpeech();
      processQueue();
    }

    if (videoElement && videoElement.paused) {
      if (settings.ttsPauseSync) {
        interruptSpeech();
      } else {
        if (!isSpeaking && !pendingResumeText) {
          lastSpokenBlockIndex = -1;
          ttsTrigger();
        }
        processQueue();
      }
    }
  }
});

chrome.storage.local.get(
  [
    "ttsVoice",
    "ttsPitch",
    "ttsRate",
    "ttsAutoSpeed",
    "ttsPauseSync",
    "ttsMergeMax",
    "ttsShortChars",
    "ttsAutoTranscript",
  ],
  (res) => {
    if (res.ttsVoice) settings.ttsVoice = res.ttsVoice;
    if (res.ttsPitch) settings.ttsPitch = res.ttsPitch;
    if (res.ttsRate) settings.ttsRate = res.ttsRate;
    if (res.ttsAutoSpeed !== undefined)
      settings.ttsAutoSpeed = res.ttsAutoSpeed;
    if (res.ttsPauseSync !== undefined)
      settings.ttsPauseSync = res.ttsPauseSync;
    if (res.ttsMergeMax !== undefined) settings.ttsMergeMax = res.ttsMergeMax;
    if (res.ttsShortChars !== undefined)
      settings.ttsShortChars = res.ttsShortChars;
    if (res.ttsAutoTranscript !== undefined)
      settings.ttsAutoTranscript = res.ttsAutoTranscript;
    autoOpenTranscript();
    enableTranscriptAutoscroll();
  },
);

function getVoice() {
  const voices = speechSynthesis.getVoices();
  if (!voices.length) return null;

  if (settings.ttsVoice) {
    const selected = voices.find((v) => v.voiceURI === settings.ttsVoice);
    if (selected) return selected;
  }

  // İnsansı Ses Optimizasyonu: Eğer kullanıcı henüz bir şey seçmediyse en iyi sesi kendimiz bulalım.
  // Edge'in Natural sesleri her zaman Chrome'un standart seslerinden iyidir.
  return (
    voices.find(
      (v) =>
        (v.name.includes("Natural") || v.name.includes("Online")) &&
        v.lang.includes("tr"),
    ) ||
    voices.find((v) => v.name.includes("Emel")) ||
    voices.find((v) => v.lang.includes("tr")) ||
    voices[0]
  );
}

function cleanText(text) {
  return text
    .replace(/\[.*?\]/g, "")
    .replace(/\(.*?\)/g, "")
    .replace(/(?:https?|ftp):\/\/[\n\S]+/g, "link")
    .trim();
}

// Konuşmayı keser ama kalan kısmı saklar; sonra kaldığı kelimeden devam edilir.
// (speechSynthesis.pause/resume özellikle Edge'in online seslerinde güvenilmez.)
function interruptSpeech() {
  if (!isSpeaking || !currentUtter) return;

  const remaining = currentText.slice(lastCharIndex).trim();
  pendingResumeText = remaining || null;

  currentUtter = null; // Eski utterance'ın onend/onerror olayları artık yok sayılır
  isSpeaking = false;
  speechSynthesis.cancel();
}

// Her şeyi sıfırlar (yeni ders, atlama/seek, ayar değişimi)
function resetSpeech() {
  currentUtter = null;
  isSpeaking = false;
  pendingResumeText = null;
  ttsQueue = [];
  lastSpokenBlockIndex = -1;
  speechSynthesis.cancel();
}

function speakText(text) {
  const utter = new SpeechSynthesisUtterance(text);
  const voice = getVoice();
  if (voice) utter.voice = voice;

  let appliedRate = settings.ttsRate;
  let appliedPitch = settings.ttsPitch;

  if (settings.ttsAutoSpeed && ttsQueue.length > 0) {
    const speedBoost = ttsQueue.length * 0.15;
    appliedRate = Math.min(settings.ttsRate + speedBoost, 2.5);

    if (appliedRate > 1.8) {
      appliedPitch = Math.max(0.5, appliedPitch - 0.2);
    }
  }

  utter.rate = appliedRate;
  utter.pitch = appliedPitch;

  currentUtter = utter;
  currentText = text;
  lastCharIndex = 0;
  isSpeaking = true;

  // Tarayıcı bazen onend/onerror göndermiyor; o zaman kuyruk sonsuza dek bekliyordu
  clearInterval(watchdog);
  const deadline = Date.now() + 5000 + (text.length * 150) / appliedRate;
  watchdog = setInterval(() => {
    if (utter !== currentUtter) return clearInterval(watchdog);
    const dropped = !speechSynthesis.speaking && !speechSynthesis.pending;
    if (!dropped && Date.now() < deadline) return;
    clearInterval(watchdog);
    currentUtter = null;
    isSpeaking = false;
    speechSynthesis.cancel();
    processQueue();
  }, 1000);

  utter.onboundary = (e) => {
    if (utter === currentUtter && typeof e.charIndex === "number") {
      lastCharIndex = e.charIndex;
    }
  };
  utter.onend = () => {
    if (utter !== currentUtter) return; // Kesilmiş eski utterance
    currentUtter = null;
    isSpeaking = false;
    processQueue();
  };
  utter.onerror = () => {
    if (utter !== currentUtter) return;
    currentUtter = null;
    isSpeaking = false;
    processQueue();
  };

  speechSynthesis.speak(utter);
}

function processQueue() {
  // Video duraklatıldıysa ve kullanıcı "Video Durunca Sus" dediyse bekle
  if (videoElement && videoElement.paused && settings.ttsPauseSync) return;

  if (isSpeaking) return;

  // Önce yarıda kalan konuşmayı tamamla
  if (pendingResumeText) {
    const text = pendingResumeText;
    pendingResumeText = null;
    speakText(text);
    return;
  }

  if (ttsQueue.length === 0) return;

  const block = ttsQueue.shift();
  if (!block) return;

  const cleanedText = cleanText(block.join(" "));
  if (!cleanedText) {
    processQueue();
    return;
  }

  speakText(cleanedText);
}

function getTranscriptSentences() {
  const container = document.querySelector(
    ".transcript--transcript-panel--JLceZ",
  );
  if (!container) return [];
  return Array.from(
    container.querySelectorAll("p[data-purpose^='transcript-cue']"),
  ).map((p) => p.innerText.trim());
}

// Adım 1: Udemy altyazı parçalarını (cue) noktalama işaretine göre cümlelere ayırır.
// Her cümle, kendisini oluşturan cue'ların dizisidir (aktif cue index'i için gerekli).
function groupIntoSentences(cues) {
  const sentences = [];
  let temp = [];

  for (const cue of cues) {
    const clean = cue.trim();
    if (!clean) continue;
    temp.push(clean);
    if (/[.!?…]["')\]]?$/.test(clean)) {
      sentences.push(temp);
      temp = [];
    }
  }
  if (temp.length) sentences.push(temp);

  return sentences;
}

// Adım 2: Sadece KISA cümleleri birleştirir.
// Kural: Mevcut blok kısaysa VEYA sıradaki cümle kısaysa ve blokta
// henüz en fazla cümle sayısına ulaşılmadıysa sıradaki cümle bloğa eklenir.
// Uzun cümleler tek başına okunur; "3 cümle" ayarı sadece üst sınırdır.
function buildBlocks(cues) {
  const sentences = groupIntoSentences(cues);
  const maxSentences = Math.max(1, Number(settings.ttsMergeMax) || 1);
  const shortChars = Math.max(1, Number(settings.ttsShortChars) || 50);
  const textLength = (parts) => parts.join(" ").length;

  const blocks = [];
  let i = 0;

  while (i < sentences.length) {
    let block = [...sentences[i]];
    let sentenceCount = 1;
    i++;

    while (
      i < sentences.length &&
      sentenceCount < maxSentences &&
      (textLength(block) < shortChars || textLength(sentences[i]) < shortChars)
    ) {
      block.push(...sentences[i]);
      sentenceCount++;
      i++;
    }

    blocks.push(block);
  }

  return blocks;
}

function getActiveIndex() {
  const active = document.querySelector(
    "p[data-purpose='transcript-cue-active']",
  );
  if (!active) return -1;
  const nodes = Array.from(
    document.querySelectorAll("p[data-purpose^='transcript-cue']"),
  );
  return nodes.indexOf(active);
}

function ttsTrigger() {
  // Sarma sürerken transkript hâlâ eski yeri gösterebilir
  if (seekTimer || (videoElement && videoElement.seeking)) return;

  const sentences = getTranscriptSentences();
  if (!sentences.length) return;

  // Ders değiştiyse (transkript içeriği farklı) baştan başla
  const key = `${sentences.length}|${sentences[0]}|${sentences[sentences.length - 1]}`;
  if (key !== transcriptKey) {
    transcriptKey = key;
    resetSpeech();
  }

  const blocks = buildBlocks(sentences);
  const activeIndex = getActiveIndex();
  if (activeIndex === -1) return;

  let count = 0;
  let blockIndex = 0;

  for (let i = 0; i < blocks.length; i++) {
    count += blocks[i].length;
    if (activeIndex <= count - 1) {
      blockIndex = i;
      break;
    }
  }

  if (blockIndex < lastSpokenBlockIndex) {
    // Sarma yokken geriye dönüş, vurgunun anlık titremesidir: tekrar okuma.
    // Sarmadan hemen sonra ise transkript geç güncellenmiş demektir: oku.
    if (Date.now() - lastSeekAt > 2000) return;
    resetSpeech();
  }

  if (blockIndex !== lastSpokenBlockIndex) {
    lastSpokenBlockIndex = blockIndex;
    ttsQueue.push(blocks[blockIndex]);
  }

  processQueue();
}

// Video olayları: isimli fonksiyonlar aynı videoya iki kez bağlanmaz
function onVideoPause() {
  if (settings.ttsPauseSync) interruptSpeech();
}

function onVideoPlay() {
  // Aynı bloktaysak hiçbir şey eklenmez; yarıda kalan cümle kaldığı yerden sürer
  ttsTrigger();
  processQueue();
}

function onVideoTimeUpdate(e) {
  if (!e.target.seeking) lastVideoTime = e.target.currentTime;
}

function onVideoSeeking(e) {
  // Oynatıcının kendi yaptığı minik atlamaları yok say
  if (Math.abs(e.target.currentTime - lastVideoTime) < 1) return;
  lastSeekAt = Date.now();
  clearTimeout(seekTimer);
  seekTimer = null;
  resetSpeech(); // Aynı blok içinde sarılsa bile yeniden okunsun
}

function onVideoSeeked(e) {
  lastVideoTime = e.target.currentTime;
  clearTimeout(seekTimer);
  seekTimer = setTimeout(() => {
    seekTimer = null;
    ttsTrigger();
  }, 300);
}

function setupVideoSync() {
  videoElement = document.querySelector("video");
  if (!videoElement) return;
  lastVideoTime = videoElement.currentTime;
  videoElement.addEventListener("pause", onVideoPause);
  videoElement.addEventListener("play", onVideoPlay);
  videoElement.addEventListener("timeupdate", onVideoTimeUpdate);
  videoElement.addEventListener("seeking", onVideoSeeking);
  videoElement.addEventListener("seeked", onVideoSeeked);
}

// Panel açılınca "Otomatik kaydır" kutusunu işaretler. Her kutuya yalnızca bir kez
// dokunur; kullanıcı elle kaldırırsa geri işaretlenmez.
const handledAutoscrollBoxes = new WeakSet();
function enableTranscriptAutoscroll() {
  if (!settings.ttsAutoTranscript) return;
  const box = document.querySelector("input[name='autoscroll-checkbox']");
  if (!box || handledAutoscrollBoxes.has(box)) return;
  handledAutoscrollBoxes.add(box);
  if (!box.checked) box.click(); // click: Udemy'nin kendi durumu da güncellensin
}

// Transkript panelini otomatik açar. Her ders (URL) için yalnızca bir kez dener;
// kullanıcı paneli elle kapatırsa aynı derste tekrar açmaz.
function findTranscriptToggle() {
  const byPurpose = document.querySelector(
    "button[data-purpose='transcript-toggle']",
  );
  if (byPurpose) return byPurpose;

  // Yedek: Udemy sınıf adları değişirse metne/aria-label'a göre bul
  return (
    Array.from(document.querySelectorAll("button")).find((b) =>
      /transcript|transkript/i.test(
        (b.getAttribute("aria-label") || "") + " " + (b.innerText || ""),
      ),
    ) || null
  );
}

function autoOpenTranscript() {
  if (!settings.ttsAutoTranscript) return;
  if (lastAutoOpenedUrl === location.pathname) return;
  if (document.querySelector(".transcript--transcript-panel--JLceZ")) {
    lastAutoOpenedUrl = location.pathname; // Zaten açık
    return;
  }

  const toggle = findTranscriptToggle();
  if (!toggle) return; // Oynatıcı henüz yüklenmedi, sonraki mutasyonda tekrar denenir

  lastAutoOpenedUrl = location.pathname;
  if (toggle.getAttribute("aria-expanded") !== "true") toggle.click();
}

function startObserver() {
  const bodyObserver = new MutationObserver(() => {
    const container = document.querySelector(
      ".transcript--transcript-panel--JLceZ",
    );

    if (!videoElement || !videoElement.isConnected) setupVideoSync();
    autoOpenTranscript();
    enableTranscriptAutoscroll();

    if (container && (!observer || observer.target !== container)) {
      if (observer) observer.disconnect();
      observer = new MutationObserver(() => ttsTrigger());
      observer.observe(container, {
        subtree: true,
        attributes: true,
        childList: true,
        attributeFilter: ["class", "data-purpose"],
      });
      observer.target = container;
      // Panel yeniden çizildi diye sıfırlama yok (aynı cümle tekrar okunuyordu)
      speechSynthesis.getVoices();
      ttsTrigger();
    }
  });
  bodyObserver.observe(document.body, { childList: true, subtree: true });
}

startObserver();
speechSynthesis.getVoices();
