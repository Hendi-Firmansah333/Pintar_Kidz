import { useState, useEffect, useRef, MouseEvent, FormEvent } from "react";
import { 
  Home, 
  RotateCcw, 
  Award, 
  ArrowLeft, 
  ArrowRight, 
  Star, 
  CheckCircle2, 
  Volume2, 
  HelpCircle, 
  Languages, 
  Sparkles,
  Compass,
  FileText,
  BadgeAlert,
  Moon,
  Sun
} from "lucide-react";
import { 
  ALPHABET_DATA, 
  BAHASA_INGGRIS_DATA, 
  BAHASA_LAMPUNG_DATA, 
  COMIC_PANELS, 
  COMIC_STORIES,
  SCHOOL_SUBJECTS 
} from "./data";
import { AlphabetCard, MathQuestion, VocabItem, LanguageCategory, ComicStory } from "./types";
import SoundEffects from "./utils/sound";

interface ConfettiParticle {
  id: number;
  x: number;
  y: number;
  emoji: string;
  size: number;
}

export default function App() {
  // Navigation Screens State
  const [currentScreen, setCurrentScreen] = useState<
    "dashboard" | "abjad" | "bahasa" | "game" | "komik" | "pelajaran" | "ularTangga"
  >("dashboard");

  // Global Audio Enable indicator for kid guidance
  const [audioTriggered, setAudioTriggered] = useState(false);

  // Confetti Particle States
  const [particles, setParticles] = useState<ConfettiParticle[]>([]);

  // ---- 1. ABJAD SCREEN LOCAL STATES ----
  const [flippedCards, setFlippedCards] = useState<Record<string, boolean>>({});
  
  // ---- NEW SENSATIONAL CHILD PLAYGROUND STATES (REDUCING REPETITION) ----
  const [abjadActiveTab, setAbjadActiveTab] = useState<"flashcard" | "gambar" | "pet">("flashcard");
  
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  
  // Magic Canvas Doodle States
  const [activeCanvasColor, setActiveCanvasColor] = useState<"pink" | "blue" | "yellow" | "green" | "purple" | "magic">("pink");
  const [brushSize, setBrushSize] = useState<number>(14);
  const [activeStamp, setActiveStamp] = useState<string | null>(null);
  const [canvasTemplate, setCanvasTemplate] = useState<string>("blank");
  const [isDrawing, setIsDrawing] = useState(false);
  const [lastPos, setLastPos] = useState({ x: 0, y: 0 });

  // Virtual Pet Room States
  const [pikoMood, setPikoMood] = useState<"lapar" | "gembira" | "manja" | "ngantuk">("lapar");
  const [pikoHearts, setPikoHearts] = useState<number>(35); // 0 to 100
  const [pikoSpeech, setPikoSpeech] = useState<string>("Halo anak pintar! Aku Piko, kucing imut kesayanganmu. Beri aku makan ikan 🐟 biar gembira ya!");
  const [petFeedbackParticles, setPetFeedbackParticles] = useState<Array<{ id: number; emoji: string; x: number; y: number }>>([]);

  // ---- 2. LANGUAGE LEARNING LOCAL STATES ----
  const [selectedLangTab, setSelectedLangTab] = useState<"english" | "lampung">("english");
  const [selectedCategoryIdx, setSelectedCategoryIdx] = useState(0);
  const [revealedVocabId, setRevealedVocabId] = useState<string | null>(null);

  // Persistence local database for mastered flashcards
  const [masteredVocabs, setMasteredVocabs] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem("pintarkidz_mastered_vocabs");
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Client-side persistent custom added vocab database
  const [customVocabs, setCustomVocabs] = useState<VocabItem[]>(() => {
    try {
      const saved = localStorage.getItem("pintarkidz_custom_vocabs");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Forms for adding customized records
  const [newIndoWord, setNewIndoWord] = useState("");
  const [newTransWord, setNewTransWord] = useState("");
  const [newEmoji, setNewEmoji] = useState("🧸");
  const [newPronounce, setNewPronounce] = useState("");
  const [formError, setFormError] = useState("");

  const getSelectedCategoriesList = () => {
    const defaultCats = selectedLangTab === "english" ? BAHASA_INGGRIS_DATA : BAHASA_LAMPUNG_DATA;
    // Filter customs belonging to this language tab
    const currentCustomItems = customVocabs.filter(v => v.id.startsWith(`custom-${selectedLangTab}`));
    
    const customCategory: LanguageCategory = {
      id: `${selectedLangTab}-custom-cat`,
      name: "Kata Buatanku ✨",
      emoji: "🪄",
      items: currentCustomItems
    };
    return [...defaultCats, customCategory];
  };

  // Sync state with local database
  useEffect(() => {
    localStorage.setItem("pintarkidz_mastered_vocabs", JSON.stringify(masteredVocabs));
  }, [masteredVocabs]);

  useEffect(() => {
    localStorage.setItem("pintarkidz_custom_vocabs", JSON.stringify(customVocabs));
  }, [customVocabs]);

  useEffect(() => {
    if (currentScreen === "abjad" && abjadActiveTab === "gambar") {
      setTimeout(() => {
        clearCanvasTemplate(canvasTemplate);
      }, 150);
    }
  }, [abjadActiveTab, currentScreen]);

  const toggleMasteredVocab = (e: MouseEvent, id: string) => {
    e.stopPropagation();
    SoundEffects.playSparkle();
    setMasteredVocabs(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const handleAddCustomVocab = (e: FormEvent) => {
    e.preventDefault();
    if (!newIndoWord.trim() || !newTransWord.trim()) {
      setFormError("Ayo isi kata Indonesia dan artinya!");
      return;
    }
    
    const newId = `custom-${selectedLangTab}-${Date.now()}`;
    const newItem: VocabItem = {
      id: newId,
      source: newIndoWord.trim(),
      target: newTransWord.trim(),
      emoji: newEmoji,
      pronunciation: selectedLangTab === "lampung" && newPronounce.trim() ? newPronounce.trim() : undefined
    };

    setCustomVocabs(prev => [...prev, newItem]);
    setNewIndoWord("");
    setNewTransWord("");
    setNewPronounce("");
    setFormError("");
    triggerConfetti();
  };

  const deleteCustomVocab = (e: MouseEvent, id: string) => {
    e.stopPropagation();
    SoundEffects.playFlip();
    setCustomVocabs(prev => prev.filter(v => v.id !== id));
    // Also clean up from mastered record
    if (masteredVocabs[id]) {
      setMasteredVocabs(prev => {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      });
    }
  };

  // ---- 3. MATH GAME LOCAL STATES ----
  const [mathQuestion, setMathQuestion] = useState<MathQuestion | null>(null);
  const [stars, setStars] = useState(0);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [mathFeedback, setMathFeedback] = useState<{
    status: "idle" | "correct" | "incorrect";
    message: string;
  }>({ status: "idle", message: "" });
  const [answeredCorrectly, setAnsweredCorrectly] = useState(false);

  // ---- 4. COMIC READER LOCAL STATES ----
  const [selectedStoryId, setSelectedStoryId] = useState<string | null>(null);
  const [activeComicIdx, setActiveComicIdx] = useState(0);
  const [comicMode, setComicMode] = useState<"slide" | "grid">("slide");

  const currentComicStory = COMIC_STORIES.find((s) => s.id === selectedStoryId) || COMIC_STORIES[0];
  const storyPanels = currentComicStory.panels;

  const getStoryMoral = (id: string) => {
    switch (id) {
      case "semut-belalang":
        return "Bekerja keras, bersiap-siap, dan merencanakan masa depan adalah sifat yang terpuji. Selain itu, saling berbagi makanan dengan kawan yang kesusahan seperti Semut membuktikan persahabatan sejati membawa kedamaian indah!";
      case "kancil-buaya":
        return "Kecerdasan, kebijaksanaan, dan ketenangan pikiran dapat menyelamatkan kita dari situasi yang membahayakan. Namun ingat, gunakan kecerdasan untuk kebaikan dan tolonglah kawan-kawan di sekitarmu!";
      case "kiko-astronot":
        return "Sains dan teknologi sangat penting untuk masa depan yang gemilang. Bermimpilah setinggi bintang-bintang di luar angkasa, belajarlah dengan rajin, dan selalu jaga kedamaian di planet Bumi tercinta!";
      case "putri-bunga":
        return "Kegigihan dan ketulusan hati untuk menolong mahluk hidup lain akan membuahkan hasil yang membanggakan. Keindahan alam sekitarmu bersemi jikalau dirawat dengan kasih sayang sejati!";
      default:
        return "Bekerja keras, rajin, dan berbuat baik membawa kedamaian indah untuk semua kawan!";
    }
  };

  // ---- 5. SCHOOL SUBJECTS LOCAL STATES ----
  const [activeSubjectId, setActiveSubjectId] = useState<string | null>(null);

  // Sub-Game 5A: Matematika Berhitung Balon
  const [poppedBalloons, setPoppedBalloons] = useState<Record<number, boolean>>({});
  const [balloonsColors, setBalloonsColors] = useState<string[]>([]);
  
  // Sub-Game 5B: Suku Kata (Penyusun Kata) - Extended Interactive Spelling Word DB list
  const [spellingWords] = useState([
    { word: "BUKU", emoji: "📖", desc: "Tempat membaca cerita seru!" },
    { word: "BOLA", emoji: "⚽", desc: "Mainan bulat yang ditendang ceria!" },
    { word: "PISANG", emoji: "🍌", desc: "Buah kuning kesukaan Kakak Monyet!" },
    { word: "GAJAH", emoji: "🐘", desc: "Hewan memiliki belalai panjang besar!" },
    { word: "BALON", emoji: "🎈", desc: "Gembung warna-warni terbang tinggi!" },
    { word: "MOBIL", emoji: "🚗", desc: "Alat transportasi beroda empat melesat!" },
    { word: "APEL", emoji: "🍎", desc: "Buah renyah berwarna merah segar manis!" },
    { word: "TAS", emoji: "🎒", desc: "Wadah membawa buku-buku sekolah!" }
  ]);
  const [currentSpellingIdx, setCurrentSpellingIdx] = useState(0);
  const [scrambledLetters, setScrambledLetters] = useState<string[]>([]);
  const [spelledAttempt, setSpelledAttempt] = useState<string[]>([]);
  const [spelledUsedIndices, setSpelledUsedIndices] = useState<number[]>([]);
  const [spellingSuccess, setSpellingSuccess] = useState(false);

  // Sub-Game 5C: Rumah Hewan (IPA)
  const [ipaAnimals, setIpaAnimals] = useState([
    { name: "Lumba-lumba", emoji: "🐬", habit: "air", home: "" },
    { name: "Kucing Lucu", emoji: "🐱", habit: "darat", home: "" },
    { name: "Gurita Gurita", emoji: "🐙", habit: "air", home: "" },
    { name: "Sapi Gendut", emoji: "🐮", habit: "darat", home: "" },
    { name: "Ikan Badut", emoji: "🐠", habit: "air", home: "" },
    { name: "Singa Rimba", emoji: "🦁", habit: "darat", home: "" }
  ]);
  const [selectedIpaAnimalIdx, setSelectedIpaAnimalIdx] = useState<number | null>(null);
  const [ipaQuizCompleted, setIpaQuizCompleted] = useState(false);

  // ---- 6. INTERACTIVE FOOTER LOCAL STATES ----
  const [footerMascotSpeech, setFooterMascotSpeech] = useState<string>("Halo sahabat cilik! Aku Piko si kelinci pintar. Klik aku, mainkan mainan musik pelangi di bawah, atau beri aku makan wortel yuk! 🐰💕");
  const [isMascotBouncing, setIsMascotBouncing] = useState(false);
  const [footerMascotExpression, setFooterMascotExpression] = useState<string>("🐰");
  const [stampedIcons, setStampedIcons] = useState<string[]>([]);
  const [activeVisualizerKey, setActiveVisualizerKey] = useState<number | null>(null);
  const [playedNotesCount, setPlayedNotesCount] = useState<number>(0);

  // States for Parents Checklist Challenge
  const [parentCheckedTasks, setParentCheckedTasks] = useState<Record<string, boolean>>({
    task1: false,
    task2: false,
    task3: false,
    task4: false
  });

  // States for child award certificate
  const [certificateName, setCertificateName] = useState<string>("Adik Pintar");
  const [showCertificateModal, setShowCertificateModal] = useState<boolean>(false);

  // States for Left Character Companion (Cici si Kucing Cerdas)
  const [leftCharSpeech, setLeftCharSpeech] = useState<string>("Halo! Aku Cici si Kucing Cerdas. Klik aku untuk meong lucu & rahasia belajar cepat! 🐱✨");
  const [leftCharExpression, setLeftCharExpression] = useState<string>("🐱");
  const [isLeftCharJumping, setIsLeftCharJumping] = useState<boolean>(false);
  const [showLeftBubble, setShowLeftBubble] = useState<boolean>(false);

  // States for Right Character Companion (Bobi si Beruang Musik)
  const [rightCharSpeech, setRightCharSpeech] = useState<string>("Ayo semangat! Aku Bobi si Beruang Pemberani. Klik aku untuk musik drum seru & kejutan gembira! 🐻🥁");
  const [rightCharExpression, setRightCharExpression] = useState<string>("🐻");
  const [isRightCharJumping, setIsRightCharJumping] = useState<boolean>(false);
  const [showRightBubble, setShowRightBubble] = useState<boolean>(false);

  // Play lovely meow-like high pitch sliding chime for Cici helper
  const playCiciHelperSound = () => {
    try {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtxClass();
      if (ctx.state === "suspended") {
        ctx.resume();
      }
      
      // Meow slide synth design
      const now = ctx.currentTime;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.type = "triangle";
      osc1.frequency.setValueAtTime(650, now);
      osc1.frequency.exponentialRampToValueAtTime(1100, now + 0.15);
      osc1.frequency.exponentialRampToValueAtTime(950, now + 0.35);

      osc2.type = "sine";
      osc2.frequency.setValueAtTime(1300, now);
      osc2.frequency.exponentialRampToValueAtTime(2200, now + 0.15);
      osc2.frequency.exponentialRampToValueAtTime(1900, now + 0.35);

      gain.gain.setValueAtTime(0.12, now);
      gain.gain.linearRampToValueAtTime(0.08, now + 0.15);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.45);
      osc2.stop(now + 0.45);
    } catch (e) {
      console.warn("Chime failed", e);
    }
  };

  // Play brave cute drum synth beat for Bobi helper
  const playBobiHelperSound = () => {
    try {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtxClass();
      if (ctx.state === "suspended") {
        ctx.resume();
      }

      // 3D sound arpeggio chord synthesizer design
      const now = ctx.currentTime;
      [0, 0.08, 0.16].forEach((delay, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = "triangle";
        const baseFreq = 261.63 * Math.pow(1.25, idx); // Arpeggiated C-E-G-ish cute sequence
        osc.frequency.setValueAtTime(baseFreq, now + delay);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 2, now + delay + 0.15);

        gain.gain.setValueAtTime(0.15, now + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.3);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + delay);
        osc.stop(now + delay + 0.35);
      });
    } catch (e) {
      console.warn("Bobi synth failed", e);
    }
  };

  const playCustomNote = (frequency: number) => {
    try {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtxClass();
      if (ctx.state === "suspended") {
        ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = "sine";
      osc.frequency.setValueAtTime(frequency, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(frequency + 40, ctx.currentTime + 0.18);

      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.005, ctx.currentTime + 0.35);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.4);
    } catch (e) {
      console.warn("Could not play note", e);
    }
  };

  const playCustomDrum = (type: "drum" | "kecrek" | "simbal" | "tepuk") => {
    try {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtxClass();
      if (ctx.state === "suspended") {
        ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      if (type === "drum") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(150, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(35, ctx.currentTime + 0.16);
        gain.gain.setValueAtTime(0.35, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.2);
      } else if (type === "kecrek") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(4500, ctx.currentTime);
        osc.frequency.setValueAtTime(900, ctx.currentTime + 0.04);
        gain.gain.setValueAtTime(0.09, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.1);
      } else if (type === "simbal") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(950, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(7500, ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.14, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.32);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.35);
      } else if (type === "tepuk") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(290, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(110, ctx.currentTime + 0.09);
        gain.gain.setValueAtTime(0.24, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.005, ctx.currentTime + 0.13);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.15);
      }
    } catch (e) {
      console.warn("Drum sound error", e);
    }
  };

  // ---- 7. INTERACTIVE 3D DASHBOARD DOLL STATE AND SYNTHESIZER ----
  const [dollSpeech, setDollSpeech] = useState<string>("Halo sahabat cilik! Aku Doli, Boneka 3D ajaibmu. Klik aku untuk menari gembira! 🧸🎀");
  const [dollExpression, setDollExpression] = useState<"happy" | "singing" | "wink" | "love">("happy");
  const [isDollDancing, setIsDollDancing] = useState<boolean>(false);
  const [showDollBubble, setShowDollBubble] = useState<boolean>(false);
  const [dollRotation, setDollRotation] = useState<number>(0);

  const playDoliHelperSound = () => {
    try {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtxClass();
      if (ctx.state === "suspended") {
        ctx.resume();
      }
      const now = ctx.currentTime;
      
      // Joyful high giggle chime notes using sine waves
      [0, 0.06, 0.12, 0.18, 0.24].forEach((delay, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = "sine";
        const baseFreq = 659.25 * Math.pow(1.10, idx); // Sweet high pitch sequence
        osc.frequency.setValueAtTime(baseFreq, now + delay);
        osc.frequency.linearRampToValueAtTime(baseFreq + 100, now + delay + 0.08);
        
        gain.gain.setValueAtTime(0.07, now + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.12);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + delay);
        osc.stop(now + delay + 0.15);
      });
    } catch (e) {
      console.warn("Doli sound failed", e);
    }
  };

  // Initialize Balloons on Mount & Balloon Reset
  useEffect(() => {
    resetBalloonsData();
  }, []);

  const resetBalloonsData = () => {
    setPoppedBalloons({});
    const cuteColors = [
      "from-pink-400 to-pink-500",
      "from-sky-400 to-sky-500",
      "from-emerald-400 to-emerald-500",
      "from-amber-400 to-amber-500",
      "from-purple-400 to-purple-500",
      "from-rose-400 to-rose-500",
      "from-teal-400 to-teal-500",
      "from-orange-400 to-orange-500",
      "from-indigo-400 to-indigo-500",
      "from-red-400 to-red-500"
    ];
    // Shuffle colors slightly
    setBalloonsColors([...cuteColors].sort(() => Math.random() - 0.5));
  };

  // ---- 8. SNAKES & LADDERS (ULAR TANGGA INOVATIF) LOCAL STATES & CONFIG ----
  interface KidQuizQuestion {
    question: string;
    options: string[];
    correctAnswer: string;
    rewardText: string;
  }

  const KID_QUIZZES: KidQuizQuestion[] = [
    {
      question: "Kucing bersuara apa ya teman-teman?",
      options: ["Mbeek", "Meong", "Kukuruyuk"],
      correctAnswer: "Meong",
      rewardText: "Hebat! Kucing bersuara Meong. Kamu dapat bonus jalan! 🐱✨"
    },
    {
      question: "Berapa jumlah jari pada satu tangan kita?",
      options: ["3 jari", "5 jari", "10 jari"],
      correctAnswer: "5 jari",
      rewardText: "Pintar! Jari tangan kita ada 5. Kamu mendapat bonus jalan! ✋✨"
    },
    {
      question: "Warna wortel kesukaan kelinci Piko apa ya?",
      options: ["Merah", "Oranye", "Biru"],
      correctAnswer: "Oranye",
      rewardText: "Luar biasa! Wortel berwarna Oranye sehat. Kamu mendapat bonus jalan! 🥕🐰"
    },
    {
      question: "Manakah angka ganjil di bawah ini?",
      options: ["2", "4", "5"],
      correctAnswer: "5",
      rewardText: "Jenius! 5 adalah angka ganjil. Kamu mendapat bonus jalan! 🔢⭐"
    },
    {
      question: "Hewan apa yang punya belalai panjang?",
      options: ["Gajah", "Harimau", "Kelinci"],
      correctAnswer: "Gajah",
      rewardText: "Wow hebat! Gajah punya belalai panjang. Kamu mendapat bonus jalan! 🐘✨"
    },
    {
      question: "Berapa hasil dari 3 + 4?",
      options: ["6", "7", "8"],
      correctAnswer: "7",
      rewardText: "Luar biasa cerdas! 3 + 4 = 7. Kamu mendapat bonus jalan! 🧮🎈"
    },
    {
      question: "Benda apa yang bersinar di siang hari dan menghangatkan bumi?",
      options: ["Bulan", "Bumi", "Matahari"],
      correctAnswer: "Matahari",
      rewardText: "Keren sekali! Matahari bersinar di siang hari. Kamu mendapat bonus jalan! ☀️🌈"
    }
  ];

  const [playerTile, setPlayerTile] = useState<number>(1);
  const [cpuTile, setCpuTile] = useState<number>(1);
  const [gameTurn, setGameTurn] = useState<"player" | "cpu">("player");
  const [diceValue, setDiceValue] = useState<number>(1);
  const [isDiceRolling, setIsDiceRolling] = useState<boolean>(false);
  const [showUlarTanggaQuiz, setShowUlarTanggaQuiz] = useState<boolean>(false);
  const [currentUlarTanggaQuestion, setCurrentUlarTanggaQuestion] = useState<KidQuizQuestion | null>(null);
  const [selectedQuizOption, setSelectedQuizOption] = useState<string | null>(null);
  const [quizFeedback, setQuizFeedback] = useState<string | null>(null);
  const [gameLogs, setGameLogs] = useState<string[]>([]);
  const [isUlarTanggaWinner, setIsUlarTanggaWinner] = useState<"player" | "cpu" | null>(null);

  // --- HANDLERS FOR SNAKES & LADDERS GAMES ---
  const snakesMap: Record<number, number> = {
    12: 4,
    17: 7,
    25: 13,
    29: 19
  };

  const laddersMap: Record<number, number> = {
    3: 11,
    8: 18,
    15: 24,
    22: 28
  };

  const brainBoosterTiles = [5, 10, 14, 20, 26];

  const rollPlayerDice = () => {
    if (isDiceRolling || isUlarTanggaWinner || gameTurn !== "player") return;
    
    setIsDiceRolling(true);
    SoundEffects.playClick();
    addGameLog("🎲 Kamu sedang mengocok dadu ajaib...");
    
    let rollsCount = 0;
    const interval = setInterval(() => {
      setDiceValue(Math.floor(Math.random() * 6) + 1);
      rollsCount++;
      if (rollsCount > 6) {
        clearInterval(interval);
        
        const finalDice = Math.floor(Math.random() * 6) + 1;
        setDiceValue(finalDice);
        setIsDiceRolling(false);
        
        const targetTile = playerTile + finalDice;
        const reachedEnd = targetTile >= 30;
        
        if (reachedEnd) {
          setPlayerTile(30);
          setIsUlarTanggaWinner("player");
          addGameLog(`🎉 SELAMAT!! Dadu bernilai ${finalDice}. Kamu mencapai petak terakhir 30 dan memenangkan permainan! Hore!`);
          triggerConfetti();
        } else {
          if (brainBoosterTiles.includes(targetTile)) {
            const randomQuiz = KID_QUIZZES[Math.floor(Math.random() * KID_QUIZZES.length)];
            setCurrentUlarTanggaQuestion(randomQuiz);
            setSelectedQuizOption(null);
            setQuizFeedback(null);
            setShowUlarTanggaQuiz(true);
            setPlayerTile(targetTile);
            addGameLog(`🧩 Kamu mendarat di Jembatan Otak Kanan (Petak ${targetTile})! Jawab kuis untuk hadiah bonus langkah!`);
            SoundEffects.playSparkle();
          } else {
            const snakeCheck = snakesMap[targetTile];
            const ladderCheck = laddersMap[targetTile];
            
            if (snakeCheck) {
              setPlayerTile(snakeCheck);
              addGameLog(`🐍 Uups! Dadu bernilai ${finalDice}. Kamu mendarat di petak ${targetTile} yang digigit Ular Nakal. Kamu harus jatuh ke petak ${snakeCheck}!`);
              SoundEffects.playPop();
            } else if (ladderCheck) {
              setPlayerTile(ladderCheck);
              addGameLog(`🪜 HOREEE! Dadu bernilai ${finalDice}. Kamu menemukan Tangga Pintar di petak ${targetTile} dan memanjat ke petak ${ladderCheck}!`);
              SoundEffects.playSuccess();
              triggerConfetti();
            } else {
              setPlayerTile(targetTile);
              addGameLog(`🎲 Dadu bernilai ${finalDice}. Kamu melangkah ke petak ${targetTile}.`);
              SoundEffects.playFlip();
            }
            
            setGameTurn("cpu");
          }
        }
      }
    }, 100);
  };

  const handleQuizAnswer = (option: string) => {
    if (!currentUlarTanggaQuestion || selectedQuizOption) return;
    setSelectedQuizOption(option);
    
    if (option === currentUlarTanggaQuestion.correctAnswer) {
      setQuizFeedback(`Betul Sekali! 🌟 ${currentUlarTanggaQuestion.rewardText}`);
      SoundEffects.playSuccess();
      triggerConfetti();
      
      const bonusTile = playerTile + 2;
      const reachedEnd = bonusTile >= 30;
      
      setTimeout(() => {
        if (reachedEnd) {
          setPlayerTile(30);
          setIsUlarTanggaWinner("player");
          addGameLog("🏆 Jawaban cerdas memberi bonus langkah, memenangkanmu permainan!");
        } else {
          const snakeCheck = snakesMap[bonusTile];
          const ladderCheck = laddersMap[bonusTile];
          
          if (snakeCheck) {
            setPlayerTile(snakeCheck);
            addGameLog(`🎲 Bonus +2 membuatmu mendarat di petak ${bonusTile} tapi ada Ular Nakal. Jatuh ke ${snakeCheck}.`);
          } else if (ladderCheck) {
            setPlayerTile(ladderCheck);
            addGameLog(`🪜 Bonus +2 membuatmu mendarat di petak ${bonusTile} & memanjat tangga ke petak ${ladderCheck}!`);
            triggerConfetti();
          } else {
            setPlayerTile(bonusTile);
            addGameLog(`🚀 Jawabanmu benar! Bonus +2 langkah membawamu melaju ke petak ${bonusTile}!`);
          }
        }
        setShowUlarTanggaQuiz(false);
        setCurrentUlarTanggaQuestion(null);
        setGameTurn("cpu");
      }, 3000);
    } else {
      setQuizFeedback(`Kurang Tepat! 😢 Jawabannya yang benar adalah "${currentUlarTanggaQuestion.correctAnswer}". Piko melompat menghiburmu!`);
      SoundEffects.playFlip();
      
      setTimeout(() => {
        setShowUlarTanggaQuiz(false);
        setCurrentUlarTanggaQuestion(null);
        setGameTurn("cpu");
      }, 3000);
    }
  };

  const addGameLog = (msg: string) => {
    setGameLogs(prev => [msg, ...prev.slice(0, 9)]);
  };

  // Trigger Piko (CPU) Turn
  useEffect(() => {
    if (gameTurn === "cpu" && !isUlarTanggaWinner && currentScreen === "ularTangga") {
      const timer = setTimeout(() => {
        setIsDiceRolling(true);
        addGameLog("🦊 Kelinci Piko sedang bersiap mengocok dadu...");
        
        let rollCount = 0;
        const interval = setInterval(() => {
          setDiceValue(Math.floor(Math.random() * 6) + 1);
          rollCount++;
          if (rollCount > 6) {
            clearInterval(interval);
            const cpuDice = Math.floor(Math.random() * 6) + 1;
            setDiceValue(cpuDice);
            setIsDiceRolling(false);
            
            const targetTile = cpuTile + cpuDice;
            const reachedEnd = targetTile >= 30;
            
            if (reachedEnd) {
              setCpuTile(30);
              setIsUlarTanggaWinner("cpu");
              addGameLog(`😢 Yah, Kelinci Piko menggulung dadu ${cpuDice} dan mencapai petak 30 terlebih dahulu! Semangat belajar lagi ya.`);
            } else {
              const snakeCheck = snakesMap[targetTile];
              const ladderCheck = laddersMap[targetTile];
              
              if (snakeCheck) {
                setCpuTile(snakeCheck);
                addGameLog(`🐍 Hihi! Piko mendarat di petak ${targetTile} namun digigit Ular Nakal sehingga jatuh ke petak ${snakeCheck}!`);
              } else if (ladderCheck) {
                setCpuTile(ladderCheck);
                addGameLog(`🪜 Oh oh! Piko menemukan tangga ajaib di petak ${targetTile} & memanjat naik ke petak ${ladderCheck}!`);
              } else {
                setCpuTile(targetTile);
                addGameLog(`🦊 Piko menggulung dadu ${cpuDice} & melangkah ke petak ${targetTile}.`);
              }
            }
            
            setGameTurn("player");
          }
        }, 100);
      }, 2000);
      
      return () => clearTimeout(timer);
    }
  }, [gameTurn, isUlarTanggaWinner, currentScreen, cpuTile]);

  // Helper trigger confetti explosion on correct answers
  const triggerConfetti = () => {
    const emojis = ["⭐", "✨", "🎉", "🎈", "🍬", "🌸", "🦄"];
    const newParticles: ConfettiParticle[] = Array.from({ length: 25 }).map((_, i) => ({
      id: Date.now() + i,
      x: Math.random() * 95,
      y: Math.random() * -20, // offset above screen
      emoji: emojis[Math.floor(Math.random() * emojis.length)],
      size: Math.floor(Math.random() * 16) + 18
    }));
    setParticles(newParticles);
    SoundEffects.playSuccess();
    
    // Clear particles after 2.5 seconds
    setTimeout(() => {
      setParticles([]);
    }, 2500);
  };

  // Safe navigation wrapper to play cute sounds
  const navigateTo = (screen: "dashboard" | "abjad" | "bahasa" | "game" | "komik" | "pelajaran" | "ularTangga") => {
    if (!audioTriggered) setAudioTriggered(true);
    SoundEffects.playClick();
    setCurrentScreen(screen);
    // Reset specific sub states
    if (screen === "game") {
      generateNewMathQuestion();
    }
    if (screen === "komik") {
      setSelectedStoryId(null);
      setActiveComicIdx(0);
    }
    if (screen === "ularTangga") {
      // Setup/Reset snakes and ladders game turn and state
      setPlayerTile(1);
      setCpuTile(1);
      setGameTurn("player");
      setDiceValue(1);
      setIsDiceRolling(false);
      setShowUlarTanggaQuiz(false);
      setCurrentUlarTanggaQuestion(null);
      setSelectedQuizOption(null);
      setQuizFeedback(null);
      setIsUlarTanggaWinner(null);
      setGameLogs(["Selamat datang di Ular Tangga Pintar! Giliranmu untuk mengocok dadu! 🎲"]);
    }
  };

  // Play general audio prompt hint once anywhere on active screen
  const activateSound = () => {
    setAudioTriggered(true);
    SoundEffects.playSparkle();
  };

  // 1. ABJAD COMPONENT FUNCTIONS
  const toggleAlphabetCard = (letter: string) => {
    SoundEffects.playFlip();
    setFlippedCards(prev => ({
      ...prev,
      [letter]: !prev[letter]
    }));
  };

  const resetAllAlphabetCards = () => {
    SoundEffects.playSparkle();
    setFlippedCards({});
  };

  const flipAllAlphabetCards = () => {
    SoundEffects.playSparkle();
    const allTrue: Record<string, boolean> = {};
    ALPHABET_DATA.forEach(c => {
      allTrue[c.letter] = true;
    });
    setFlippedCards(allTrue);
  };

  // ---- 1B. NEW INTERACTIVE PLAYGROUND HANDLERS ----
  
  // Canvas coordinate calculations (mouse & touch)
  const getCanvasCoords = (e: any) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    
    // Support touch
    if (e.touches && e.touches.length > 0) {
      return {
        x: ((e.touches[0].clientX - rect.left) / rect.width) * canvas.width,
        y: ((e.touches[0].clientY - rect.top) / rect.height) * canvas.height
      };
    }
    
    // Support mouse
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height
    };
  };

  const startCanvasDrawing = (e: any) => {
    e.preventDefault();
    const pos = getCanvasCoords(e);
    if (!pos) return;
    
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    
    if (activeStamp) {
      SoundEffects.playSparkle();
      ctx.font = `${brushSize * 3.5}px Sans-Serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(activeStamp, pos.x, pos.y);
      return;
    }
    
    setIsDrawing(true);
    setLastPos(pos);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
  };

  const canvasDraw = (e: any) => {
    if (!isDrawing || activeStamp) return;
    e.preventDefault();
    const pos = getCanvasCoords(e);
    if (!pos) return;
    
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    
    ctx.lineWidth = brushSize;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    
    let color = "#EC4899"; // pink
    if (activeCanvasColor === "blue") color = "#3B82F6";
    if (activeCanvasColor === "yellow") color = "#EAB308";
    if (activeCanvasColor === "green") color = "#10B981";
    if (activeCanvasColor === "purple") color = "#8B5CF6";
    if (activeCanvasColor === "orange") color = "#F97316";
    if (activeCanvasColor === "magic") {
      const hue = (pos.x + pos.y) % 360;
      color = `hsl(${hue}, 100%, 60%)`;
    }
    
    ctx.strokeStyle = color;
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
    setLastPos(pos);
  };

  const stopCanvasDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvasTemplate = (template: string = "blank") => {
    SoundEffects.playFlip();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setCanvasTemplate(template);
    
    if (template === "blank") return;
    
    ctx.fillStyle = "#F1F5F9";
    ctx.lineWidth = 1;
    ctx.font = "bold 200px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    
    if (template === "A") {
      ctx.fillText("A 🍎", canvas.width / 2, canvas.height / 2);
    } else if (template === "B") {
      ctx.fillText("B 🧸", canvas.width / 2, canvas.height / 2);
    } else if (template === "C") {
      ctx.fillText("C 🐱", canvas.width / 2, canvas.height / 2);
    } else if (template === "stars") {
      ctx.fillText("⭐ ✨", canvas.width / 2, canvas.height / 2);
    }
  };

  // Virtual Pet Interact actions
  const feedPiko = (food: "fish" | "milk" | "sugar" | "pet" | "toy") => {
    if (!audioTriggered) setAudioTriggered(true);
    let boost = 0;
    let newWord = "";
    
    if (food === "fish") {
      boost = 20;
      newWord = "Nyam nyam! Meow~ Ikan garing ini sungguh uenakk! 🐟💕";
      setPikoMood("gembira");
      SoundEffects.playSparkle();
    } else if (food === "milk") {
      boost = 15;
      newWord = "Sluuurp... Glek glek! Susu krim putih ini segar sekali! 🍼✨";
      setPikoMood("gembira");
      SoundEffects.playClick();
    } else if (food === "sugar") {
      boost = 25;
      newWord = "Wah! Permen Bintang Pelangi manis kesukaanku! Nyam~ 🍭🌈";
      setPikoMood("gembira");
      SoundEffects.playSuccess();
    } else if (food === "pet") {
      boost = 8;
      newWord = "Purrr... Elusanmu lembut sekali, aku suka dipeluk sahabat pintar! 🥰🐾";
      setPikoMood("manja");
      SoundEffects.playSparkle();
    } else if (food === "toy") {
      boost = 12;
      newWord = "Miaow! Bola wol rajut ini berputar kencang sekali! Serunya bermain! 🧶⚽";
      setPikoMood("manja");
      SoundEffects.playFlip();
    }
    
    // Shoot flying particle emoji
    const particleEmoji = food === "fish" ? "🐟" : food === "milk" ? "🍼" : food === "sugar" ? "🍭" : food === "pet" ? "❤️" : "🧶";
    const particleId = Date.now();
    setPetFeedbackParticles(prev => [
      ...prev,
      { id: particleId, emoji: particleEmoji, x: 30 + Math.random() * 40, y: 30 + Math.random() * 30 }
    ]);
    
    // Fade out particle
    setTimeout(() => {
      setPetFeedbackParticles(prev => prev.filter(p => p.id !== particleId));
    }, 1500);

    setPikoHearts(prev => {
      const nextVal = Math.min(prev + boost, 100);
      if (nextVal === 100 && prev < 100) {
        setTimeout(() => {
          triggerConfetti();
          SoundEffects.playSuccess();
        }, 200);
        newWord = "Horeee! 👑 Kepuasan Piko 100%! Aku sangat menyayangimu, anak hebat! Terima kasih telah merawatku! 🎉🦁";
        setPikoMood("gembira");
      }
      return nextVal;
    });
    
    setPikoSpeech(newWord);
  };

  const putPikoToSleep = () => {
    SoundEffects.playClick();
    setPikoMood("ngantuk");
    setPikoSpeech("Zzz... Selimut hangat ini sangat nyaman... Selamat malam anak hebat, sampai jumpa besok! 💤🌙");
  };

  // 2. LANGUAGE COMPONENT FUNCTIONS
  const playVocabWord = (id: string) => {
    SoundEffects.playClick();
    setRevealedVocabId(prev => (prev === id ? null : id));
  };

  // 3. MATH GAME LOGIC
  const generateNewMathQuestion = () => {
    const num1 = Math.floor(Math.random() * 5) + 1; // 1 to 5
    const num2 = Math.floor(Math.random() * 5) + 1; // 1 to 5
    const correctAnswer = num1 + num2;
    const mathEmojis = ["🍎", "🍓", "🍍", "🦁", "🐰", "🎈", "🚗", "🧸", "🍪", "🍦"];
    const emoji = mathEmojis[Math.floor(Math.random() * mathEmojis.length)];

    // Generate option board
    const optionSet = new Set<number>([correctAnswer]);
    while (optionSet.size < 4) {
      const wrong = Math.floor(Math.random() * 9) + 2; // 2 to 10
      optionSet.add(wrong);
    }
    const options = Array.from(optionSet).sort((a, b) => a - b);

    setMathQuestion({
      num1,
      num2,
      emoji,
      options,
      answer: correctAnswer
    });
    setAnsweredCorrectly(false);
    setMathFeedback({ status: "idle", message: "" });
  };

  const checkMathAnswer = (selected: number) => {
    if (!mathQuestion || answeredCorrectly) return;

    if (selected === mathQuestion.answer) {
      setAnsweredCorrectly(true);
      setStars(prev => prev + 1);
      setMathFeedback({
        status: "correct",
        message: "💎 HOREEE! JAWABANMU BETUL SEKALI! KAMU HEBAT! 🌟"
      });
      triggerConfetti();
    } else {
      SoundEffects.playFail();
      setWrongAttempts(prev => prev + 1);
      setMathFeedback({
        status: "incorrect",
        message: "🤫 Oops, ada kesalahan berhitung! Coba hitung lagi perlahan ya! Kamu pasti bisa! 💪"
      });
    }
  };

  const resetMathGame = () => {
    SoundEffects.playSparkle();
    setStars(0);
    setWrongAttempts(0);
    generateNewMathQuestion();
  };

  // 4. SPELLING GAME SETUP
  const setupSpellingWord = (idx: number) => {
    const wordData = spellingWords[idx];
    if (!wordData) return;

    // Scramble spelling letters
    const letters = wordData.word.split("");
    const scrambled = [...letters].sort(() => Math.random() - 0.5);

    setScrambledLetters(scrambled);
    setSpelledAttempt([]);
    setSpelledUsedIndices([]);
    setSpellingSuccess(false);
  };

  const clickScrambledLetter = (char: string, origIdx: number) => {
    if (spellingSuccess) return;
    if (spelledUsedIndices.includes(origIdx)) return;

    SoundEffects.playClick();
    const updatedAttempt = [...spelledAttempt, char];
    const updatedUsed = [...spelledUsedIndices, origIdx];

    setSpelledAttempt(updatedAttempt);
    setSpelledUsedIndices(updatedUsed);

    // Check if fully spelled
    const targetWord = spellingWords[currentSpellingIdx].word;
    if (updatedAttempt.length === targetWord.length) {
      if (updatedAttempt.join("") === targetWord) {
        setSpellingSuccess(true);
        triggerConfetti();
      } else {
        SoundEffects.playFail();
        // Give short shake and clear
        setTimeout(() => {
          setSpelledAttempt([]);
          setSpelledUsedIndices([]);
        }, 1000);
      }
    }
  };

  const clearSpellingAttempt = () => {
    SoundEffects.playClick();
    setSpelledAttempt([]);
    setSpelledUsedIndices([]);
    setSpellingSuccess(false);
  };

  const nextSpellingWord = () => {
    SoundEffects.playClick();
    const nextIdx = (currentSpellingIdx + 1) % spellingWords.length;
    setCurrentSpellingIdx(nextIdx);
    setupSpellingWord(nextIdx);
  };

  useEffect(() => {
    setupSpellingWord(currentSpellingIdx);
  }, [currentSpellingIdx]);

  // 5. ECOSYSTEM CLASSIFICATION (IPA) FUNCTIONS
  const handleIpaCellClick = (habitat: "darat" | "air") => {
    if (selectedIpaAnimalIdx === null) return;
    
    const targetAnimal = ipaAnimals[selectedIpaAnimalIdx];
    if (targetAnimal.habit === habitat) {
      // Correct! Update animal home
      const listCopy = [...ipaAnimals];
      listCopy[selectedIpaAnimalIdx].home = habitat;
      setIpaAnimals(listCopy);
      
      triggerConfetti();
      setSelectedIpaAnimalIdx(null);

      // Check if all sorted
      const allDone = listCopy.every(a => a.home !== "");
      if (allDone) {
        setIpaQuizCompleted(true);
        SoundEffects.playSparkle();
      }
    } else {
      // Drastic fail feedback
      SoundEffects.playFail();
      alert(`Ooo-oo! ${targetAnimal.emoji} ${targetAnimal.name} tidak tinggal di ${habitat === "darat" ? "Darat 🌳" : "Air 🌊"}! Coba dipikirkan lagi habitat aslinya ya! 😊`);
    }
  };

  const resetIpaQuiz = () => {
    SoundEffects.playSparkle();
    const resetList = ipaAnimals.map(a => ({ ...a, home: "" }));
    setIpaAnimals(resetList);
    setSelectedIpaAnimalIdx(null);
    setIpaQuizCompleted(false);
  };

  // Pop balloon game actions
  const tapBalloon = (balloonIdx: number) => {
    if (poppedBalloons[balloonIdx]) return;
    SoundEffects.playPop();
    setPoppedBalloons(prev => ({ ...prev, [balloonIdx]: true }));
    
    // Check if all popped to trigger victory confetti
    const allPopped = Array.from({ length: 10 }).every((_, i) => poppedBalloons[i] || i === balloonIdx);
    if (allPopped) {
      setTimeout(() => {
         triggerConfetti();
      }, 300);
    }
  };

  // Active School Subject view toggling
  const startSchoolSubject = (id: string) => {
    SoundEffects.playClick();
    setActiveSubjectId(id);
    if (id === "matematika-balon") {
      resetBalloonsData();
    } else if (id === "bahasa-kata") {
      setCurrentSpellingIdx(0);
      setupSpellingWord(0);
    } else if (id === "ipa-ekosistem") {
      resetIpaQuiz();
    }
  };

  const quitSchoolLesson = () => {
    SoundEffects.playClick();
    setActiveSubjectId(null);
  };

  // Generate numbers for balloons rendered visually
  const activeBalloonsPoppedCount = Object.keys(poppedBalloons).filter(k => poppedBalloons[Number(k)]).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#E0F2F1] via-[#FCE4EC] to-[#E3F2FD] text-slate-800 font-sans selection:bg-pink-200 overflow-x-hidden pb-12">
      {/* Background Falling Confetti */}
      <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
        {particles.map(p => (
          <div
            key={p.id}
            className="absolute animate-fall text-2xl"
            style={{
              left: `${p.x}%`,
              top: `${p.y}%`,
              fontSize: `${p.size}px`,
              animationDuration: `${1.5 + Math.random() * 1.5}s`
            }}
          >
            {p.emoji}
          </div>
        ))}
      </div>

      {/* Floating Header Banner */}
      <header className="bg-white/80 backdrop-blur-md border-b-2 border-indigo-100/70 py-3 px-6 md:px-12 sticky top-0 z-40 shadow-xs transition-all duration-300">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          
          {/* Logo Brand / Human Literal Name & Subtitle */}
          <div 
            onClick={() => {
              SoundEffects.playSparkle();
              navigateTo("dashboard");
            }} 
            className="flex items-center gap-3.5 cursor-pointer group active:scale-95 transition-all"
            id="main-logo-container"
          >
            <div className="bg-gradient-to-tr from-pink-100 via-indigo-50 to-amber-100 p-2 rounded-2xl shadow-sm border border-indigo-100/50 text-4xl group-hover:rotate-12 group-hover:scale-110 transition-all duration-300 ease-out">
              👶
            </div>
            <div>
              <h1 className="font-abstract text-2xl md:text-3xl text-slate-800 tracking-tight flex items-center gap-1.5 leading-none">
                Pintar<span className="text-pink-500">Kidz</span>
                <span className="text-[9px] font-sans font-black tracking-widest px-2.5 py-1 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-full border border-emerald-400/20 shadow-3xs">INDONESIA</span>
              </h1>
              <p className="text-[10px] md:text-xs font-bold text-slate-500 mt-1 font-display flex items-center gap-1">
                <span className="animate-pulse">🎨</span> Belajar Seru • Bermain Gembira!
              </p>
            </div>
          </div>

          {/* Interactive header utility */}
          <div className="flex items-center flex-wrap justify-center gap-3">
            
            {/* Live Kid Achievements Capsule - Triggers Piagam on Click */}
            <div 
              onClick={() => {
                SoundEffects.playSuccess();
                triggerConfetti();
                setShowCertificateModal(true);
              }}
              title="Ketuk untuk melihat Piagam Penghargaan Hebatmu!"
              className="flex items-center gap-3 bg-gradient-to-r from-amber-50 to-pink-50 hover:from-amber-100 hover:to-pink-100 border-2 border-dashed border-amber-305 px-3 py-1.5 rounded-full cursor-pointer transition-all duration-200 hover:shadow-xs hover:scale-102 active:scale-95 select-none"
            >
              <div className="flex items-center gap-1 text-slate-700 font-display font-black text-xs">
                <span className="text-amber-500 leading-none">⭐</span>
                <span className="text-amber-800 text-[11px] font-bold">{stars} <span className="hidden xs:inline">Bintang</span></span>
              </div>
              <div className="w-[1px] h-3 bg-slate-300" />
              <div className="flex items-center gap-1 text-slate-700 font-display font-black text-xs">
                <span className="text-pink-500 leading-none">🏅</span>
                <span className="text-pink-805 text-[11px] font-bold">{stampedIcons.length} <span className="hidden xs:inline">Stiker</span></span>
              </div>
            </div>

            {/* Interactive Sound Controller */}
            <button
              onClick={() => {
                SoundEffects.playClick();
                activateSound();
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-full font-display font-black text-xs tracking-wider uppercase border transition-all duration-200 shadow-3xs active:scale-95 cursor-pointer ${
                audioTriggered 
                  ? "bg-emerald-50 border-emerald-350 text-emerald-800 hover:bg-emerald-100" 
                  : "bg-white hover:bg-slate-50 border-dashed border-pink-300 text-pink-600 animate-pulse-gentle"
              }`}
              title={audioTriggered ? "Suara hidup!" : "Aktifkan suara untuk musik & meong kucing"}
            >
              {audioTriggered ? (
                <div className="flex items-center gap-1.5">
                  <div className="flex items-end gap-[2px] h-3.5 w-3.5">
                    <span className="w-[2px] h-2 bg-emerald-600 rounded-full animate-bounce [animation-delay:0.1s]"></span>
                    <span className="w-[2px] h-3.5 bg-emerald-600 rounded-full animate-bounce [animation-delay:0.3s]"></span>
                    <span className="w-[2px] h-1.5 bg-emerald-600 rounded-full animate-bounce [animation-delay:0.5s]"></span>
                    <span className="w-[2px] h-3 bg-emerald-600 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                  </div>
                  <span>Suara Aktif</span>
                </div>
              ) : (
                <span className="flex items-center gap-1.5">
                  <Volume2 className="w-4 h-4" />
                  Nyalakan Suara
                </span>
              )}
            </button>
            
            {currentScreen !== "dashboard" && (
              <button
                onClick={() => {
                  SoundEffects.playClick();
                  navigateTo("dashboard");
                }}
                className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-display font-black text-xs tracking-wider uppercase rounded-full transition-all shadow-3xs active:scale-95 cursor-pointer border border-indigo-500/30"
              >
                <Home className="w-3.5 h-3.5" />
                Menu Utama
              </button>
            )}
          </div>

        </div>
      </header>

      {/* Main Container Content */}
      <main className="max-w-6xl mx-auto px-4 mt-8">

        {/* ==================== SCREEN 1: MAIN DASHBOARD ==================== */}
        {currentScreen === "dashboard" && (
          <div className="animate-pop" id="dashboard-screen">
            {/* Hero Card */}
            <div className="bg-white/55 backdrop-blur-xl border border-white/85 rounded-[32px] p-6 md:p-10 mb-8 shadow-xl relative overflow-hidden transition-all duration-500 hover:shadow-2xl hover:scale-[1.01] hover:border-amber-200 group/card">
              {/* Background decorative animations */}
              <div className="absolute right-12 top-6 opacity-10 text-5xl pointer-events-none select-none animate-spin-slow">
                ☀️
              </div>
              <div className="absolute left-1/3 top-8 opacity-15 text-3xl pointer-events-none select-none animate-pulse-gentle">
                ✨
              </div>
              <div className="absolute right-1/4 bottom-12 opacity-15 text-5xl pointer-events-none select-none animate-float-reverse">
                🎈
              </div>
              <div className="absolute -right-6 -bottom-10 opacity-20 text-[120px] md:text-[160px] pointer-events-none select-none animate-float filter drop-shadow-md z-0">
                🚀
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
                {/* Left Side: Brand Text & Actions */}
                <div className="lg:col-span-8 flex flex-col items-start text-left">
                  <span className="inline-block bg-white/75 backdrop-blur-md text-amber-700 font-display font-bold text-xs md:text-sm px-3.5 py-1.5 rounded-full mb-3 border border-white/60 transition-all duration-300 hover:bg-amber-50 hover:scale-105 cursor-default">
                    <span className="inline-block animate-wave origin-[70%_75%] mr-1">👋</span> Halo Anak Hebat Indonesia!
                  </span>
                  <h2 className="font-abstract text-3xl md:text-5xl lg:text-5xl leading-snug text-slate-800 pb-1 tracking-wide">
                    Ayo <span className="text-pink-500">Jelajahi</span> Dunia <span className="text-sky-500">Ilmu</span> yang <span className="text-amber-500">Menakjubkan!</span> 🌟
                  </h2>
                  <p className="text-slate-600 font-medium mt-3 text-base md:text-lg leading-relaxed max-w-2xl">
                    PintarKidz membantu anak-anak usia 4-8 tahun menguasai abjad, melatih berhitung dasar, belajar bahasa asing dan lokal, serta membaca kisah dongeng penuh hikmah.
                  </p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <button 
                      onClick={() => navigateTo("abjad")}
                      className="group bg-pink-400/90 hover:bg-pink-500 backdrop-blur-sm text-white font-display font-bold px-6 py-3 rounded-2xl shadow-md cursor-pointer transition-all active:scale-95 text-base flex items-center gap-2"
                    >
                      <span className="group-hover:animate-bounce inline-block">🍎</span> Mulai Abjad A-Z
                    </button>
                    <button 
                      onClick={() => navigateTo("game")}
                      className="group bg-amber-400/90 hover:bg-amber-500 backdrop-blur-sm text-slate-800 font-display font-bold px-6 py-3 rounded-2xl shadow-md cursor-pointer transition-all active:scale-95 text-base flex items-center gap-1.5"
                    >
                      <span className="group-hover:rotate-[360deg] transition-transform duration-500 ease-out inline-block">⭐</span> Game Berhitung
                    </button>
                  </div>
                </div>

                {/* Right Side: Magnificent Interactive 3D Doll */}
                <div className="lg:col-span-4 flex flex-col items-center justify-center relative mt-6 lg:mt-0">
                  {/* Dynamic Speech Bubble for Doli */}
                  <div className={`absolute -top-24 w-60 bg-white/95 backdrop-blur-md border-[3.5px] border-pink-400 rounded-2xl p-3 shadow-[0_12px_28px_rgba(244,63,94,0.25)] text-left z-20 transition-all duration-300 ${
                    showDollBubble ? "scale-100 opacity-100 translate-y-0" : "scale-75 opacity-0 translate-y-4 pointer-events-none"
                  }`}>
                    <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-4 h-4 bg-white border-r-[3.5px] border-b-[3.5px] border-pink-400 rotate-45" />
                    <span className="text-[10px] font-display font-black text-pink-700 uppercase tracking-widest block mb-0.5">
                      🎀 DOLI BONEKA AJAIB:
                    </span>
                    <p className="text-[11px] text-slate-700 font-display font-bold leading-relaxed">
                      {dollSpeech}
                    </p>
                  </div>

                  {/* The Doll Body wrapping container */}
                  <div 
                    id="doli-interactive-doll"
                    onMouseEnter={() => setShowDollBubble(true)}
                    onMouseLeave={() => setShowDollBubble(false)}
                    onClick={() => {
                      playDoliHelperSound();
                      setIsDollDancing(true);
                      setDollRotation(prev => prev + 360);
                      const expressions: ("happy" | "singing" | "wink" | "love")[] = ["happy", "singing", "wink", "love"];
                      const nextExpr = expressions[Math.floor(Math.random() * expressions.length)];
                      setDollExpression(nextExpr);
                      
                      const speeches = [
                        "Yeeey! Senang sekali rasanya diputar-putar kawan! 🌸👑",
                        "Aku bisa bernyanyi loh! Ting-tang-ting-ting! 🎼🎻",
                        "Mau stiker? Di bawah halaman ada banyak stiker untukmu! ⭐🏅",
                        "Kirimkan aku cinta kasih! Aku suka sekali berteman hangat! 💖🎀",
                        "Wah, kamu hebat sekali gigih belajar setiap hari! 🚀📚"
                      ];
                      setDollSpeech(speeches[Math.floor(Math.random() * speeches.length)]);
                      triggerConfetti();
                      setTimeout(() => setIsDollDancing(false), 1200);
                    }}
                    style={{
                      transform: `rotateY(${dollRotation}deg) scale(${isDollDancing ? 1.12 : 1})`,
                      transition: "transform 1.2s cubic-bezier(0.175, 0.885, 0.32, 1.275)"
                    }}
                    className="w-48 h-56 relative select-none flex flex-col items-center justify-between cursor-pointer group active:scale-95"
                  >
                    {/* Magical float orbits behind Doli */}
                    <div className="absolute inset-0 bg-pink-100/35 rounded-full blur-xl pointer-events-none group-hover:scale-125 transition-transform duration-700" />
                    
                    {/* Layered Hair Bows */}
                    <div className="absolute top-1 left-7 w-8 h-8 bg-rose-400 rounded-full border-2 border-white shadow-sm -rotate-12 group-hover:rotate-45 transition-transform" />
                    <div className="absolute top-1 right-7 w-8 h-8 bg-rose-400 rounded-full border-2 border-white shadow-sm rotate-12 group-hover:-rotate-45 transition-transform" />

                    {/* Doll Head Sphere */}
                    <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-pink-50 via-amber-50 to-white border-4 border-white shadow-[0_8px_16px_rgba(244,63,94,0.15),inset_0_-4px_8px_rgba(244,63,94,0.06)] relative flex items-center justify-center z-10 animate-pulse-gentle">
                      
                      {/* Detailed Dolls hair bangs */}
                      <div className="absolute -top-1 left-2 right-2 h-6 bg-pink-400 rounded-t-full border-b-2 border-pink-500" />
                      
                      {/* Dynamic Blinking Glass Eyes */}
                      <div className="flex gap-4 mt-2">
                        {dollExpression === "wink" ? (
                          <>
                            <div className="w-4 h-4 rounded-full bg-slate-800 relative flex items-center justify-center border border-white">
                              <div className="w-1.5 h-1.5 bg-white rounded-full absolute top-0.5 left-0.5" />
                            </div>
                            <div className="w-4 h-1 bg-slate-800 rounded-full self-center" />
                          </>
                        ) : dollExpression === "love" ? (
                          <>
                            <span className="text-xl animate-pulse">❤️</span>
                            <span className="text-xl animate-pulse">❤️</span>
                          </>
                        ) : (
                          <>
                            <div className="w-4 h-4 rounded-full bg-slate-800 relative flex items-center justify-center border border-white">
                              <div className="w-1.5 h-1.5 bg-white rounded-full absolute top-0.5 left-0.5" />
                            </div>
                            <div className="w-4 h-4 rounded-full bg-slate-800 relative flex items-center justify-center border border-white">
                              <div className="w-1.5 h-1.5 bg-white rounded-full absolute top-0.5 left-0.5" />
                            </div>
                          </>
                        )}
                      </div>

                      {/* Sweet glowing cheeks */}
                      <div className="absolute bottom-5 left-4 w-4 h-2 bg-rose-300 rounded-full opacity-60 blur-[0.5px]" />
                      <div className="absolute bottom-5 right-4 w-4 h-2 bg-rose-300 rounded-full opacity-60 blur-[0.5px]" />

                      {/* Dynamic Mouth */}
                      <div className="absolute bottom-4 left-1/2 -translate-x-1/2">
                        {dollExpression === "singing" ? (
                          <div className="w-3.5 h-3.5 rounded-full bg-red-500 border border-white animate-bounce" />
                        ) : (
                          <div className="w-4 h-2.5 bg-red-400 rounded-b-full border border-red-500" />
                        )}
                      </div>

                      {/* Sparkling tiara crown */}
                      <div className="absolute -top-4 left-1/2 -translate-x-1/2 text-2xl animate-pulse">
                        👑
                      </div>

                    </div>

                    {/* Doll Neck joint */}
                    <div className="w-4 h-3 bg-amber-100 border-x border-slate-200 z-0 -mt-1" />

                    {/* Doll Dress Body - Realistic glossy ruffled cone dress */}
                    <div className="w-28 h-24 bg-gradient-to-b from-rose-400 via-pink-400 to-rose-500 rounded-full border-4 border-white shadow-[0_10px_20px_rgba(244,63,94,0.25),inset_0_4px_8px_rgba(255,255,255,0.7)] relative -mt-2 flex flex-col justify-end overflow-hidden z-10">
                      
                      {/* Ruffle lace layering stripes */}
                      <div className="absolute top-2 w-full h-1 bg-white/40" />
                      <div className="absolute top-6 w-full h-1 bg-white/30" />
                      
                      {/* Big decorative golden ribbon center */}
                      <div className="absolute -top-1 left-1/2 -translate-x-1/2 transform text-amber-300 text-xl animate-pulse">
                        ⭐
                      </div>

                      {/* Floating glowing heart symbols */}
                      <span className="absolute bottom-4 left-4 text-xs font-bold text-white/50 animate-bounce">🎀</span>
                      <span className="absolute bottom-4 right-4 text-xs font-bold text-white/50 animate-bounce">✨</span>

                      {/* Lacey white hem footer */}
                      <div className="w-full h-4 bg-white/90 border-t border-slate-200 text-[8px] flex justify-center items-center font-black text-rose-500 uppercase tracking-widest leading-none">
                        SWEET DOLI
                      </div>
                    </div>

                    {/* Shoes/Feet - 3D Spheres with golden stars */}
                    <div className="flex gap-6 -mt-2.5 z-10 relative">
                      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-amber-300 to-amber-500 border-2 border-white shadow-md flex items-center justify-center hover:scale-110 transition-transform">
                        <span className="text-[10px]">✨</span>
                      </div>
                      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-amber-300 to-amber-500 border-2 border-white shadow-md flex items-center justify-center hover:scale-110 transition-transform">
                        <span className="text-[10px]">✨</span>
                      </div>
                    </div>

                  </div>

                  {/* 3D Circular Pedestal */}
                  <div className="mt-2 flex flex-col items-center">
                    {/* Dual cylinder platform stack */}
                    <div className="w-32 h-5 bg-gradient-to-b from-pink-300 via-pink-400 to-rose-600 border-x-2 border-white rounded-full shadow-[0_6px_15px_rgba(244,63,94,0.3)] flex items-center justify-center relative">
                      <div className="w-28 h-2 bg-gradient-to-b from-white/60 to-transparent rounded-full opacity-60" />
                    </div>
                    {/* Feed virtual treat button shelf below doll */}
                    <div className="flex gap-2.5 mt-3">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          playDoliHelperSound();
                          setDollExpression("love");
                          setDollSpeech("Nyam nyam! Permen lollipop stroberi manis ini mengembalikan energiku seratus persen! ❤️🍭");
                          triggerConfetti();
                          setTimeout(() => setDollExpression("happy"), 1800);
                        }}
                        className="bg-white/80 hover:bg-white border border-pink-200 font-display font-bold text-[10px] text-pink-700 px-3 py-1.5 rounded-xl shadow-2xs hover:scale-105 active:scale-95 transition-all outline-none"
                      >
                        🍭 Suap Permen
                      </button>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          playDoliHelperSound();
                          setDollExpression("singing");
                          setDollSpeech("Tralala trilili! Mahkota mutiara ajaib membuatku merasa seperti ratu mawar tercerdas! 👑🌹");
                          triggerConfetti();
                          setTimeout(() => setDollExpression("happy"), 1800);
                        }}
                        className="bg-white/80 hover:bg-white border border-amber-200 font-display font-bold text-[10px] text-amber-800 px-3 py-1.5 rounded-xl shadow-2xs hover:scale-105 active:scale-95 transition-all outline-none"
                      >
                        👑 Beri Mahkota
                      </button>
                    </div>
                  </div>

                </div>
              </div>
            </div>

            {/* Menu Header */}
            <h3 className="font-abstract text-xl md:text-3xl lg:text-4xl bg-gradient-to-r from-pink-400 via-purple-400 via-sky-400 to-amber-400 bg-clip-text text-transparent mb-8 text-center tracking-wide py-1">
              🎨 Pilih Menu Bermain Sambil Belajar 🎨
            </h3>

            {/* Grid Menu Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">

              {/* Card 1: Alphabet & Taman Bermain Kreatif */}
              <div 
                onClick={() => navigateTo("abjad")}
                className="bg-gradient-to-br from-pink-50/90 to-amber-50/90 hover:from-pink-100/90 hover:to-amber-100/95 backdrop-blur-xl border-2 border-pink-200/80 hover:border-pink-350 rounded-[32px] p-6 flex flex-col justify-between cursor-pointer transition-all hover:-translate-y-2.5 shadow-lg hover:shadow-[0_20px_40px_rgba(244,63,94,0.15)] group relative overflow-hidden"
              >
                <div className="absolute right-3 top-3 bg-white/75 backdrop-blur-md p-3.5 rounded-2xl text-4xl shadow-sm group-hover:scale-120 group-hover:rotate-12 transition-all border border-white/60 animate-float">
                  🐱
                </div>
                {/* Floating shine particles */}
                <span className="absolute left-6 top-2 text-pink-300 pointer-events-none opacity-20 text-xs animate-pulse">✨</span>
                <span className="absolute right-12 bottom-4 text-amber-300 pointer-events-none opacity-30 text-lg animate-float-reverse">🌟</span>
                
                <div className="mb-8">
                  <div className="flex gap-1.5 items-center">
                    <span className="text-pink-600 bg-pink-100/70 backdrop-blur-md px-2.5 py-0.5 rounded-full border border-pink-200/50 font-display font-bold text-2xs uppercase tracking-wider">Taman Kreatif</span>
                    <span className="text-white bg-gradient-to-r from-red-400 to-pink-500 px-2 py-0.5 rounded-full text-[9px] font-black tracking-widest uppercase animate-pulse">BARU! 🎨🌟</span>
                  </div>
                  <h4 className="font-display font-black text-2xl text-slate-800 mt-2.5 flex items-center gap-1.5">
                    Abjad & Gambar Piko
                  </h4>
                  <p className="text-slate-650 text-xs mt-2.5 font-medium leading-relaxed">
                    Mainkan flashcard alfabet 3D lucu, corat-coret mewarnai dengan kuas krayon sihir, serta suapi ikan & rawat kucing Piko virtual kesayanganmu!
                  </p>
                  
                  {/* Visual checklist indicators for kids */}
                  <div className="mt-4 flex flex-col gap-1.5 bg-white/50 p-2.5 rounded-2xl border border-white/60">
                    <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                      <span>🍎</span> Kartu Abjad 3D Interaktif
                    </div>
                    <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                      <span>🎨</span> Studio Gambar Berwarna & Stiker
                    </div>
                    <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                      <span>🐾</span> Kamar Main Piko si Kucing Cerdas
                    </div>
                  </div>
                </div>
                
                <div className="font-display font-black text-xs text-pink-600 bg-pink-50/70 backdrop-blur-xs px-4 py-2.5 rounded-2xl border-2 border-pink-100 group-hover:bg-pink-100 group-hover:scale-105 w-fit flex items-center gap-1 transition-all">
                  <span>✨</span> Masuk Taman Bermain →
                </div>
              </div>

              {/* Card 2: Language tabs */}
              <div 
                onClick={() => navigateTo("bahasa")}
                className="bg-gradient-to-br from-sky-50/90 to-violet-50/90 hover:from-sky-100/90 hover:to-violet-100/95 backdrop-blur-xl border-2 border-sky-200/80 hover:border-sky-350 rounded-[32px] p-6 flex flex-col justify-between cursor-pointer transition-all hover:-translate-y-2.5 shadow-lg hover:shadow-[0_20px_40px_rgba(56,189,248,0.15)] group relative overflow-hidden"
              >
                <div className="absolute right-3 top-3 bg-white/75 backdrop-blur-md p-3.5 rounded-2xl text-4xl shadow-sm group-hover:scale-120 group-hover:rotate-12 transition-all border border-white/60 animate-float">
                  🗣️
                </div>
                {/* Floating shine particles */}
                <span className="absolute left-10 top-3 text-sky-400 pointer-events-none opacity-25 text-xs animate-pulse">✨</span>
                <span className="absolute right-14 bottom-6 text-violet-400 pointer-events-none opacity-30 text-lg animate-float-reverse">🌟</span>

                <div className="mb-8">
                  <div className="flex gap-1.5 items-center">
                    <span className="text-sky-600 bg-sky-100/70 backdrop-blur-md px-2.5 py-0.5 rounded-full border border-sky-200/50 font-display font-bold text-2xs uppercase tracking-wider">Kamus Cilik</span>
                    <span className="text-violet-750 bg-violet-100 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase">Multi-Bahasa 🇬🇧</span>
                  </div>
                  <h4 className="font-display font-black text-2xl text-slate-800 mt-2.5 flex items-center gap-1.5">
                    Belajar Bahasa
                  </h4>
                  <p className="text-slate-650 text-xs mt-2.5 font-medium leading-relaxed">
                    Belajar Bahasa Inggris ceria dan eksplorasi Bahasa Lampung daerah setempat lengkap dengan panduan logat daerah suara lucu!
                  </p>

                  {/* Visual checklist indicators for kids */}
                  <div className="mt-4 flex flex-col gap-1.5 bg-white/50 p-2.5 rounded-2xl border border-white/60">
                    <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                      <span>🇬🇧</span> Kamul Cilik Inggris Bergambar
                    </div>
                    <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                      <span>🏝️</span> Bahasa Daerah Lampung Api/Nyo
                    </div>
                    <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                      <span>🔊</span> Panduan Logat & Suara Interaktif
                    </div>
                  </div>
                </div>

                <div className="font-display font-black text-xs text-sky-600 bg-sky-50/70 backdrop-blur-xs px-4 py-2.5 rounded-2xl border-2 border-sky-100 group-hover:bg-sky-100 group-hover:scale-105 w-fit flex items-center gap-1 transition-all">
                  <span>✨</span> Mulai Belajar →
                </div>
              </div>

              {/* Card 3: Math Addition */}
              <div 
                onClick={() => navigateTo("game")}
                className="bg-gradient-to-br from-amber-50/90 to-orange-50/90 hover:from-amber-100/90 hover:to-orange-100/95 backdrop-blur-xl border-2 border-amber-200/80 hover:border-amber-350 rounded-[32px] p-6 flex flex-col justify-between cursor-pointer transition-all hover:-translate-y-2.5 shadow-lg hover:shadow-[0_20px_40px_rgba(245,158,11,0.15)] group relative overflow-hidden"
              >
                <div className="absolute right-3 top-3 bg-white/75 backdrop-blur-md p-3.5 rounded-2xl text-4xl shadow-sm group-hover:scale-120 group-hover:rotate-12 transition-all border border-white/60 animate-float-reverse">
                  ⭐
                </div>
                {/* Floating shine particles */}
                <span className="absolute left-8 top-4 text-amber-400 pointer-events-none opacity-25 text-sm animate-spin-slow">🌟</span>
                <span className="absolute right-16 bottom-5 text-orange-400 pointer-events-none opacity-20 text-xs animate-pulse">✨</span>

                <div className="mb-8">
                  <div className="flex gap-1.5 items-center">
                    <span className="text-amber-805 bg-amber-100/70 backdrop-blur-md px-2.5 py-0.5 rounded-full border border-amber-200/50 font-display font-bold text-2xs uppercase tracking-wider">Kuis Pintar</span>
                    <span className="text-white bg-gradient-to-r from-amber-500 to-orange-500 px-2 py-0.5 rounded-full text-[9px] font-black uppercase">POPULER 🔥</span>
                  </div>
                  <h4 className="font-display font-black text-2xl text-slate-800 mt-2.5 flex items-center gap-1.5">
                    Game Asah Otak
                  </h4>
                  <p className="text-slate-650 text-xs mt-2.5 font-medium leading-relaxed">
                    Latihan matematika penjumlahan penjumlahan 1-10 bergambar buah ceria. Koleksi bintang gemerlap hadiah kepintaranmu!
                  </p>

                  {/* Visual checklist indicators for kids */}
                  <div className="mt-4 flex flex-col gap-1.5 bg-white/50 p-2.5 rounded-2xl border border-white/60">
                    <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                      <span>🍎</span> Penjumlahan Buah Bergambar Ceria
                    </div>
                    <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                      <span>🌟</span> Koin & Gem Pintar Mengkilap
                    </div>
                    <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                      <span>🏆</span> Level Tantangan Nilai 100
                    </div>
                  </div>
                </div>

                <div className="font-display font-black text-xs text-amber-700 bg-amber-50/70 backdrop-blur-xs px-4 py-2.5 rounded-2xl border-2 border-amber-100 group-hover:bg-amber-100 group-hover:scale-105 w-fit flex items-center gap-1 transition-all">
                  <span>✨</span> Main Sekarang →
                </div>
              </div>

              {/* Card 4: Comic Reader */}
              <div 
                onClick={() => navigateTo("komik")}
                className="bg-gradient-to-br from-orange-50/90 to-rose-50/90 hover:from-orange-100/90 hover:to-rose-100/95 backdrop-blur-xl border-2 border-orange-200/80 hover:border-orange-350 rounded-[32px] p-6 flex flex-col justify-between cursor-pointer transition-all hover:-translate-y-2.5 shadow-lg hover:shadow-[0_20px_40px_rgba(249,115,22,0.15)] group relative overflow-hidden"
              >
                <div className="absolute right-3 top-3 bg-white/75 backdrop-blur-md p-3.5 rounded-2xl text-4xl shadow-sm group-hover:scale-120 group-hover:rotate-12 transition-all border border-white/60 animate-float">
                  📖
                </div>
                {/* Floating shine particles */}
                <span className="absolute left-12 top-2 text-rose-450 pointer-events-none opacity-25 text-xs animate-pulse">🎈</span>
                <span className="absolute right-10 bottom-8 text-orange-400 pointer-events-none opacity-20 text-lg animate-float-reverse">🍁</span>

                <div className="mb-8">
                  <div className="flex gap-1.5 items-center">
                    <span className="text-orange-700 bg-orange-100/70 backdrop-blur-md px-2.5 py-0.5 rounded-full border border-orange-200/50 font-display font-bold text-2xs uppercase tracking-wider">Buku Cerita</span>
                    <span className="text-rose-700 bg-rose-100 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase">Dongeng Lucu 🐜</span>
                  </div>
                  <h4 className="font-display font-black text-2xl text-slate-800 mt-2.5 flex items-center gap-1.5">
                    Baca Komik Dongeng
                  </h4>
                  <p className="text-slate-650 text-xs mt-2.5 font-medium leading-relaxed">
                    Petualangan dongeng Semut dan Belalang penuh teladan moral, didesain dalam balon percakapan gambar lucu penuh warna!
                  </p>

                  {/* Visual checklist indicators for kids */}
                  <div className="mt-4 flex flex-col gap-1.5 bg-white/50 p-2.5 rounded-2xl border border-white/60">
                    <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                      <span>🐜</span> Dongeng Karakter Semut Cerdas
                    </div>
                    <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                      <span>💬</span> Balon Percakapan Mirip Komik Asli
                    </div>
                    <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                      <span>🦉</span> Pelajaran Moral Karakter Hebat
                    </div>
                  </div>
                </div>

                <div className="font-display font-black text-xs text-orange-700 bg-orange-50/70 backdrop-blur-xs px-4 py-2.5 rounded-2xl border-2 border-orange-100 group-hover:bg-orange-100 group-hover:scale-105 w-fit flex items-center gap-1 transition-all">
                  <span>✨</span> Buka Buku Cerita →
                </div>
              </div>

              {/* Card 5: School subject mini game lessons */}
              <div 
                onClick={() => navigateTo("pelajaran")}
                className="bg-gradient-to-br from-emerald-50/90 to-teal-50/90 hover:from-emerald-100/90 hover:to-teal-100/95 backdrop-blur-xl border-2 border-emerald-200/80 hover:border-emerald-350 rounded-[32px] p-6 flex flex-col justify-between cursor-pointer transition-all hover:-translate-y-2.5 shadow-lg hover:shadow-[0_20px_40px_rgba(16,185,129,0.15)] group relative overflow-hidden"
              >
                <div className="absolute right-3 top-3 bg-white/75 backdrop-blur-md p-3.5 rounded-2xl text-4xl shadow-sm group-hover:scale-120 group-hover:rotate-12 transition-all border border-white/60 animate-float-reverse">
                  🏫
                </div>
                {/* Floating shine particles */}
                <span className="absolute left-6 top-3 text-emerald-400 pointer-events-none opacity-20 text-xs animate-pulse">🍃</span>
                <span className="absolute right-12 bottom-6 text-teal-400 pointer-events-none opacity-25 text-md animate-float">🌿</span>

                <div className="mb-8">
                  <div className="flex gap-1.5 items-center">
                    <span className="text-emerald-700 bg-emerald-100/70 backdrop-blur-md px-2.5 py-0.5 rounded-full border border-emerald-200/50 font-display font-bold text-2xs uppercase tracking-wider">Tugas Sekolah</span>
                    <span className="text-teal-700 bg-teal-100 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase">Game Modul 🧩</span>
                  </div>
                  <h4 className="font-display font-black text-2xl text-slate-800 mt-2.5 flex items-center gap-1.5">
                    Pelajaran Sekolah Sapi
                  </h4>
                  <p className="text-slate-650 text-xs mt-2.5 font-medium leading-relaxed">
                    Eksplorasi modul pelajaran lengkap Matematika Balon, Tebak Ejaan Suku Kata Bahasa Indonesia, dan Ekosistem Tempat Hewan!
                  </p>

                  {/* Visual checklist indicators for kids */}
                  <div className="mt-4 flex flex-col gap-1.5 bg-white/50 p-2.5 rounded-2xl border border-white/60">
                    <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                      <span>🎈</span> Matematika Ledak Balon Seru
                    </div>
                    <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                      <span>🧩</span> Tebak & Susun Suku Kata Cerdas
                    </div>
                    <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                      <span>🌳</span> Habitat Air & Darat Ekosistem Hewan
                    </div>
                  </div>
                </div>

                <div className="font-display font-black text-xs text-emerald-700 bg-emerald-50/70 backdrop-blur-xs px-4 py-2.5 rounded-2xl border-2 border-emerald-100 group-hover:bg-emerald-100 group-hover:scale-105 w-fit flex items-center gap-1 transition-all">
                  <span>✨</span> Masuk Kelas Pintar →
                </div>
              </div>

              {/* Card 6: Interactive Snakes & Ladders / Brain Game */}
              <div 
                onClick={() => navigateTo("ularTangga")}
                className="bg-gradient-to-br from-indigo-50/90 to-pink-50/90 hover:from-indigo-100/90 hover:to-pink-100/95 backdrop-blur-xl border-2 border-indigo-200/80 hover:border-pink-350 rounded-[32px] p-6 flex flex-col justify-between cursor-pointer transition-all hover:-translate-y-2.5 shadow-lg hover:shadow-[0_20px_40px_rgba(99,102,241,0.15)] group relative overflow-hidden animate-pop"
              >
                <div className="absolute right-3 top-3 bg-white/75 backdrop-blur-md p-3.5 rounded-2xl text-4xl shadow-sm group-hover:scale-120 group-hover:rotate-12 transition-all border border-white/60 animate-bounce">
                  🎲
                </div>
                {/* Floating shine particles */}
                <span className="absolute left-8 top-3 text-indigo-400 pointer-events-none opacity-25 text-xs animate-pulse">⭐</span>
                <span className="absolute right-14 bottom-6 text-pink-400 pointer-events-none opacity-20 text-lg animate-float">🐍</span>

                <div className="mb-8">
                  <div className="flex gap-1.5 items-center">
                    <span className="text-indigo-700 bg-indigo-100/70 backdrop-blur-md px-2.5 py-0.5 rounded-full border border-indigo-200/50 font-display font-bold text-2xs uppercase tracking-wider">Game Baru</span>
                    <span className="text-white bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 px-2 py-0.5 rounded-full text-[9px] font-black uppercase animate-pulse">HOT GAME 🚀</span>
                  </div>
                  <h4 className="font-display font-black text-2xl text-slate-800 mt-2.5 flex items-center gap-1.5 align-middle">
                    Ular Tangga & Asah Otak 🎲
                  </h4>
                  <p className="text-slate-650 text-xs mt-2.5 font-medium leading-relaxed">
                    Main dadu multiplayer seru melawan Kelinci Piko! Lewati tangga emas, hindari ular nakal, & jawab kuis cerdas penambah bonus langkah!
                  </p>

                  {/* Checklist options */}
                  <div className="mt-4 flex flex-col gap-1.5 bg-white/50 p-2.5 rounded-2xl border border-white/60">
                    <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                      <span>🎲</span> Papan Ular Tangga Warna-Warni 3D
                    </div>
                    <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                      <span>🧩</span> Jembatan Kuis Asah Otak Kanan
                    </div>
                    <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                      <span>🦊</span> Lawan Piko (Kecerdasan Buatan Cilik)
                    </div>
                  </div>
                </div>

                <div className="font-display font-black text-xs text-indigo-700 bg-indigo-50/70 backdrop-blur-xs px-4 py-2.5 rounded-2xl border-2 border-indigo-100 group-hover:bg-indigo-100 group-hover:scale-105 w-fit flex items-center gap-1 transition-all">
                  <span>✨</span> Gelinding Dadu Sekarang →
                </div>
              </div>

            </div>

            {/* Full Width Parents Guide Banner Section */}
            <div className="mt-10 bg-indigo-50/70 border-2 border-indigo-150 rounded-[32px] p-6 md:p-8 shadow-xl relative overflow-hidden group">
              <div className="absolute right-6 top-6 bg-white/90 backdrop-blur-md p-4 rounded-3xl text-5xl shadow-sm group-hover:scale-110 transition-all border border-indigo-100 text-indigo-500 animate-float hidden lg:block">
                🏡
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                {/* Left Side (7 columns on large screens) */}
                <div className="lg:col-span-7 flex flex-col justify-between">
                  <div>
                    <span className="text-indigo-700 bg-indigo-100 px-3.5 py-1 rounded-full border border-indigo-200 font-display font-bold text-xs uppercase tracking-wider">
                      👨‍👩‍👧‍👦 Ruang Panduan Orang Tua
                    </span>
                    <h4 className="font-display font-black text-2xl md:text-3xl text-slate-800 mt-3">
                      Saran Belajar Ceria & Kehangatan Keluarga
                    </h4>
                    <p className="text-slate-650 font-medium text-sm md:text-base mt-2 leading-relaxed">
                      Tingkatkan tumbuh kembang motorik, logika, bahasa, dan kehangatan psikologis dengan memandu aktivitas buah hati Anda secara interaktif di rumah!
                    </p>

                    {/* Highly structured grid for Parents tips */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                      <div className="bg-white p-4 rounded-2xl border border-slate-200/60 shadow-xs hover:-translate-y-1 transition-all">
                        <span className="text-3xl block mb-2">🗣️</span>
                        <h5 className="font-display font-bold text-sm text-slate-800">Interaksi & Suara</h5>
                        <p className="text-xs text-slate-550 font-medium leading-relaxed mt-1">
                          Ikuti mengeja kosa kata, intonasi, dan suara ekspresif komik bersama buah hati Anda untuk melatih pelafalan verbal anak.
                        </p>
                      </div>

                      <div className="bg-white p-4 rounded-2xl border border-slate-200/60 shadow-xs hover:-translate-y-1 transition-all">
                        <span className="text-3xl block mb-2">💖</span>
                        <h5 className="font-display font-bold text-sm text-slate-800">Pujian Positif</h5>
                        <p className="text-xs text-slate-550 font-medium leading-relaxed mt-1">
                          Berikan tepuk tangan hangat dan pujian positif setiap kali anak berhasil menebak kata atau menjawab kuis ular tangga.
                        </p>
                      </div>

                      <div className="bg-white p-4 rounded-2xl border border-slate-200/60 shadow-xs hover:-translate-y-1 transition-all">
                        <span className="text-3xl block mb-2">👪</span>
                        <h5 className="font-display font-bold text-sm text-slate-800">Screen Time Sehat</h5>
                        <p className="text-xs text-slate-550 font-medium leading-relaxed mt-1">
                          Atur batasan waktu bermain gadget maksimal 30-45 menit sekali sesi, diakhiri dengan evaluasi moral bersahabat.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Side (5 columns on large screens) - This fills the big screen empty space completely with a beautiful interactive logger */}
                <div className="lg:col-span-12 xl:col-span-5 bg-white border-2 border-indigo-150 rounded-[28px] p-6 shadow-sm flex flex-col justify-between relative overflow-hidden min-h-[300px]">
                  <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-gradient-to-br from-indigo-100 to-transparent rounded-full opacity-60 pointer-events-none" />
                  
                  <div>
                    <span className="text-[10px] bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full border border-indigo-100 font-display font-black uppercase tracking-wider block w-fit">
                      🎯 Tantangan Kompak Hari Ini
                    </span>
                    <h5 className="font-display font-black text-lg text-slate-850 mt-2">
                      Checklist Aktivitas Orang Tua & Anak
                    </h5>
                    <p className="text-[11px] text-slate-500 font-semibold leading-relaxed mt-1">
                      Sentuh setiap aktivitas yang telah Anda lakukan bersama si kecil untuk menambah motivasi belajar:
                    </p>

                    <div className="space-y-2 mt-4">
                      {[
                        { key: "task1", label: "Mengeja Abjad Bersama 🗣️" },
                        { key: "task2", label: "Membuat Melodi Musik 🎹" },
                        { key: "task3", label: "Diskusi Hikmah Dongeng 🐜" },
                        { key: "task4", label: "Batas Waktu Layar Sehat ⏰" },
                      ].map((item) => {
                        const isChecked = parentCheckedTasks[item.key];
                        return (
                          <button
                            key={item.key}
                            onClick={() => {
                              SoundEffects.playPop();
                              setParentCheckedTasks(prev => {
                                const updated = { ...prev, [item.key]: !prev[item.key] };
                                const itemsCount = Object.values(updated).filter(Boolean).length;
                                if (itemsCount === 4) {
                                  SoundEffects.playSuccess();
                                  triggerConfetti();
                                }
                                return updated;
                              });
                            }}
                            className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl border font-display font-bold text-xs transition-all outline-none cursor-pointer ${
                              isChecked
                                ? "bg-emerald-50 border-emerald-250 text-emerald-800 shadow-3xs"
                                : "bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700"
                            }`}
                          >
                            <span>{item.label}</span>
                            <span className={`text-base font-sans transition-all duration-300 ${isChecked ? "scale-115 text-emerald-600 font-bold" : "text-slate-350 opacity-60"}`}>
                              {isChecked ? "✅" : "⭕"}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t border-slate-150 relative z-10">
                    <div className="flex items-center justify-between text-2xs font-extrabold uppercase text-slate-500 tracking-wider">
                      <span>Kemajuan:</span>
                      <span className="text-indigo-600 font-black">
                        {Object.values(parentCheckedTasks).filter(Boolean).length} dari 4 Berhasil!
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden mt-1.5 border border-slate-200/50">
                      <div 
                        className="bg-gradient-to-r from-indigo-500 to-emerald-400 h-full transition-all duration-500 rounded-full"
                        style={{ width: `${(Object.values(parentCheckedTasks).filter(Boolean).length / 4) * 100}%` }}
                      />
                    </div>

                    {/* Achievement status badge */}
                    <div className="mt-3 flex items-center justify-between gap-1.5">
                      <div className="flex items-center gap-1">
                        <span className="text-base">
                          {(() => {
                            const count = Object.values(parentCheckedTasks).filter(Boolean).length;
                            if (count === 4) return "🏆";
                            if (count >= 2) return "🌟";
                            return "🌱";
                          })()}
                        </span>
                        <span className="text-[10px] font-display font-black text-slate-700 uppercase tracking-wide">
                          {(() => {
                            const count = Object.values(parentCheckedTasks).filter(Boolean).length;
                            if (count === 4) return "Super Team Hebat!";
                            if (count >= 2) return "Pasangan Kompak";
                            return "Sesi Mulai";
                          })()}
                        </span>
                      </div>

                      {Object.values(parentCheckedTasks).some(Boolean) && (
                        <button
                          onClick={() => {
                            SoundEffects.playClick();
                            setParentCheckedTasks({ task1: false, task2: false, task3: false, task4: false });
                          }}
                          className="text-[9px] font-black text-slate-400 hover:text-slate-650 cursor-pointer hover:underline uppercase"
                        >
                          Ulangi 🔄
                        </button>
                      )}
                    </div>
                  </div>

                </div>
              </div>
            </div>

          </div>
        )}


        {/* ==================== SCREEN 2: ABJAD INTERAKTIF & TAMAN BERMAIN ==================== */}
        {currentScreen === "abjad" && (
          <div className="animate-pop" id="abjad-screen">
            
            {/* Play Centre Choice Tabs */}
            <div className="flex flex-wrap md:flex-nowrap gap-3 mb-6 bg-white/40 backdrop-blur-xl p-2 rounded-[28px] border border-white/80 shadow-md">
              <button
                onClick={() => {
                  SoundEffects.playClick();
                  setAbjadActiveTab("flashcard");
                }}
                className={`flex-1 flex items-center justify-center gap-2.5 px-6 py-4 rounded-2xl font-display font-black text-sm md:text-base border transition-all ${
                  abjadActiveTab === "flashcard"
                    ? "bg-pink-500/95 border-pink-600 text-white shadow-md -translate-y-0.5"
                    : "bg-transparent border-transparent text-slate-600 hover:bg-white/40 hover:text-slate-800"
                }`}
              >
                <span className="text-xl md:text-2xl">🍎</span>
                Kartu Abjad 3D
              </button>
              
              <button
                onClick={() => {
                  SoundEffects.playClick();
                  setAbjadActiveTab("gambar");
                }}
                className={`flex-1 flex items-center justify-center gap-2.5 px-6 py-4 rounded-2xl font-display font-black text-sm md:text-base border transition-all ${
                  abjadActiveTab === "gambar"
                    ? "bg-amber-400/95 border-amber-500 text-slate-800 shadow-md -translate-y-0.5"
                    : "bg-transparent border-transparent text-slate-600 hover:bg-white/40 hover:text-slate-800"
                }`}
              >
                <span className="text-xl md:text-2xl">🎨</span>
                Studio Gambar & Stiker
                <span className="text-[9px] px-1.5 py-0.5 bg-rose-500 text-white rounded-full font-bold uppercase animate-pulse leading-none ml-1">Seru!</span>
              </button>
              
              <button
                onClick={() => {
                  SoundEffects.playClick();
                  setAbjadActiveTab("pet");
                }}
                className={`flex-1 flex items-center justify-center gap-2.5 px-6 py-4 rounded-2xl font-display font-black text-sm md:text-base border transition-all ${
                  abjadActiveTab === "pet"
                    ? "bg-emerald-500/95 border-emerald-600 text-white shadow-md -translate-y-0.5"
                    : "bg-transparent border-transparent text-slate-600 hover:bg-white/40 hover:text-slate-800"
                }`}
              >
                <span className="text-xl md:text-2xl">🐾</span>
                Kamar Bermain Piko
                <span className="text-[9px] px-1.5 py-0.5 bg-emerald-100 text-emerald-705 rounded-full font-bold uppercase leading-none ml-1">Imut</span>
              </button>
            </div>

            {/* TAB 1 CONTENT: FLASHCARDS */}
            {abjadActiveTab === "flashcard" && (
              <div className="animate-pop">
                {/* Screen Header */}
                <div className="flex flex-col sm:flex-row justify-between items-center bg-white/45 backdrop-blur-xl p-6 rounded-[32px] border border-white/80 mb-8 gap-4 shadow-lg">
                  <div>
                    <span className="bg-pink-100/60 backdrop-blur-xs text-pink-700 text-xs font-display font-bold px-3 py-1 rounded-full uppercase border border-pink-200/50">
                      Eksplorasi Menyenangkan
                    </span>
                    <h2 className="font-display font-black text-3xl text-slate-805 mt-2">
                      🍎 Abjad Interaktif Pintar
                    </h2>
                    <p className="text-slate-550 text-sm font-semibold mt-1">
                      Ketuk kartu abjad di bawah untuk melihat animasi 3D balik memutar, menebak kata, dan emoji heronya!
                    </p>
                  </div>

                  {/* Quick helper controls */}
                  <div className="flex gap-2 shrink-0">
                    <button
                      onClick={resetAllAlphabetCards}
                      className="px-4 py-2 bg-pink-100/60 border border-pink-200/60 hover:bg-pink-200/60 text-pink-700 rounded-2xl font-display font-bold text-xs transition-all active:scale-95 flex items-center gap-1.5 backdrop-blur-md"
                    >
                      <RotateCcw className="w-4 h-4" />
                      Tutup Semua
                    </button>
                    <button
                      onClick={flipAllAlphabetCards}
                      className="px-4 py-2 bg-emerald-100/60 border border-emerald-250/60 hover:bg-emerald-200/60 text-emerald-700 rounded-2xl font-display font-bold text-xs transition-all active:scale-95 backdrop-blur-md"
                    >
                      Buka Semua A-Z
                    </button>
                  </div>
                </div>

                {/* Alphabet Grid Container */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">
                  {ALPHABET_DATA.map((card: AlphabetCard) => {
                    const isFlipped = flippedCards[card.letter];
                    return (
                      <div
                        key={card.letter}
                        onClick={() => toggleAlphabetCard(card.letter)}
                        className="h-44 perspective-1000 cursor-pointer select-none"
                        id={`alphabet-card-${card.letter}`}
                      >
                        {/* card element with 3D flip animation */}
                        <div
                          className={`relative w-full h-full duration-500 preserve-3d transition-transform ${
                            isFlipped ? "rotate-y-180" : ""
                          }`}
                        >
                          {/* FRONT OF THE CARD (Letter) */}
                          <div className={`absolute inset-0 backface-hidden w-full h-full flex flex-col justify-center items-center rounded-2xl border border-white/80 bg-white/55 backdrop-blur-md shadow-md transition-shadow hover:shadow-lg`}>
                            <span className="font-display font-black text-6xl text-slate-700">
                              {card.letter}
                            </span>
                            <span className="text-xs font-display font-bold text-slate-400 mt-2 bg-white/80 px-2.5 py-0.5 rounded-full border border-white/60">
                              KETUK
                            </span>
                          </div>

                          {/* BACK OF THE CARD (Word + Emoji) */}
                          <div className="absolute inset-0 backface-hidden rotate-y-180 w-full h-full flex flex-col justify-center items-center bg-white/80 backdrop-blur-md rounded-2xl border border-white/90 shadow-inner">
                            <span className="text-5xl animate-bounce" role="img" aria-label={card.word}>
                              {card.emoji}
                            </span>
                            <span className="font-display font-black text-2xl text-slate-800 mt-3 uppercase tracking-wide">
                              {card.word}
                            </span>
                            <span className="text-2xs font-display font-bold text-slate-400 border border-white/40 px-2.5 py-0.5 rounded-full mt-1.5 bg-white/50 uppercase shadow-3xs">
                              {card.letter} kembali
                            </span>
                          </div>

                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 2 CONTENT: STUDIO GAMBAR & STIKER */}
            {abjadActiveTab === "gambar" && (
              <div className="animate-pop grid grid-cols-1 lg:grid-cols-12 gap-6 bg-white/45 backdrop-blur-xl p-6 md:p-8 rounded-[32px] border border-white/80 shadow-lg">
                
                {/* Control Tools panel (Col 4) */}
                <div className="lg:col-span-4 flex flex-col gap-6">
                  {/* Card Section Title */}
                  <div>
                    <span className="bg-amber-100 text-amber-800 text-[10px] font-display font-black px-2.5 py-1 rounded-full uppercase border border-amber-200">
                      Studio Kreatif Anak 🎨
                    </span>
                    <h3 className="font-display font-black text-2xl text-slate-800 mt-1.5 leading-tight">
                      Krayon & Stiker Sihir
                    </h3>
                    <p className="text-slate-600 text-xs mt-1.5 font-medium leading-relaxed">
                      Corat-coret bebas, atau pilih pola huruf di bawah untuk latihan menebalkan dan menggambar. Tempel stiker lucu juga lho!
                    </p>
                  </div>

                  {/* 1. Color Palette Selector */}
                  <div className="flex flex-col gap-2">
                    <span className="text-[10px] font-display font-black text-slate-500 uppercase tracking-widest flex items-center gap-1">
                      🌈 PILIH WARNA KRAYON
                    </span>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: "pink", name: "💗 Pink", bg: "bg-pink-500" },
                        { id: "blue", name: "💙 Biru", bg: "bg-blue-500" },
                        { id: "yellow", name: "💛 Kuning", bg: "bg-yellow-400" },
                        { id: "green", name: "💚 Hijau", bg: "bg-emerald-500" },
                        { id: "purple", name: "💜 Ungu", bg: "bg-purple-500" },
                        { id: "orange", name: "🧡 Oranye", bg: "bg-orange-500" },
                        { id: "magic", name: "🌈 Pelangi", bg: "bg-gradient-to-r from-red-400 via-yellow-400 to-blue-500" }
                      ].map(col => (
                        <button
                          key={col.id}
                          tabIndex={0}
                          type="button"
                          onClick={() => {
                            SoundEffects.playClick();
                            setActiveCanvasColor(col.id as any);
                            setActiveStamp(null); // auto revert to brush
                          }}
                          className={`p-2 rounded-xl text-center text-xs font-display font-black border transition-all active:scale-95 flex items-center justify-center gap-1.5 ${
                            activeCanvasColor === col.id && !activeStamp
                              ? "bg-slate-800 text-white border-slate-900 shadow-sm"
                              : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                          }`}
                        >
                          <span className={`w-3 h-3 rounded-full ${col.bg}`}></span>
                          {col.id === "magic" ? "Sihir" : ""}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 2. Stamp / Sticker Selector */}
                  <div className="flex flex-col gap-2">
                    <span className="text-[10px] font-display font-black text-slate-500 uppercase tracking-widest">
                      🧸 TEMPEL STIKER LUCU (TAP STIKER LALU KLIK PAPAN)
                    </span>
                    <div className="flex flex-wrap gap-2 p-2 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                      <button
                        type="button"
                        onClick={() => {
                          SoundEffects.playClick();
                          setActiveStamp(null);
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-display font-black border transition-all active:scale-95 ${
                          activeStamp === null
                            ? "bg-pink-500 text-white border-pink-600 shadow-sm"
                            : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        ✏️ Mode Kuas
                      </button>
                      
                      {["⭐", "🍎", "🧸", "🎈", "🐱", "🍩", "🚀", "🌸", "🦋", "🦁"].map(st => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => {
                            SoundEffects.playClick();
                            setActiveStamp(st);
                          }}
                          className={`text-xl p-1 px-3.5 rounded-xl border transition-all active:scale-95 hover:bg-white ${
                            activeStamp === st
                              ? "bg-amber-400 border-amber-500 text-slate-800 scale-105 shadow-sm"
                              : "bg-white text-slate-700 border-slate-200"
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 3. Brush Size selector */}
                  <div className="flex flex-col gap-1.5">
                    <span className="text-[10px] font-display font-black text-slate-500 uppercase tracking-widest">
                      📏 UKURAN KUAS / STIKER
                    </span>
                    <div className="flex gap-2">
                      {[
                        { size: 10, name: "Tipis ✏️" },
                        { size: 20, name: "Sedang 🖌️" },
                        { size: 35, name: "Tebal 🖍️" }
                      ].map(br => (
                        <button
                          key={br.size}
                          type="button"
                          onClick={() => {
                            SoundEffects.playClick();
                            setBrushSize(br.size);
                          }}
                          className={`flex-1 py-2 rounded-xl text-xs font-display font-black border transition-all active:scale-95 ${
                            brushSize === br.size
                              ? "bg-sky-500 text-white border-sky-600 shadow-sm"
                              : "bg-white text-slate-700 border-slate-200"
                          }`}
                        >
                          {br.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 4. Trace outlines template row */}
                  <div className="flex flex-col gap-2">
                    <span className="text-[10px] font-display font-black text-slate-500 uppercase tracking-widest">
                      🧩 POLA BELAJAR TEBALKAN
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { id: "blank", name: "📄 Kertas Kosong" },
                        { id: "A", name: "🍎 Huruf A" },
                        { id: "B", name: "🧸 Huruf B" },
                        { id: "C", name: "🐱 Huruf C" },
                        { id: "stars", name: "⭐ Bintang" }
                      ].map(temp => (
                        <button
                          key={temp.id}
                          type="button"
                          onClick={() => {
                            clearCanvasTemplate(temp.id);
                          }}
                          className={`px-3 py-2 rounded-xl text-xs text-left font-display font-bold border transition-all active:scale-95 flex items-center justify-between ${
                            canvasTemplate === temp.id
                              ? "bg-emerald-500 text-white border-emerald-600"
                              : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                          }`}
                        >
                          <span>{temp.name}</span>
                          {canvasTemplate === temp.id && <span>✔️</span>}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 5. Magic Action */}
                  <button
                    type="button"
                    onClick={() => clearCanvasTemplate(canvasTemplate)}
                    className="w-full bg-rose-500 hover:bg-rose-600 text-white font-display font-black text-xs py-3.5 rounded-2xl shadow-md transition-all active:scale-[0.98] flex items-center justify-center gap-1.5"
                  >
                    <span>🧹</span> Sapu Papan Gambar!
                  </button>

                </div>

                {/* Canvas Drawing Board (Col 8) */}
                <div className="lg:col-span-8 flex flex-col items-center justify-center">
                  <div className="w-full bg-slate-200 p-3 rounded-[32px] border-4 border-slate-350 shadow-inner max-w-2xl">
                    <div className="bg-white rounded-[24px] overflow-hidden relative cursor-crosshair">
                      <canvas
                        ref={canvasRef}
                        width={640}
                        height={400}
                        onMouseDown={startCanvasDrawing}
                        onMouseMove={canvasDraw}
                        onMouseUp={stopCanvasDrawing}
                        onMouseLeave={stopCanvasDrawing}
                        onTouchStart={startCanvasDrawing}
                        onTouchMove={canvasDraw}
                        onTouchEnd={stopCanvasDrawing}
                        className="w-full max-w-full h-[400px] block bg-white touch-none"
                      />
                    </div>
                  </div>
                  
                  {/* Bottom design guidance for kids */}
                  <p className="text-slate-400 font-display font-bold text-center text-xs mt-3 flex items-center gap-1.5 select-none text-slate-500 bg-white/55 px-4 py-2 rounded-full border border-white/60">
                    <span>💡</span> <b>Tips Pintar:</b> Gunakan jari tanganmu atau mouse untuk mulai menggambar or mencorat-coret bebas!
                  </p>
                </div>

              </div>
            )}

            {/* TAB 3 CONTENT: VIRTUAL PET ROOM */}
            {abjadActiveTab === "pet" && (
              <div className="animate-pop grid grid-cols-1 lg:grid-cols-12 gap-8 bg-white/45 backdrop-blur-xl p-6 md:p-8 rounded-[32px] border border-white/80 shadow-lg">
                
                {/* Visual Pet Screen container (Col 7) */}
                <div className="lg:col-span-7 flex flex-col justify-between">
                  <div className="bg-gradient-to-br from-[#E8F5E9] via-[#E1F5FE] to-[#F1F8E9] p-6 md:p-8 rounded-[28px] border-2 border-emerald-100 shadow-inner relative min-h-[420px] flex flex-col justify-between overflow-hidden group/pet-garden">
                    
                    {/* Floating decoration hearts & stars */}
                    <div className="absolute left-6 top-6 text-emerald-400 pointer-events-none opacity-20 text-3xl animate-float">🍀</div>
                    <div className="absolute right-8 top-16 text-yellow-400 pointer-events-none opacity-25 text-3xl animate-spin-slow">🌟</div>
                    <div className="absolute left-1/4 bottom-16 text-pink-400 pointer-events-none opacity-20 text-2xl animate-float-reverse">🌸</div>
                    
                    {/* Live Food Feed feedback absolute particles */}
                    {petFeedbackParticles.map(p => (
                      <span
                        key={p.id}
                        className="absolute text-5xl animate-float pointer-events-none z-20"
                        style={{ left: `${p.x}%`, top: `${p.y}%`, transition: "all 1s" }}
                      >
                        {p.emoji}
                      </span>
                    ))}

                    {/* Speech Bubble Above Piko */}
                    <div className="bg-white p-4 rounded-2xl border-2 border-emerald-100 shadow-sm relative z-10 max-w-md mx-auto animate-bounce-gentle">
                      <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-4 h-4 bg-white border-b-2 border-r-2 border-emerald-100 rotate-45 transform"></div>
                      <p className="text-slate-800 text-xs md:text-sm font-display font-extrabold text-center leading-relaxed">
                        🔊 {pikoSpeech}
                      </p>
                    </div>

                    {/* Giant Interactive Pet Visual Character */}
                    <div className="flex flex-col items-center justify-center my-6 relative select-none">
                      {/* Interactive click/tap aura */}
                      <div 
                        onClick={() => feedPiko("pet")}
                        className="w-48 h-48 rounded-full bg-white/45 backdrop-blur-xs flex items-center justify-center border-4 border-dashed border-emerald-250 cursor-pointer duration-300 hover:scale-105 active:scale-95 group relative hover:border-emerald-400 hover:bg-white/60"
                      >
                        <div className="absolute -inset-1 rounded-full border border-dotted border-white animate-spin-slow pointer-events-none"></div>
                        <span className={`text-8xl block select-none cursor-pointer filter drop-shadow-md transition-all duration-300 ${
                          pikoMood === "lapar"
                            ? "animate-pulse md:scale-105"
                            : pikoMood === "gembira"
                              ? "animate-bounce scale-110 rotate-6"
                              : pikoMood === "manja"
                                ? "animate-float scale-105 -rotate-3"
                                : "scale-95 opacity-85 rotate-12"
                        }`}>
                          {pikoHearts === 100 && pikoMood !== "ngantuk" ? (
                            "🏆👑"
                          ) : pikoMood === "lapar" ? (
                            "😿"
                          ) : pikoMood === "gembira" ? (
                            "😸"
                          ) : pikoMood === "manja" ? (
                            "😽"
                          ) : (
                            "😴"
                          )}
                        </span>
                        
                        {/* Interactive floating tap tooltip hint */}
                        <span className="absolute bottom-2 text-[9px] uppercase tracking-widest font-display font-black px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-full border border-emerald-300 opacity-60 group-hover:opacity-100 transition-opacity">
                          💆 ELUS ME
                        </span>
                      </div>
                      
                      {/* Piko Name tag plate */}
                      <span className="mt-3.5 bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-display font-black text-xs px-4 py-1.5 rounded-full shadow-md border-2 border-emerald-300 animate-pulse-gentle">
                        {pikoHearts === 100 ? "👑 Raja Piko Cerdas 👑" : "🐾 Piko si Kucing Pintar"}
                      </span>
                    </div>

                    {/* Progress Bar of Satisfaction */}
                    <div className="bg-white/80 p-4 rounded-2xl border border-emerald-150 relative z-10">
                      <div className="flex justify-between items-center text-[10px] font-display font-black text-slate-500 uppercase tracking-wider mb-2">
                        <span>📊 BAR KEPUASAN PIKO</span>
                        <span className="text-emerald-600 font-bold">♥ {pikoHearts}%</span>
                      </div>
                      <div className="w-full bg-slate-100 h-4 rounded-full overflow-hidden border border-slate-200">
                        <div 
                          className="bg-gradient-to-r from-emerald-400 to-teal-500 h-full rounded-full transition-all duration-500 shadow-inner"
                          style={{ width: `${pikoHearts}%` }}
                        />
                      </div>
                      <p className="text-[10px] text-slate-450 mt-1.5 text-center font-semibold font-sans">
                        {pikoHearts === 100 
                          ? "Hore! Piko sudah sangat kenyang dan senang sekali! 🏆👑" 
                          : "Ayo suapi Piko ikan, susu or camilan manis agar bar terisi penuh! 🎉"}
                      </p>
                    </div>

                  </div>
                </div>

                {/* Interaction Action Panel (Col 5) */}
                <div className="lg:col-span-5 flex flex-col justify-between py-2">
                  <div>
                    <span className="bg-emerald-100 text-emerald-855 text-[10px] font-display font-black px-2.5 py-1 rounded-full uppercase border border-emerald-200">
                      Cinta Hewan & Kasih Orangtua 💖
                    </span>
                    <h3 className="font-display font-black text-2xl text-slate-800 mt-2 leading-tight">
                      Ayoo Rawat Piko!
                    </h3>
                    <p className="text-slate-600 text-xs mt-2 font-medium leading-relaxed">
                      Latih kelembutan hati anak dengan memelihara kucing Piko. Pilih berbagai camilan lezat dan mainan interaktif di bawah untuk dihadiahkan kepada Piko!
                    </p>
                  </div>

                  {/* Feed actions container */}
                  <div className="grid grid-cols-2 gap-3.5 my-6">
                    <button
                      type="button"
                      onClick={() => feedPiko("fish")}
                      className="bg-white hover:bg-emerald-50 text-slate-800 font-display font-black border-2 border-emerald-100 rounded-2xl p-4 transition-all duration-300 active:scale-95 shadow-sm text-left flex flex-col justify-between h-28 group/feed"
                    >
                      <span className="text-3xl block group-hover/feed:scale-110 transition-transform w-fit">🐟</span>
                      <div>
                        <h4 className="text-xs md:text-sm font-black text-slate-700 leading-none">Ikan Garing</h4>
                        <p className="text-[9px] text-emerald-600 mt-1 leading-none font-bold">+20 Kepuasan</p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => feedPiko("milk")}
                      className="bg-white hover:bg-emerald-50 text-slate-800 font-display font-black border-2 border-emerald-100 rounded-2xl p-4 transition-all duration-300 active:scale-95 shadow-sm text-left flex flex-col justify-between h-28 group/feed"
                    >
                      <span className="text-3xl block group-hover/feed:scale-110 transition-transform w-fit">🍼</span>
                      <div>
                        <h4 className="text-xs md:text-sm font-black text-slate-700 leading-none">Suku Susu</h4>
                        <p className="text-[9px] text-emerald-600 mt-1 leading-none font-bold">+15 Kepuasan</p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => feedPiko("sugar")}
                      className="bg-white hover:bg-emerald-50 text-slate-800 font-display font-black border-2 border-emerald-100 rounded-2xl p-4 transition-all duration-300 active:scale-95 shadow-sm text-left flex flex-col justify-between h-28 group/feed"
                    >
                      <span className="text-3xl block group-hover/feed:scale-110 transition-transform w-fit">🍭</span>
                      <div>
                        <h4 className="text-xs md:text-sm font-black text-slate-700 leading-none">Permen Bintang</h4>
                        <p className="text-[9px] text-emerald-600 mt-1 leading-none font-bold">+25 Kepuasan</p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => feedPiko("toy")}
                      className="bg-white hover:bg-emerald-50 text-slate-800 font-display font-black border-2 border-emerald-100 rounded-2xl p-4 transition-all duration-300 active:scale-95 shadow-sm text-left flex flex-col justify-between h-28 group/feed"
                    >
                      <span className="text-3xl block group-hover/feed:scale-110 transition-transform w-fit">🧶</span>
                      <div>
                        <h4 className="text-xs md:text-sm font-black text-slate-700 leading-none">Bola Wol</h4>
                        <p className="text-[9px] text-emerald-600 mt-1 leading-none font-bold">+12 Kepuasan</p>
                      </div>
                    </button>
                  </div>

                  {/* Sleep and reset control */}
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        SoundEffects.playClick();
                        setPikoHearts(25);
                        setPikoMood("lapar");
                        setPikoSpeech("Miaow! Piko lapar lagi... Tolong suapi aku ya kawan pintar! 🐟🐾");
                      }}
                      className="flex-1 px-4 py-3 bg-slate-100 hover:bg-slate-200 border border-slate-250 text-slate-500 rounded-xl font-display font-bold text-xs transition-colors active:scale-95 flex items-center justify-center gap-1.5"
                    >
                      🔄 Lapar Lagi
                    </button>
                    
                    <button
                      type="button"
                      onClick={putPikoToSleep}
                      className="flex-1 px-4 py-3 bg-slate-700 hover:bg-slate-800 text-white rounded-xl font-display font-black text-xs transition-colors active:scale-95 flex items-center justify-center gap-1.5 shadow-md border-transparent border-0"
                    >
                      😴 Bobok Lucu
                    </button>
                  </div>

                </div>

              </div>
            )}

            {/* Back to Home Button at bottom */}
            <div className="flex justify-center mt-12 mb-6">
              <button
                onClick={() => navigateTo("dashboard")}
                className="px-8 py-3.5 bg-white/50 backdrop-blur-md hover:bg-white/70 border border-white text-slate-700 font-display font-bold text-base rounded-2xl shadow-sm transition-all active:scale-95 flex items-center gap-2"
              >
                <ArrowLeft className="w-5 h-5 text-slate-400" />
                Kembali ke Menu Utama
              </button>
            </div>

          </div>
        )}


        {/* ==================== SCREEN 3: BELAJAR BAHASA (BILINGUAL) ==================== */}
        {currentScreen === "bahasa" && (
          <div className="animate-pop" id="bahasa-screen">
            
            {/* Screen Header */}
            <div className="bg-white/45 backdrop-blur-xl p-6 rounded-[32px] border border-white/80 mb-8 shadow-lg">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <span className="bg-sky-100/60 backdrop-blur-xs text-sky-700 text-xs font-display font-bold px-3 py-1 rounded-full uppercase border border-sky-200/50">
                    Kosa Kata & Terjemahan
                  </span>
                  <h2 className="font-display font-black text-3xl text-slate-805 mt-2">
                    🗣️ Belajar Bahasa Pintar
                  </h2>
                  <p className="text-slate-550 text-sm font-semibold mt-1">
                    Belajar Bahasa Inggris dunia, atau eksplorasi Bahasa Lampung daerah setempat lengkap dengan panduan pelafalan.
                  </p>
                </div>

                {/* Main Toggle Tabs between English and Lampung */}
                <div className="flex bg-white/20 backdrop-blur-md p-1.5 rounded-2xl border border-white/40 shrink-0 self-stretch sm:self-auto shadow-inner">
                  <button
                    onClick={() => {
                      SoundEffects.playClick();
                      setSelectedLangTab("english");
                      setSelectedCategoryIdx(0);
                      setRevealedVocabId(null);
                    }}
                    className={`flex-1 sm:flex-initial px-5 py-2.5 rounded-xl font-display font-bold text-xs text-center transition-all flex items-center justify-center gap-1.5 ${
                      selectedLangTab === "english"
                        ? "bg-white/80 backdrop-blur-sm text-sky-600 shadow-sm border border-white/60"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    🇬🇧 Bahasa Inggris
                  </button>
                  <button
                    onClick={() => {
                      SoundEffects.playClick();
                      setSelectedLangTab("lampung");
                      setSelectedCategoryIdx(0);
                      setRevealedVocabId(null);
                    }}
                    className={`flex-1 sm:flex-initial px-5 py-2.5 rounded-xl font-display font-bold text-xs text-center transition-all flex items-center justify-center gap-1.5 ${
                      selectedLangTab === "lampung"
                        ? "bg-white/80 backdrop-blur-sm text-sky-600 shadow-sm border border-white/60"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    🐒 Bahasa Lampung
                  </button>
                </div>
              </div>
            </div>

            {/* Category Sub-tabs Selection */}
            <div className="flex flex-wrap gap-2.5 mb-6">
              {getSelectedCategoriesList().map((cat, idx) => {
                const isSelected = selectedCategoryIdx === idx;
                return (
                  <button
                    key={cat.id}
                    onClick={() => {
                      SoundEffects.playClick();
                      setSelectedCategoryIdx(idx);
                      setRevealedVocabId(null);
                    }}
                    className={`px-5 py-3 rounded-2xl font-display font-black text-sm border transition-all flex items-center gap-2 shadow-sm ${
                      isSelected
                        ? "bg-sky-500/95 border-sky-600 text-white translate-y-0.5"
                        : "bg-white/30 backdrop-blur-md border-white/60 text-slate-600 hover:bg-white/40"
                    }`}
                  >
                    <span>{cat.emoji}</span>
                    {cat.name}
                    {cat.items.length > 0 && (
                      <span className={`text-[10px] inline-block ml-1 px-1.5 py-0.5 rounded-full leading-none font-bold font-mono ${
                        isSelected ? "bg-white text-sky-600" : "bg-slate-200 text-slate-600"
                      }`}>
                        {cat.items.length}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Active vocab category viewport */}
            {(() => {
              const categories = getSelectedCategoriesList();
              // Prevent index out of bounds fallback
              const activeCategory = categories[selectedCategoryIdx] || categories[0];
              const masteredCount = activeCategory.items.filter(item => masteredVocabs[item.id]).length;
              const totalCount = activeCategory.items.length;
              const percentMastered = totalCount > 0 ? Math.round((masteredCount / totalCount) * 100) : 0;
              
              return (
                <div className="bg-white/45 backdrop-blur-xl rounded-[32px] p-6 md:p-8 border border-white/80 shadow-lg" id="bahasa-category-viewport">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 pb-6 border-b border-white/65">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">
                        {selectedLangTab === "english" ? "🇬🇧" : "🐆"}
                      </span>
                      <h3 className="font-display font-extrabold text-xl text-slate-850">
                        Kategori: <span className="text-sky-600 font-black">{activeCategory.name}</span>
                      </h3>
                    </div>
                    
                    {totalCount > 0 && (
                      <div className="w-full md:w-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                        {/* Progress database tracker bar */}
                        <div className="flex items-center gap-2.5 bg-white/70 px-4 py-2 rounded-2xl border border-white shadow-3xs">
                          <span className="text-lg">🏅</span>
                          <div className="text-left">
                            <p className="text-[9px] font-display font-black text-slate-400 uppercase tracking-widest leading-none">DATABASE PROGRESS</p>
                            <p className="text-xs font-display font-extrabold text-slate-700 mt-1">
                              {masteredCount} dari {totalCount} Kata Dihafal ({percentMastered}%)
                            </p>
                          </div>
                          {percentMastered === 100 && (
                            <span className="animate-bounce text-xl ml-1">🎉</span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* If custom category, show simple "Write database" explanation and addition form */}
                  {activeCategory.id.endsWith("custom-cat") && (
                    <div className="bg-gradient-to-br from-amber-50/50 to-white/75 border border-amber-200/60 p-6 md:p-8 rounded-[28px] mb-8 shadow-sm">
                      <div className="max-w-2xl">
                        <span className="inline-block bg-amber-100 text-amber-800 text-[10px] uppercase font-display font-black px-2.5 py-1 rounded-full border border-amber-200 mb-3">
                          Parents & Kids Database Input 🧩
                        </span>
                        <h4 className="font-display font-black text-2xl text-slate-850 leading-tight">
                          Tulis Kata-Katamu Sendiri ke dalam Database!
                        </h4>
                        <p className="text-slate-600 text-xs mt-2 font-medium leading-relaxed">
                          Ingin belajar kosa kata baru yang belum ada di sini? Tenang! Sinar Pintar menyediakan database lokal di mana Ayah, Ibu, atau Anak Hebat bisa merekam kata buatan sendiri. Data akan tersimpan untuk dipelajari lagi kapan saja!
                        </p>
                      </div>

                      {/* Cute database write form */}
                      <form onSubmit={handleAddCustomVocab} className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4 bg-white/60 p-5 rounded-2xl border border-white shadow-xs">
                        {formError && (
                          <div className="col-span-1 md:col-span-2 text-rose-500 font-display font-bold text-xs bg-rose-50/70 p-2.5 rounded-lg border border-rose-200">
                            ⚠️ {formError}
                          </div>
                        )}
                        
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-display font-black text-slate-500 uppercase tracking-wider">Kata Bahasa Indonesia</label>
                          <input
                            type="text"
                            placeholder="Contoh: Mainan, Mobil, Sayang"
                            value={newIndoWord}
                            onChange={(e) => setNewIndoWord(e.target.value)}
                            className="bg-white/80 border border-slate-200 rounded-xl px-4 py-2 text-sm font-semibold focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-300 transition-all text-slate-700"
                          />
                        </div>

                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-display font-black text-slate-500 uppercase tracking-wider">Arti Terjemahan ({selectedLangTab === "english" ? "Inggris" : "Lampung"})</label>
                          <input
                            type="text"
                            placeholder={selectedLangTab === "english" ? "Contoh: Toy, Car, Love" : "Contoh: Ulang-ulangan, Mobil, Sayang"}
                            value={newTransWord}
                            onChange={(e) => setNewTransWord(e.target.value)}
                            className="bg-white/80 border border-slate-200 rounded-xl px-4 py-2 text-sm font-semibold focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-300 transition-all text-slate-700"
                          />
                        </div>

                        {selectedLangTab === "lampung" && (
                          <div className="flex flex-col gap-1 col-span-1 md:col-span-2">
                            <label className="text-[10px] font-display font-black text-slate-500 uppercase tracking-wider">Petunjuk Lafal Lampung (Opsional)</label>
                            <input
                              type="text"
                              placeholder="Contoh bunyi: [U-lang-u-la-ngan]"
                              value={newPronounce}
                              onChange={(e) => setNewPronounce(e.target.value)}
                              className="bg-white/80 border border-slate-200 rounded-xl px-4 py-2 text-sm font-semibold focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-300 transition-all text-slate-700"
                            />
                          </div>
                        )}

                        {/* Emoji selection block */}
                        <div className="col-span-1 md:col-span-2 flex flex-col gap-2">
                          <label className="text-[10px] font-display font-black text-slate-500 uppercase tracking-wider">Pilih Emoji Kartu yang Lucu</label>
                          <div className="flex flex-wrap gap-2 p-2 bg-white/40 rounded-xl border border-dashed border-slate-200">
                            {["🧸", "🦁", "🐱", "🐶", "🦊", "🐸", "🦉", "🐙", "🍕", "🍉", "🍰", "🎈", "🎮", "🚗", "🚀", "🌸", "⚡"].map((em) => (
                              <button
                                key={em}
                                type="button"
                                onClick={() => {
                                  SoundEffects.playClick();
                                  setNewEmoji(em);
                                }}
                                className={`text-2xl p-1.5 rounded-lg transition-all active:scale-90 hover:bg-white/80 ${
                                  newEmoji === em ? "bg-amber-100 border border-amber-300 scale-110 shadow-3xs" : ""
                                }`}
                              >
                                {em}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="col-span-1 md:col-span-2 flex justify-end mt-2">
                          <button
                            type="submit"
                            className="bg-amber-400 hover:bg-amber-500 text-slate-800 font-display font-black text-xs px-5 py-2.5 rounded-xl shadow-md transition-all active:scale-95 flex items-center gap-1.5"
                          >
                            <span>🪄</span> Tambahkan ke Kamus Buatanku!
                          </button>
                        </div>
                      </form>
                    </div>
                  )}

                  {/* Empty state for custom words tab */}
                  {activeCategory.items.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center bg-white/20 p-8 rounded-2xl border border-white/45">
                      <span className="text-5xl animate-bounce">🎨</span>
                      <h4 className="font-display font-black text-lg text-slate-700 mt-4">Belum ada Kosa Kata Buatanmu</h4>
                      <p className="text-slate-500 text-xs mt-1.5 max-w-sm">
                        Ayah-bunda bisa membantu anak menuliskan kata-kata baru ke dalam database Pintar melalui formulir di atas lho!
                      </p>
                    </div>
                  ) : (
                    /* Grid of vocab items keys */
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                      {activeCategory.items.map((item: VocabItem) => {
                        const isRevealed = revealedVocabId === item.id;
                        const isMastered = !!masteredVocabs[item.id];
                        
                        return (
                          <div
                            key={item.id}
                            onClick={() => playVocabWord(item.id)}
                            className={`p-5 rounded-2xl border transition-all duration-300 relative overflow-hidden flex flex-col justify-between h-52 cursor-pointer select-none group/vocab-card ${
                              isRevealed
                                ? isMastered
                                  ? "bg-amber-50/50 border-amber-300 shadow-amber-100/50 shadow-inner"
                                  : "bg-emerald-50/55 backdrop-blur-md border-emerald-300 shadow-inner"
                                : isMastered
                                  ? "bg-amber-50/70 border-amber-250 hover:bg-amber-50/80 shadow-xs"
                                  : "bg-white/40 backdrop-blur-md border-white/60 hover:bg-white/50 hover:border-sky-300 hover:shadow-md"
                            }`}
                          >
                            {/* Card Header utilities */}
                            <div className="flex justify-between items-start">
                              <span className="text-4xl transition-all duration-300 group-hover/vocab-card:scale-115 group-hover/vocab-card:rotate-6 inline-block">
                                {item.emoji}
                              </span>
                              
                              <div className="flex items-center gap-1">
                                {/* Delete button for custom vocab entries */}
                                {item.id.startsWith("custom-") && (
                                  <button
                                    onClick={(e) => deleteCustomVocab(e, item.id)}
                                    title="Hapus kata buatanku"
                                    className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50/60 rounded-lg transition-colors border border-transparent hover:border-rose-100/50 bg-white/70 backdrop-blur-xs self-center"
                                  >
                                    🗑️
                                  </button>
                                )}

                                {/* Mastered checkbox/badge star button */}
                                <button
                                  onClick={(e) => toggleMasteredVocab(e, item.id)}
                                  title={isMastered ? "Batal Tandai Dihafal" : "Tandai Sudah Dihafal"}
                                  className={`p-1.5 rounded-lg border transition-all scale-100 active:scale-90 ${
                                    isMastered
                                      ? "bg-amber-400 border-amber-400 text-slate-800 shadow-3xs hover:bg-amber-500"
                                      : "bg-white/70 border-slate-200 text-slate-300 hover:text-amber-500 hover:border-amber-300"
                                  }`}
                                >
                                  ★
                                </button>
                              </div>
                            </div>

                            <div className="mt-3">
                              <span className="text-slate-400 text-[10px] uppercase tracking-wider font-display font-medium block">
                                Bahasa Indonesia:
                              </span>
                              <h4 className="font-display font-extrabold text-base text-slate-700 leading-tight">
                                {item.source}
                              </h4>
                            </div>

                            {/* Display translated content */}
                            <div className="mt-1.5 pb-1">
                              {isRevealed ? (
                                <div className="animate-pop">
                                  <span className="text-slate-400 text-[10px] uppercase tracking-wider font-display font-medium block">
                                    Terjemahan:
                                  </span>
                                  <span className="font-display font-black text-lg text-sky-700 uppercase leading-none block mt-0.5">
                                    {item.target}
                                  </span>
                                  {item.pronunciation && (
                                    <p className="text-[10px] text-slate-400 mt-1 italic leading-none">
                                      Bunyi: [{item.pronunciation}]
                                    </p>
                                  )}
                                </div>
                              ) : (
                                <div className="h-8 flex justify-between items-center">
                                  <span className="text-2xs font-display font-bold text-sky-500 bg-sky-50/55 px-2 py-0.5 rounded-full border border-sky-100/60">
                                    Buka Arti →
                                  </span>
                                  {isMastered && (
                                    <span className="text-[10px] font-display font-black text-amber-600 bg-amber-100/75 border border-amber-200 px-2 py-0.5 rounded-full flex items-center gap-0.5 animate-pulse-gentle">
                                      🏅 Hafal!
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>

                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Language help block */}
            <div className="bg-white/35 backdrop-blur-md border border-white/50 p-5 rounded-2xl mt-6 flex flex-col sm:flex-row items-center gap-4">
              <div className="bg-white/70 backdrop-blur-sm p-3 rounded-xl border border-white/40 font-display font-black text-2xl shrink-0 text-amber-500 shadow-3xs">
                💡 Did You Know?
              </div>
              <p className="text-slate-600 text-xs font-semibold leading-relaxed">
                Bahasa Lampung memiliki dua dialek utama, yaitu Dialek A (Api) dan Dialek O (Nyo). Kami mencantumkan keduanya agar kamu tahu perbedaannya. Sangat menarik mengenal warisan adat budaya Indonesia!
              </p>
            </div>

            {/* Back Button */}
            <div className="flex justify-center mt-10 mb-6">
              <button
                onClick={() => navigateTo("dashboard")}
                className="px-8 py-3.5 bg-white/50 backdrop-blur-md hover:bg-white/70 border border-white text-slate-700 font-display font-bold text-base rounded-2xl shadow-sm transition-all active:scale-95 flex items-center gap-2"
              >
                <ArrowLeft className="w-5 h-5 text-slate-400" />
                Kembali ke Menu Utama
              </button>
            </div>

          </div>
        )}


        {/* ==================== SCREEN 4: GAME ASAH OTAK (MATHEMATICS) ==================== */}
        {currentScreen === "game" && (
          <div className="animate-pop" id="math-screen">
            
            {/* Screen Header */}
            <div className="bg-white/45 backdrop-blur-xl p-6 rounded-[32px] border border-white/80 mb-8 shadow-lg">
              <div className="flex flex-col sm:flex-row justify-between items-center gap-5">
                <div>
                  <span className="bg-amber-100/60 backdrop-blur-xs text-amber-800 text-xs font-display font-bold px-3 py-1 rounded-full uppercase border border-amber-200/50">
                    Kuis Matematika Gambar
                  </span>
                  <h2 className="font-display font-black text-3xl text-slate-805 mt-2">
                    ⭐ Kuis Berhitung Ceria
                  </h2>
                  <p className="text-slate-550 text-sm font-semibold mt-1">
                    Hitung gambar buah atau hewan lucu di layar, pilih jawaban yang paling sesuai, dan kumpulkan bintang mas!
                  </p>
                </div>

                {/* Score Stars Dashboard */}
                <div className="bg-white/55 backdrop-blur-md border border-white/80 p-4 rounded-2xl flex flex-col items-center shrink-0 min-w-[150px] shadow-sm text-center">
                  <span className="text-2xs text-amber-700 uppercase font-display font-bold">Bintang Milikmu:</span>
                  <div className="flex items-center gap-1.5 mt-1">
                    <Star className="w-6 h-6 text-yellow-400 fill-yellow-400 animate-pulse" />
                    <span className="text-slate-800 font-display font-black text-2xl">{stars}</span>
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1 font-mono font-medium">Bermain Beruntun</span>
                </div>
              </div>
            </div>

            {/* Game Card Interface Layout */}
            {mathQuestion ? (
              <div className="bg-white/45 backdrop-blur-xl border border-white/80 rounded-[32px] p-6 md:p-8 shadow-lg">
                
                {/* Visual Math representation (pedagogically excellent) */}
                <div className="bg-white/50 backdrop-blur-xs rounded-2xl p-6 border border-white/60 text-center mb-8 relative">
                  
                  <h3 className="text-slate-500 font-display font-bold text-sm mb-4">
                     Pecahkan Jumlah Gambar di Bawah:
                  </h3>

                  {/* Visual Grid representing addition items */}
                  <div className="flex flex-wrap items-center justify-center gap-4 md:gap-7 my-6">
                    
                    {/* Element Box 1 */}
                    <div className="flex flex-col items-center gap-2">
                       <div className="flex gap-1.5 p-3.5 bg-white/70 backdrop-blur-xs border border-white/80 rounded-2xl shadow-3xs">
                        {Array.from({ length: mathQuestion.num1 }).map((_, i) => (
                          <span key={i} className="text-4xl animate-shake select-none">
                            {mathQuestion.emoji}
                          </span>
                        ))}
                      </div>
                      <span className="font-display font-black text-2xl text-slate-650 bg-white/80 border border-white/65 py-0.5 px-3 rounded-full mt-1.5">
                        {mathQuestion.num1}
                      </span>
                    </div>

                    {/* Operator */}
                    <div className="text-4xl font-display font-black text-slate-400 px-1">
                      +
                    </div>

                    {/* Element Box 2 */}
                    <div className="flex flex-col items-center gap-2">
                       <div className="flex gap-1.5 p-3.5 bg-white/70 backdrop-blur-xs border border-white/80 rounded-2xl shadow-3xs">
                        {Array.from({ length: mathQuestion.num2 }).map((_, i) => (
                          <span key={i} className="text-4xl animate-shake select-none">
                            {mathQuestion.emoji}
                          </span>
                        ))}
                      </div>
                      <span className="font-display font-black text-2xl text-slate-650 bg-white/80 border border-white/65 py-0.5 px-3 rounded-full mt-1.5">
                        {mathQuestion.num2}
                      </span>
                    </div>

                    {/* Equal Sign */}
                    <div className="text-4xl font-display font-black text-slate-400 px-1">
                      =
                    </div>

                    {/* Question Box */}
                    <div className="flex flex-col items-center">
                      <div className="w-20 h-16 bg-white/70 backdrop-blur-xs border border-dashed border-pink-300 rounded-2xl flex items-center justify-center shadow-3xs animate-pulse">
                        <span className="text-3xl font-display font-black text-pink-500">
                          ?
                        </span>
                      </div>
                      <span className="text-2xs font-display font-bold text-pink-500 mt-2 bg-pink-55/70 px-2 rounded-full border border-pink-100">Tebak</span>
                    </div>

                  </div>

                  <p className="font-display font-black text-xl text-slate-800 tracking-wide mt-2">
                    {mathQuestion.num1} + {mathQuestion.num2} = ...
                  </p>
                </div>

                {/* Multiple choice Option Buttons */}
                <div>
                  <h4 className="text-center font-display font-bold text-sm text-slate-500 mb-4 uppercase">
                    Pilih Bulatan Angka yang Benar:
                  </h4>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-lg mx-auto">
                    {mathQuestion.options.map(option => {
                      const isCorrectAnswer = option === mathQuestion.answer;
                      return (
                        <button
                          key={option}
                          onClick={() => checkMathAnswer(option)}
                          disabled={answeredCorrectly}
                          className={`h-20 rounded-full font-display font-black text-3xl shadow-sm transition-all border active:scale-95 ${
                            answeredCorrectly
                              ? isCorrectAnswer
                                ? "bg-emerald-500 border-emerald-605 text-white"
                                : "bg-slate-100 border-slate-300 text-slate-300 pointer-events-none"
                              : "bg-amber-100/70 hover:bg-amber-200/80 backdrop-blur-sm border-amber-200 hover:border-amber-350 text-slate-800"
                          }`}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Feedback Box Render */}
                {mathFeedback.status !== "idle" && (
                  <div className={`mt-8 p-5 rounded-2xl text-center border animate-pop ${
                    mathFeedback.status === "correct"
                      ? "bg-emerald-50/65 border-emerald-200 text-emerald-800 backdrop-blur-md"
                      : "bg-red-50/65 border-red-200 text-red-808 backdrop-blur-md"
                  }`}>
                    <p className="font-display font-black text-lg">
                      {mathFeedback.message}
                    </p>
                    {mathFeedback.status === "incorrect" && (
                      <p className="text-xs mt-1.5 opacity-80 font-semibold">
                        Ayo hitung kembali dengan sabar memakai jari tanganmu atau hitung satu-per-satu buahnya!
                      </p>
                    )}
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row justify-center items-center gap-3.5 mt-8 border-t border-white/40 pt-6">
                  {answeredCorrectly ? (
                    <button
                      onClick={generateNewMathQuestion}
                      className="w-full sm:w-auto px-8 py-4 bg-emerald-500 hover:bg-emerald-600 text-white font-display font-black text-lg rounded-2xl shadow-md transition-all active:scale-95 flex items-center justify-center gap-2"
                    >
                      <Sparkles className="w-5 h-5" />
                      Lanjut ke Soal Berikutnya! ➡️
                    </button>
                  ) : (
                    <button
                      onClick={generateNewMathQuestion}
                      className="w-full sm:w-auto px-6 py-2.5 bg-white/40 backdrop-blur-md hover:bg-white/60 text-slate-600 border border-white/60 font-display font-bold text-sm rounded-xl transition-all active:scale-95 flex items-center justify-center gap-1.5"
                    >
                      Lewati Soal Ini
                    </button>
                  )}

                  <button
                    onClick={resetMathGame}
                    className="w-full sm:w-auto px-6 py-2.5 bg-red-100/60 backdrop-blur-sm hover:bg-red-200/60 text-red-700 border border-red-200/50 font-display font-bold text-sm rounded-xl transition-all active:scale-95 mt-2 sm:mt-0"
                  >
                     Mulai Ulang Skor Bintang
                  </button>
                </div>

              </div>
            ) : (
              <div className="text-center p-12 bg-white/45 backdrop-blur-xl rounded-[32px] border border-white/80">
                Memuat Permainan...
              </div>
            )}

            {/* Return Menu Button */}
            <div className="mt-8 flex justify-center mb-6">
              <button
                onClick={() => navigateTo("dashboard")}
                className="px-8 py-3.5 bg-white/50 backdrop-blur-md hover:bg-white/70 border border-white text-slate-700 font-display font-bold text-base rounded-2xl shadow-sm transition-all active:scale-95 flex items-center gap-2"
              >
                <ArrowLeft className="w-5 h-5 text-slate-400" />
                Kembali ke Menu Utama
              </button>
            </div>

          </div>
        )}


        {/* ==================== SCREEN 5: BACA KOMIK ==================== */}
        {currentScreen === "komik" && (
          <div className="animate-pop" id="comic-screen">
            
            {/* NO STORY SELECTED VIEW - GENRE CHOOSE SCREEN */}
            {selectedStoryId === null ? (
              <div className="flex flex-col gap-8">
                {/* Selection Header */}
                <div className="bg-white/45 backdrop-blur-xl p-8 rounded-[32px] border border-white/85 shadow-lg text-center max-w-3xl mx-auto w-full">
                  <span className="bg-orange-100/80 text-orange-850 text-xs font-display font-black px-4 py-1.5 rounded-full uppercase border-2 border-orange-200">
                    📚 Perpustakaan Komik Cilik
                  </span>
                  <h2 className="font-display font-black text-3xl md:text-4xl text-slate-805 mt-4">
                    Pilih Dongeng Komik Favoritmu!
                  </h2>
                  <p className="text-slate-600 text-sm font-semibold mt-2.5 leading-relaxed">
                    Ayo kawan, jelajahi berbagai kisah seru bergambar penuh petualangan, kecerdasan, dan pelajaran hidup berharga!
                  </p>
                </div>

                {/* Genre & Stories Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto w-full">
                  {COMIC_STORIES.map((story) => (
                    <div
                      key={story.id}
                      onClick={() => {
                        SoundEffects.playClick();
                        setSelectedStoryId(story.id);
                        setActiveComicIdx(0);
                      }}
                      className={`bg-gradient-to-br ${story.cardColor} hover:scale-102 transition-all duration-300 rounded-[36px] p-6 border-4 border-white shadow-xl hover:shadow-2xl cursor-pointer flex flex-col justify-between group relative overflow-hidden h-full`}
                    >
                      {/* Badge Top Left */}
                      <span className={`absolute top-4 left-4 border px-3 py-1.5 rounded-2xl text-[11px] font-display font-black uppercase flex items-center gap-1.5 shadow-xs ${story.badgeColor}`}>
                        <span>{story.genreEmoji}</span>
                        {story.genre}
                      </span>

                      {/* Age Group Top Right */}
                      <span className="absolute top-4 right-4 bg-white/70 backdrop-blur-md px-2.5 py-1 rounded-xl text-[10px] font-black text-slate-600 border border-white">
                        👶 {story.ageGroup}
                      </span>

                      {/* Main Center Stage with Large Comic Character Emoji */}
                      <div className="my-10 flex justify-center">
                        <div className="w-32 h-32 bg-white/80 rounded-full flex justify-center items-center shadow-lg border-2 border-white relative group-hover:rotate-6 transition-all duration-500">
                          <span className="text-7xl animate-float group-hover:scale-110 transition-transform select-none">
                            {story.coverEmoji}
                          </span>
                          <span className="absolute -bottom-1 -right-1 text-2xl bg-white p-1 rounded-full shadow-md border border-slate-100">✨</span>
                        </div>
                      </div>

                      {/* Metadata Details Bottom */}
                      <div className="mt-4 bg-white/60 backdrop-blur-xs rounded-[24px] p-4 border border-white/60 flex-1 flex flex-col justify-between">
                        <div>
                          <h3 className="font-display font-black text-xl text-slate-805 group-hover:text-orange-850 transition-colors">
                            {story.title}
                          </h3>
                          <p className="text-slate-650 text-xs mt-1.5 font-medium leading-relaxed">
                            {story.description}
                          </p>
                        </div>
                      </div>

                      {/* Action Button */}
                      <button className="mt-4 w-full bg-white hover:bg-slate-50 text-orange-850 font-display font-black py-3 rounded-2xl border-2 border-orange-200/50 hover:border-orange-350 shadow-sm transition-all group-hover:translate-y-[-2px] flex justify-center items-center gap-2 text-xs">
                        <span>📖</span> Baca Cerita Sekarang →
                      </button>
                    </div>
                  ))}
                </div>

                {/* Parent Guide Tip under selection */}
                <div className="bg-white/30 backdrop-blur-xs border border-white/50 p-5 rounded-[28px] max-w-2xl mx-auto flex items-center gap-4 mt-2">
                  <span className="text-3xl">💡</span>
                  <p className="text-xs text-slate-600 font-semibold leading-relaxed">
                    <strong>Panduan Orang Tua:</strong> Luangkan waktu membacakan balon dialog komik bersama si kecil untuk melatih motorik baca, intonasi, ekspresi wajah karakter, dan diskusi moral yang hangat!
                  </p>
                </div>
              </div>
            ) : (
              /* ACTIVE COMIC READER VIEW */
              <div className="space-y-8">
                {/* Control Action Header */}
                <div className="bg-white/45 backdrop-blur-xl p-6 rounded-[32px] border border-white/85 shadow-lg flex flex-col md:flex-row justify-between items-center gap-4">
                  <div>
                    {/* Back to selection button */}
                    <button
                      onClick={() => {
                        SoundEffects.playClick();
                        setSelectedStoryId(null);
                      }}
                      className="px-4 py-2 hover:bg-white/80 text-orange-850 font-display font-black text-xs rounded-xl border border-orange-100/80 hover:border-orange-350 bg-orange-100/50 backdrop-blur-md shadow-xs transition-all flex items-center gap-1.5 mb-2.5"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Galeri Dongeng
                    </button>
                    <div className="flex items-center gap-2">
                      <span className="bg-orange-100/60 text-orange-850 text-[10px] font-display font-bold px-2.5 py-0.5 rounded-full uppercase border border-orange-200/50">
                        {currentComicStory.genre}
                      </span>
                      <span className="bg-emerald-100 text-emerald-805 text-[10px] font-display font-bold px-2.5 py-0.5 rounded-full uppercase border border-emerald-250">
                        👶 {currentComicStory.ageGroup}
                      </span>
                    </div>
                    <h2 className="font-display font-black text-3xl text-slate-805 mt-2 flex items-center gap-2">
                      {currentComicStory.coverEmoji} {currentComicStory.title}
                    </h2>
                    <p className="text-slate-550 text-xs font-semibold mt-1">
                      {currentComicStory.description}
                    </p>
                  </div>

                  {/* Layout View Toggles */}
                  <div className="flex bg-white/20 backdrop-blur-md p-1 rounded-xl border border-white/40 shrink-0 shadow-inner">
                    <button
                      onClick={() => {
                        SoundEffects.playClick();
                        setComicMode("slide");
                      }}
                      className={`px-4 py-2 rounded-lg font-display font-bold text-xs transition-all ${
                        comicMode === "slide"
                          ? "bg-white/80 backdrop-blur-xs text-orange-850 shadow-sm border border-white/60"
                          : "text-slate-500 hover:text-slate-800"
                      }`}
                    >
                      Mode Buku (Satu-Satu)
                    </button>
                    <button
                      onClick={() => {
                        SoundEffects.playClick();
                        setComicMode("grid");
                      }}
                      className={`px-4 py-2 rounded-lg font-display font-bold text-xs transition-all ${
                        comicMode === "grid"
                          ? "bg-white/80 backdrop-blur-xs text-orange-850 shadow-sm border border-white/60"
                          : "text-slate-500 hover:text-slate-800"
                      }`}
                    >
                      Seluruh Panel (Grid)
                    </button>
                  </div>
                </div>

                {/* Comic reader area render */}
                {comicMode === "slide" ? (
                  <div className="bg-white/45 backdrop-blur-xl rounded-[32px] border border-white/80 overflow-hidden shadow-lg">
                    
                    {/* Active Panel Viewport */}
                    <div className={`p-6 md:p-8 ${storyPanels[activeComicIdx].backdropColor} min-h-[460px] flex flex-col justify-between transition-colors duration-300 relative`}>
                      
                      {/* Top: Narrator Box */}
                      <div className="bg-white/80 backdrop-blur-md border border-white/80 rounded-2xl p-4 md:p-5 shadow-sm relative z-10">
                        <span className="absolute -top-3 left-6 bg-orange-400 text-white font-display font-black text-[10px] px-2.5 py-0.5 rounded-md uppercase">
                          Narasi Dongeng:
                        </span>
                        <p className="text-slate-705 text-base md:text-lg leading-relaxed font-semibold mt-1">
                          {storyPanels[activeComicIdx].narrative}
                        </p>
                      </div>

                      {/* Middle: Big Emoji Illustration Stage */}
                      <div className="my-8 flex justify-center items-center gap-3 select-none">
                        
                        {/* Background decorations based on scene items */}
                        <div className="relative w-72 h-52 bg-white/70 border border-white/90 rounded-full flex justify-center items-center shadow-inner group">
                          
                          {/* Interactive click listener to shake the main emoji */}
                          <span 
                            onClick={() => {
                              SoundEffects.playFlip();
                              // Find element, trigger temporary shake
                              const el = document.getElementById("comic-main-emoji");
                              if (el) {
                                el.classList.add("animate-shake");
                                setTimeout(() => el.classList.remove("animate-shake"), 600);
                              }
                            }}
                            id="comic-main-emoji"
                            className="text-8xl animate-pop cursor-pointer select-none transition-transform active:scale-95"
                          >
                            {storyPanels[activeComicIdx].imageEmoji}
                          </span>

                          {/* Decors left / right */}
                          <div className="absolute -top-1.5 left-4 text-3xl animate-bounce">
                            {storyPanels[activeComicIdx].secondaryEmojis[0]}
                          </div>
                          <div className="absolute top-1/2 -right-4 text-4xl animate-pulse">
                            {storyPanels[activeComicIdx].secondaryEmojis[1]}
                          </div>
                          <div className="absolute bottom-1 right-8 text-3xl">
                            {storyPanels[activeComicIdx].secondaryEmojis[2]}
                          </div>

                        </div>

                      </div>

                      {/* Bottom: Dialog speech bubbles (gorgeous comic design) */}
                      <div className="flex flex-col items-center mt-4 border-slate-700">
                        <div className="relative bg-white/85 backdrop-blur-md border border-slate-700/80 rounded-2xl py-4 px-6 max-w-2xl shadow-md">
                          
                          {/* Small bubble triangle pointer */}
                          <div className="absolute -bottom-4 left-1/2 -ml-2.5 w-5 h-4 overflow-hidden">
                            <div className="w-4 h-4 bg-white border-b-2 border-r-2 border-slate-700 rotate-45 transform -translate-y-2.5"></div>
                          </div>

                          <div className="flex items-center gap-1.5 mb-1.5">
                            <span className="text-lg">{storyPanels[activeComicIdx].speakerEmoji}</span>
                            <span className="font-display font-black text-xs text-orange-850">
                              {storyPanels[activeComicIdx].speaker} berkata:
                            </span>
                          </div>
                          
                          <p className="text-slate-800 font-display font-extrabold text-base md:text-lg italic leading-snug">
                            &quot;{storyPanels[activeComicIdx].dialog}&quot;
                          </p>

                        </div>
                      </div>

                    </div>

                    {/* Carousel Navigator Controls footer */}
                    <div className="bg-white/60 backdrop-blur-md border-t border-white/50 p-5 flex justify-between items-center">
                      
                      {/* Previous Button */}
                      <button
                        onClick={() => {
                          SoundEffects.playClick();
                          setActiveComicIdx(prev => Math.max(0, prev - 1));
                        }}
                        disabled={activeComicIdx === 0}
                        className="px-5 py-3 bg-white/50 border border-white hover:bg-white/75 disabled:opacity-40 disabled:pointer-events-none text-slate-700 font-display font-bold text-sm rounded-xl transition-all active:scale-95 flex items-center gap-1.5"
                      >
                        <ArrowLeft className="w-4 h-4 text-slate-400" />
                        Sebelumnya
                      </button>

                      {/* Page Indicator dot buttons */}
                      <div className="flex gap-2">
                        {storyPanels.map((_, idx) => (
                          <button
                            key={idx}
                            onClick={() => {
                              SoundEffects.playClick();
                              setActiveComicIdx(idx);
                            }}
                            className={`h-4.5 rounded-full transition-all ${
                              activeComicIdx === idx
                                ? "w-10 bg-orange-500 border border-orange-600"
                                : "w-4.5 bg-slate-350 hover:bg-slate-450"
                            }`}
                            title={`Halaman ${idx + 1}`}
                          />
                        ))}
                      </div>

                      {/* Next Button */}
                      <button
                        onClick={() => {
                          SoundEffects.playClick();
                          setActiveComicIdx(prev => Math.min(storyPanels.length - 1, prev + 1));
                        }}
                        disabled={activeComicIdx === storyPanels.length - 1}
                        className="px-5 py-3 bg-orange-500/90 hover:bg-orange-600 disabled:opacity-40 disabled:pointer-events-none text-white font-display font-black text-sm rounded-xl transition-all active:scale-95 flex items-center gap-1.5 border border-orange-600"
                      >
                        Selanjutnya
                        <ArrowRight className="w-4 h-4" />
                      </button>

                    </div>

                  </div>
                ) : (
                  /* GRID LAYOUT VIEW */
                  <div className="flex flex-col gap-8">
                    {storyPanels.map((panel, idx) => (
                      <div
                        key={panel.id}
                        className={`bg-white/45 backdrop-blur-xl rounded-[32px] border border-white/80 shadow-lg overflow-hidden grid grid-cols-1 md:grid-cols-12`}
                      >
                        {/* Comic stage left */}
                        <div className={`md:col-span-5 p-6 flex flex-col justify-center items-center relative border-b md:border-b-0 md:border-r border-white/60 ${panel.backdropColor}`}>
                          <span className="absolute top-3 left-3 bg-slate-805/80 text-white font-display font-black text-[10px] px-3 py-1 rounded-md uppercase">
                            Panel Ke-{idx + 1}
                          </span>

                          <div className="w-40 h-40 bg-white/70 border border-white/90 rounded-full flex justify-center items-center shadow-inner relative my-4">
                            <span className="text-7xl">{panel.imageEmoji}</span>
                            <div className="absolute top-2 left-2 text-2xl">{panel.secondaryEmojis[0]}</div>
                            <div className="absolute bottom-2 right-2 text-2xl">{panel.secondaryEmojis[1]}</div>
                          </div>
                        </div>

                        {/* Dialog contents right */}
                        <div className="md:col-span-7 p-6 flex flex-col justify-between gap-4">
                          {/* Narrative */}
                          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 border border-white/60 text-slate-605 text-sm md:text-base font-semibold leading-relaxed">
                            {panel.narrative}
                          </div>

                          {/* Dialog bubble */}
                          <div className="relative bg-white/55 backdrop-blur-sm border border-white/80 rounded-xl py-3 px-5">
                            <div className="flex items-center gap-1 mb-1">
                              <span className="text-sm">{panel.speakerEmoji}</span>
                              <span className="font-display font-bold text-[10px] text-amber-850">
                                {panel.speaker}
                              </span>
                            </div>
                            <p className="text-slate-800 font-display font-extrabold text-sm md:text-base italic">
                              &quot;{panel.dialog}&quot;
                            </p>
                          </div>

                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Comic Reader Moral Banner */}
                <div className="bg-white/45 backdrop-blur-xl border border-white/85 p-6 rounded-[32px] mt-8 flex flex-col md:flex-row gap-5 items-center shadow-lg">
                  <div className="bg-white/75 backdrop-blur-sm p-4 text-3xl rounded-2xl border border-white/80 shrink-0 shadow-sm animate-shake">
                    🌱🏅
                  </div>
                  <div>
                    <h4 className="font-display font-black text-emerald-800 text-lg">
                      Pesan Moral Edukasi Utamanya:
                    </h4>
                    <p className="text-slate-605 text-sm font-semibold mt-1 leading-relaxed">
                      {getStoryMoral(currentComicStory.id)}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Return Menu Button */}
            <div className="flex justify-center mt-10 mb-6">
              <button
                onClick={() => navigateTo("dashboard")}
                className="px-8 py-3.5 bg-white/50 backdrop-blur-md hover:bg-white/70 border border-white text-slate-700 font-display font-bold text-base rounded-2xl shadow-sm transition-all active:scale-95 flex items-center gap-2"
              >
                <ArrowLeft className="w-5 h-5 text-slate-400" />
                Kembali ke Menu Utama
              </button>
            </div>

          </div>
        )}


        {/* ==================== SCREEN 6: PELAJARAN SEKOLAH (INTERACTIVE LESSONS) ==================== */}
        {currentScreen === "pelajaran" && (
          <div className="animate-pop" id="school-screen">
            
            {activeSubjectId === null ? (
              /* SCREEN A: CHOOSE LECTURE TOPIC MENU */
              <div>
                {/* Section header */}
                <div className="bg-white/45 backdrop-blur-xl p-6 rounded-[32px] border border-white/85 mb-8 shadow-lg">
                  <span className="bg-emerald-100/60 backdrop-blur-xs text-emerald-800 text-xs font-display font-bold px-3 py-1 rounded-full uppercase border border-emerald-200/50">
                     Modul Tambahan Interaktif
                  </span>
                  <h2 className="font-display font-black text-3xl text-slate-805 mt-2">
                     🏫 Pelajaran Sekolah Mini
                  </h2>
                  <p className="text-slate-550 text-sm font-semibold mt-1">
                     Pilih modul pelajaran bermain di bawah untuk menguji kemampuan berhitung, merangkai huruf, atau pengelompokan alam sains!
                  </p>
                </div>

                {/* Grid Lists layout */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {SCHOOL_SUBJECTS.map((subject) => (
                    <div
                      key={subject.id}
                      onClick={() => startSchoolSubject(subject.id)}
                      className={`p-6 rounded-[32px] border border-white/80 shadow-lg hover:shadow-xl cursor-pointer flex flex-col justify-between transition-all hover:-translate-y-1 bg-white/45 backdrop-blur-xl`}
                    >
                      <div>
                        {/* Emoji head banner */}
                        <div className="w-16 h-16 bg-white/80 backdrop-blur-md rounded-2xl border border-white/70 flex items-center justify-center text-3xl shadow-sm mb-4">
                          {subject.emoji}
                        </div>
                        
                        <span className="font-display font-black text-[10px] uppercase tracking-wider px-3 py-1 bg-white/75 backdrop-blur-xs rounded-full border border-white/60">
                          {subject.badge}
                        </span>

                        <h3 className="font-display font-extrabold text-2xl text-slate-800 mt-4 mb-2 leading-tight">
                          {subject.title}
                        </h3>

                        <p className="text-slate-600 text-sm font-medium leading-relaxed">
                          {subject.description}
                        </p>
                      </div>

                      <div className="mt-8 font-display font-bold text-sm text-slate-700 flex items-center gap-1 border-t border-white/40 pt-4">
                         Mulai Pelajaran →
                      </div>
                    </div>
                  ))}
                </div>

                {/* Back menu */}
                <div className="flex justify-center mt-12 mb-6">
                  <button
                    onClick={() => navigateTo("dashboard")}
                    className="px-8 py-3.5 bg-white/50 backdrop-blur-md hover:bg-white/70 border border-white text-slate-700 font-display font-bold text-base rounded-2xl shadow-sm transition-all active:scale-95 flex items-center gap-2"
                  >
                    <ArrowLeft className="w-5 h-5 text-slate-400" />
                    Kembali ke Menu Utama
                  </button>
                </div>

              </div>
            ) : (
              /* SCREEN B: ACTIVE INTERACTIVE LESSON MODE VIEWPORT */
              <div>
                
                {/* Sub-Lesson header */}
                <div className="bg-white/45 backdrop-blur-xl p-5 rounded-[32px] border border-white/85 mb-8 flex justify-between items-center flex-wrap gap-4 shadow-lg">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl bg-white/70 backdrop-blur-sm p-2 rounded-xl border border-white/60">
                      {SCHOOL_SUBJECTS.find(s => s.id === activeSubjectId)?.emoji}
                    </span>
                    <div>
                      <h3 className="font-display font-black text-xl text-slate-805">
                        {SCHOOL_SUBJECTS.find(s => s.id === activeSubjectId)?.title}
                      </h3>
                      <p className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                        Pelajaran Aktif • {SCHOOL_SUBJECTS.find(s => s.id === activeSubjectId)?.badge}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={quitSchoolLesson}
                    className="px-4 py-2 bg-white/60 backdrop-blur-sm hover:bg-slate-50 text-slate-600 border border-white/80 font-display font-bold text-xs rounded-xl transition-all active:scale-95"
                  >
                     ← Berhenti Belajar
                  </button>
                </div>

                {/* PLAYBACK STAGES */}

                {/* SUB-GAME 5A: BERHITUNG BALON MATEMATIKA */}
                {activeSubjectId === "matematika-balon" && (
                  <div className="bg-white/45 backdrop-blur-xl border border-white/80 rounded-[32px] p-6 md:p-8 shadow-lg animate-pop">
                    
                    <div className="text-center max-w-lg mx-auto mb-6">
                      <span className="inline-block bg-white/75 backdrop-blur-sm text-sky-700 border border-white/60 text-xs font-display font-black px-4 py-1.5 rounded-full uppercase shadow-faxs">
                        Jumlah Meletus: {activeBalloonsPoppedCount} / 10 Balon 🎈
                      </span>
                      <h4 className="font-display font-black text-slate-850 text-xl tracking-tight mt-3">
                        Pecahkan Balon Sesuai Angka Untuk Berhitung!
                      </h4>
                      <p className="text-slate-500 text-xs mt-1.5 font-semibold">
                         Ketuk balon gembung di panel awan untuk meletuskannya mendengarkan bunyinya. Ayo letuskan semuanya!
                      </p>
                    </div>

                    {/* Balloon cloud arena frame */}
                    <div className="bg-gradient-to-b from-sky-200/50 to-sky-100/30 backdrop-blur-sm rounded-2xl p-6 border border-white/60 min-h-[360px] flex items-center justify-center relative overflow-hidden shadow-inner">
                      
                      {/* Sun Decoration */}
                      <div className="absolute right-6 top-6 text-6xl text-amber-400 animate-pulse select-none duration-[4s]">
                         ☀️
                      </div>

                      {/* Birds clouds */}
                      <div className="absolute left-10 top-12 opacity-30 text-3xl select-none">
                         ☁️ 🦅
                      </div>

                      {/* Balloons list output */}
                      <div className="relative z-10 flex flex-wrap justify-center items-center gap-6 md:gap-8 max-w-3xl">
                        {Array.from({ length: 10 }).map((_, i) => {
                          const id = i + 1;
                          const isPopped = poppedBalloons[i];
                          const customBg = balloonsColors[i] || "from-pink-400 to-pink-500";
                          return (
                            <div
                              key={i}
                              onClick={() => tapBalloon(i)}
                              className={`relative cursor-pointer transition-transform select-none active:scale-90 ${
                                isPopped 
                                  ? "pointer-events-none scale-100 opacity-90" 
                                  : "hover:-translate-y-2 animate-bounce"
                              }`}
                              style={{
                                animationDelay: `${i * 0.15}s`,
                                animationDuration: "1.8s"
                              }}
                            >
                              {isPopped ? (
                                <div className="w-16 h-20 flex flex-col items-center justify-center animate-pop">
                                  <span className="text-4xl">💥</span>
                                  <span className="text-[10px] bg-red-100/70 border border-red-200/50 rounded-md font-display font-black px-1.5 mt-1.5 uppercase shadow-fa">
                                     Pop {id}!
                                  </span>
                                </div>
                              ) : (
                                <div className="flex flex-col items-center">
                                  {/* Balloon shapes design in sheer Tailwind */}
                                  <div className={`w-16 h-20 bg-gradient-to-t ${customBg} rounded-full flex items-center justify-center text-white border-2 border-white/60 relative shadow-md`}>
                                    <span className="font-display font-black text-2xl">
                                      {id}
                                    </span>
                                    {/* Balloon tie node */}
                                    <div className="absolute -bottom-1.5 left-1/2 -ml-1 border-l-4 border-r-4 border-b-6 border-transparent border-b-inherit transform h-0 w-0"></div>
                                  </div>
                                  {/* String wire */}
                                  <div className="w-0.5 h-10 bg-slate-300 opacity-65 mt-1.5"></div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>

                    </div>

                    {/* Ballon interactive tools */}
                    <div className="flex flex-col sm:flex-row justify-center items-center gap-4 mt-8">
                      <button
                        onClick={resetBalloonsData}
                        className="px-6 py-3 bg-white/50 backdrop-blur-md hover:bg-white/70 border border-white text-sky-700 font-display font-bold text-sm rounded-xl transition-all shadow-sm active:scale-95 flex items-center gap-1.5"
                      >
                        <RotateCcw className="w-4 h-4" />
                        Tiup Balon Lebih Banyak (Mulai Ulang!)
                      </button>

                      {activeBalloonsPoppedCount === 10 && (
                        <div className="bg-emerald-500 border border-emerald-600 text-white font-display font-black text-sm px-6 py-3 rounded-xl shadow-md animate-bounce">
                           ✨ YEAY! SEMUA BALON TELAH MELETUS! HEBAT! 🎉
                        </div>
                      )}
                    </div>

                  </div>
                )}


                {/* SUB-GAME 5B: SUKU KATA BAHASA INDONESIA */}
                {activeSubjectId === "bahasa-kata" && (
                  <div className="bg-white/45 backdrop-blur-xl border border-white/85 rounded-[32px] p-6 md:p-8 shadow-lg animate-pop">
                    
                    <div className="text-center max-w-lg mx-auto mb-6">
                      <span className="inline-block bg-pink-100/60 backdrop-blur-xs text-pink-700 text-xs font-display font-black px-3.5 py-1 rounded-full border border-pink-200/50">
                        Penyusun Kata Suku Kata 🧩
                      </span>
                      <h4 className="font-display font-black text-slate-805 text-xl tracking-tight mt-3">
                         Susun Huruf Acak Sesuai Arti Benda
                      </h4>
                      <p className="text-slate-500 text-xs mt-1.5 font-semibold">
                         Klik huruf-huruf abjad di teka-teki untuk merangkai ejaan yang benar agar membentuk nama benda di bawah.
                      </p>
                    </div>

                    {/* Spelling dashboard board */}
                    <div className="bg-white/60 backdrop-blur-md border border-white/80 rounded-[24px] p-6 text-center max-w-md mx-auto shadow-sm">
                      
                      {/* Interactive Clue box */}
                      <div className="flex flex-col items-center gap-2 mb-6">
                        <span className="text-6xl animate-bounce select-none">
                          {spellingWords[currentSpellingIdx].emoji}
                        </span>
                        <p className="text-slate-600 font-display font-bold text-sm">
                          &quot;{spellingWords[currentSpellingIdx].desc}&quot;
                        </p>
                      </div>

                      {/* Display spelling board preview slots */}
                      <div className="flex justify-center items-center gap-3 mb-6">
                        {spellingWords[currentSpellingIdx].word.split("").map((char, index) => {
                          const letterFilled = spelledAttempt[index];
                          return (
                            <div
                              key={index}
                              className={`w-12 h-14 rounded-xl border flex items-center justify-center font-display font-black text-2xl transition-all ${
                                letterFilled
                                  ? "bg-pink-100/70 border-pink-400 text-pink-700 animate-pop"
                                  : "bg-slate-50/50 border-dashed border-slate-300 text-slate-250"
                              }`}
                            >
                              {letterFilled || ""}
                            </div>
                          );
                        })}
                      </div>

                      {/* Scrambled original buttons list */}
                      <div className="mb-8">
                        <p className="text-[10px] font-display font-bold uppercase tracking-wider text-slate-400 mb-3">
                          Klik Huruf-Huruf di Bawah Ini:
                        </p>
                        <div className="flex justify-center gap-2.5">
                          {scrambledLetters.map((char, index) => {
                            const isUsed = spelledUsedIndices.includes(index);
                            return (
                              <button
                                key={index}
                                onClick={() => clickScrambledLetter(char, index)}
                                disabled={isUsed || spellingSuccess}
                                className={`w-11 h-12 rounded-lg font-display font-black text-xl border transition-all active:scale-95 ${
                                  isUsed
                                    ? "bg-slate-100/50 border-slate-200/50 text-slate-200 pointer-events-none shadow-none"
                                    : "bg-pink-200/75 hover:bg-pink-300 border-pink-350 text-slate-800 shadow-3xs"
                                }`}
                              >
                                {char}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Results and Controls */}
                      {spellingSuccess ? (
                        <div className="bg-emerald-50/65 border border-emerald-200 text-emerald-800 p-4 rounded-xl text-center mb-6 animate-pop backdrop-blur-sm">
                          <p className="font-display font-black text-lg">
                             HEBAT BANGET! JAWABAN BENAR! 🎉
                          </p>
                          <p className="text-xs mt-1 font-semibold italic">
                            Ejaan: &quot;{spellingWords[currentSpellingIdx].word}&quot; berhasil disatukan!
                          </p>
                        </div>
                      ) : (
                        spelledAttempt.length > 0 && (
                          <button
                            onClick={clearSpellingAttempt}
                            className="text-xs font-display font-semibold text-red-500 hover:text-red-650 bg-red-50 hover:bg-red-100 border border-red-200 px-4 py-2 rounded-xl mb-4 transition-all"
                          >
                             Hapus Jawaban (Ulangi)
                          </button>
                        )
                      )}

                      {/* Moving next */}
                      <button
                        onClick={nextSpellingWord}
                        className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-600 text-white font-display font-black text-sm rounded-xl transition-all shadow-sm active:scale-95 flex items-center justify-center gap-1.5"
                      >
                        {spellingSuccess ? "Lanjut Kata Selanjutnya! ➡️" : "Ganti Kata Lain"}
                      </button>

                    </div>

                  </div>
                )}


                {/* SUB-GAME 5C: RUMAH HEWAN (IPA HABITATS) */}
                {activeSubjectId === "ipa-ekosistem" && (
                  <div className="bg-white/45 backdrop-blur-xl border border-white/80 rounded-[32px] p-6 md:p-8 shadow-lg animate-pop">
                    
                    <div className="text-center max-w-lg mx-auto mb-6">
                      <span className="bg-emerald-100/60 backdrop-blur-xs text-emerald-800 text-xs font-display font-black px-3.5 py-1 rounded-full border border-emerald-200/50">
                        IPA Sains - Tempat Tinggal Hewan 🌍
                      </span>
                      <h4 className="font-display font-black text-slate-805 text-xl tracking-tight mt-3">
                         Kelompokkan Hewan ke Rumahnya!
                      </h4>
                      <p className="text-slate-500 text-xs mt-1.5 font-semibold">
                         Klik kartunya untuk memilih seekor hewan, kemudian klik salah satu wadah tempat tinggalnya: Darat 🌳 atau Air 🌊!
                      </p>
                    </div>

                    {/* Animal housing container layouts */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                      
                      {/* Left: Animals Pending Sort list */}
                      <div className="md:col-span-4 bg-white/60 backdrop-blur-md rounded-2xl p-4 border border-white/70 shadow-3xs flex flex-col gap-3 min-h-[300px]">
                        <h5 className="font-display font-black text-xs text-slate-500 uppercase border-b pb-2 mb-1 tracking-wider border-white/40">
                           Pilih Satu Antrean Hewan:
                        </h5>
                        
                        {ipaQuizCompleted ? (
                          <div className="text-center py-10 animate-pop">
                            <span className="text-5xl">🏆🏅</span>
                            <p className="font-display font-black text-sm text-slate-700 mt-3 leading-tight">
                              Semua hewan sudah terselamatkan di rumah barunya!
                            </p>
                          </div>
                        ) : (
                          <div className="grid grid-cols-2 md:grid-cols-1 gap-2.5">
                            {ipaAnimals.map((animal, index) => {
                               const isSorted = animal.home !== "";
                               const isSelected = selectedIpaAnimalIdx === index;
                               if (isSorted) return null;
                               return (
                                <button
                                  key={animal.name}
                                  onClick={() => {
                                    SoundEffects.playClick();
                                    setSelectedIpaAnimalIdx(index);
                                  }}
                                  className={`w-full p-4 rounded-xl border font-display font-bold text-sm text-left flex items-center justify-between transition-all active:scale-95 ${
                                    isSelected 
                                      ? "bg-amber-100 border-amber-400 scale-100 shadow-md ring-4 ring-amber-200" 
                                      : "bg-white/70 backdrop-blur-sm border-white hover:border-slate-300"
                                  }`}
                                >
                                  <span className="flex items-center gap-2">
                                    <span className="text-2xl">{animal.emoji}</span>
                                    <span>{animal.name}</span>
                                  </span>
                                  {isSelected && <span className="text-xxs text-amber-700 font-extrabold uppercase">OK</span>}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {/* Right: Target habitats grids (2 zones) */}
                      <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
                        
                        {/* Target BOX 1: Darat (Forest) */}
                        <div
                          onClick={() => handleIpaCellClick("darat")}
                          className={`bg-green-150/50 backdrop-blur-xs hover:bg-green-100/60 border border-dashed border-green-300 hover:border-green-400 rounded-2xl p-5 min-h-[280px] flex flex-col justify-between cursor-pointer transition-all shadow-3xs ${
                            selectedIpaAnimalIdx !== null ? "animate-pulse" : ""
                          }`}
                        >
                          <div className="border-b pb-2.5 flex items-center justify-between border-green-200">
                            <span className="font-display font-black text-rose-700 text-lg flex items-center gap-1.5">
                               Darat 🌳
                            </span>
                            <span className="text-2xs bg-green-200/60 text-green-800 font-display font-bold px-2 py-0.5 rounded-full border border-green-300/40">Explore</span>
                          </div>

                          {/* Sorted animals listed inside */}
                          <div className="flex flex-wrap gap-2.5 my-4">
                            {ipaAnimals.filter(a => a.home === "darat").length === 0 ? (
                              <p className="text-slate-400 text-xs italic font-medium my-4 mx-auto text-center">
                                Belum ada hewan darat di sini...
                              </p>
                            ) : (
                              ipaAnimals.filter(a => a.home === "darat").map(animal => (
                                <div
                                  key={animal.name}
                                  className="bg-white/80 border border-green-100 p-3.5 rounded-xl flex items-center gap-1.5 shadow-sm animate-pop"
                                >
                                  <span className="text-2xl">{animal.emoji}</span>
                                  <span className="text-xs font-display font-bold text-slate-750">{animal.name}</span>
                                </div>
                              ))
                            )}
                          </div>

                          <div className="bg-white/80 p-2.5 rounded-xl text-center text-slate-500 font-display font-bold text-xs pointer-events-none text-green-700 border border-green-100">
                             {selectedIpaAnimalIdx !== null ? "👉 Letakkan di sini!" : "Tempat tinggal hewan Darat/Hutan"}
                          </div>
                        </div>

                        {/* Target BOX 2: Air (Ocean) */}
                        <div
                          onClick={() => handleIpaCellClick("air")}
                          className={`bg-sky-150/50 backdrop-blur-xs hover:bg-sky-100/60 border border-dashed border-sky-300 hover:border-sky-400 rounded-2xl p-5 min-h-[280px] flex flex-col justify-between cursor-pointer transition-all shadow-3xs ${
                            selectedIpaAnimalIdx !== null ? "animate-pulse" : ""
                          }`}
                        >
                          <div className="border-b pb-2.5 flex items-center justify-between border-sky-200">
                            <span className="font-display font-black text-sky-700 text-lg flex items-center gap-1.5">
                               Air 🌊
                            </span>
                            <span className="text-2xs bg-sky-200/65 text-sky-800 font-display font-bold px-2 py-0.5 rounded-full border border-sky-300/40">Explore</span>
                          </div>

                          {/* Sorted animals listed inside */}
                          <div className="flex flex-wrap gap-2.5 my-4">
                            {ipaAnimals.filter(a => a.home === "air").length === 0 ? (
                              <p className="text-slate-400 text-xs italic font-medium my-4 mx-auto text-center">
                                Belum ada hewan air di sini...
                              </p>
                            ) : (
                              ipaAnimals.filter(a => a.home === "air").map(animal => (
                                <div
                                  key={animal.name}
                                  className="bg-white/80 border border-sky-100 p-3.5 rounded-xl flex items-center gap-1.5 shadow-sm animate-pop"
                                >
                                  <span className="text-2xl">{animal.emoji}</span>
                                  <span className="text-xs font-display font-bold text-slate-750">{animal.name}</span>
                                </div>
                              ))
                            )}
                          </div>

                          <div className="bg-white/80 p-2.5 rounded-xl text-center text-slate-500 font-display font-bold text-xs pointer-events-none text-sky-700 border border-sky-100">
                             {selectedIpaAnimalIdx !== null ? "👉 Letakkan di sini!" : "Tempat tinggal hewan Laut/Air"}
                          </div>
                        </div>

                      </div>

                    </div>

                    {/* Completion actions */}
                    {ipaQuizCompleted && (
                      <div className="bg-emerald-500 text-white font-display font-black p-5 rounded-2xl text-center mt-6 animate-bounce">
                         🎉 LUAR BIASA! KAMU SUDAH MEMBANTU SEBELAH HEWAN MENEMUKAN RUMAH HABITATNYA! 🏅
                      </div>
                    )}

                    <div className="flex justify-center mt-6">
                      <button
                        onClick={resetIpaQuiz}
                        className="px-5 py-2.5 bg-white/50 backdrop-blur-md hover:bg-slate-50 border border-white text-slate-600 text-xs font-display font-bold rounded-xl transition-all shadow-sm active:scale-95"
                      >
                         Mulai Ulang Kuis Habitat
                      </button>
                    </div>

                  </div>
                )}

              </div>
            )}

            {/* Back to Home Button at bottom of subject screen */}
            <div className="flex justify-center mt-12 mb-6">
              <button
                onClick={() => navigateTo("dashboard")}
                className="px-8 py-3.5 bg-white/50 backdrop-blur-md hover:bg-white/70 border border-white text-slate-700 font-display font-bold text-base rounded-2xl shadow-sm transition-all active:scale-95 flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4 text-slate-400" />
                Kembali ke Menu Utama
              </button>
            </div>

          </div>
        )}

        {/* ==================== SCREEN 7: SNAKES & LADDERS (ULAR TANGGA PINTAR) ==================== */}
        {currentScreen === "ularTangga" && (
          <div className="animate-pop text-slate-800" id="ular-tangga-screen">
            
            {/* Header / Title Row */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 bg-white/45 backdrop-blur-xl p-6 rounded-[28px] border border-white/80 shadow-md">
              <div className="text-left animate-pop">
                <span className="inline-block bg-indigo-100/80 backdrop-blur-xs text-indigo-700 text-xs font-display font-black px-3.5 py-1.5 rounded-full border border-indigo-200/50">
                  Game Baru Asah Otak Kanan 🎲🧩
                </span>
                <h3 className="font-display font-black text-2xl md:text-3xl text-slate-800 leading-tight mt-1.5 align-middle">
                  Ular Tangga Pintar & Cerdas Cilik 🎲
                </h3>
                <p className="text-slate-550 font-semibold text-xs mt-1">
                  Kocok dadu melawan Kelinci Piko! Naiki tangga ajaib, hindari ular nakal, & jawab kuis pintar untuk memenangkan pertandingan!
                </p>
              </div>

              {/* Reset & Back Buttons */}
              <div className="flex flex-wrap gap-2.5">
                <button
                  onClick={() => {
                    SoundEffects.playClick();
                    setPlayerTile(1);
                    setCpuTile(1);
                    setGameTurn("player");
                    setDiceValue(1);
                    setIsDiceRolling(false);
                    setShowUlarTanggaQuiz(false);
                    setCurrentUlarTanggaQuestion(null);
                    setSelectedQuizOption(null);
                    setQuizFeedback(null);
                    setIsUlarTanggaWinner(null);
                    setGameLogs(["🎲 Permainan diatur ulang! Giliranmu untuk mengocok dadu ajaib!"]);
                  }}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-250 border border-slate-350/50 text-slate-700 font-display font-bold text-xs rounded-xl transition-all shadow-sm active:scale-95 flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                  Mulai Ulang Game
                </button>
                <button
                  onClick={() => navigateTo("dashboard")}
                  className="px-4 py-2.5 bg-white/80 hover:bg-white border border-slate-200/60 text-slate-700 font-display font-bold text-xs rounded-xl transition-all shadow-sm active:scale-95 flex items-center gap-1.5"
                >
                  <Home className="w-3.5 h-3.5 text-slate-400" />
                  Kembali ke Menu
                </button>
              </div>
            </div>

            {/* Main Game Interface Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* LEFT COLUMN: The BOARD (8 Columns) */}
              <div className="lg:col-span-8 bg-white/55 backdrop-blur-xl border border-white/85 rounded-[36px] p-6 shadow-xl relative overflow-hidden">
                
                {/* Decorative title ribbons in back */}
                <div className="absolute top-2 right-2 text-6xl opacity-5 pointer-events-none select-none">🏁</div>
                <div className="absolute bottom-2 left-10 text-6xl opacity-5 pointer-events-none select-none">🏆</div>
                
                {/* The Board Grid */}
                <div className="grid grid-rows-5 gap-3 max-w-2xl mx-auto relative select-none">
                  {
                    [
                      [25, 26, 27, 28, 29, 30],
                      [24, 23, 22, 21, 20, 19],
                      [13, 14, 15, 16, 17, 18],
                      [12, 11, 10, 9, 8, 7],
                      [1, 2, 3, 4, 5, 6]
                    ].map((row, rIdx) => (
                      <div key={rIdx} className="grid grid-cols-6 gap-3">
                        {row.map(tileNum => {
                          const isPlayerHere = playerTile === tileNum;
                          const isCpuHere = cpuTile === tileNum;
                          
                          const isStart = tileNum === 1;
                          const isEnd = tileNum === 30;
                          
                          const hasLadder = laddersMap[tileNum];
                          const hasSnake = snakesMap[tileNum];
                          const isBrainBooster = brainBoosterTiles.includes(tileNum);
                          
                          let bgStyle = "bg-white/80 border-slate-100 text-slate-800 shadow-3xs";
                          let specBadge = null;
                          
                          if (isStart) {
                            bgStyle = "bg-gradient-to-br from-emerald-100 to-emerald-200 border-emerald-300 border-2 font-black text-emerald-800";
                            specBadge = <span className="absolute bottom-1 right-2 text-[9px] font-black uppercase tracking-wider text-emerald-600">🏁 MULAI</span>;
                          } else if (isEnd) {
                            bgStyle = "bg-gradient-to-br from-amber-100 to-yellow-300 border-amber-350 border-3 font-black text-amber-900";
                            specBadge = <span className="absolute bottom-1 right-2 text-[9px] font-black uppercase tracking-wider text-amber-700 animate-pulse">🏆 WIN</span>;
                          } else if (hasLadder) {
                            bgStyle = "bg-blue-50/90 border-blue-200 text-blue-900 hover:bg-blue-100";
                            specBadge = (
                              <div className="absolute bottom-1 right-2 flex flex-col items-center leading-none text-blue-505 animate-bounce">
                                <span className="text-xs">🪜</span>
                                <span className="text-[7.5px] font-bold">Naik {hasLadder}</span>
                              </div>
                            );
                          } else if (hasSnake) {
                            bgStyle = "bg-rose-50/90 border-rose-200 text-rose-900 hover:bg-rose-100";
                            specBadge = (
                              <div className="absolute bottom-1 right-2 flex flex-col items-center leading-none text-rose-505 animate-pulse">
                                <span className="text-xs">🐍</span>
                                <span className="text-[7.5px] font-bold">Turun {hasSnake}</span>
                              </div>
                            );
                          } else if (isBrainBooster) {
                            bgStyle = "bg-yellow-50/95 border-yellow-300 border-2 text-yellow-900 hover:bg-yellow-100";
                            specBadge = (
                              <div className="absolute bottom-1 right-1.5 flex flex-col items-center leading-none text-amber-700">
                                <span className="text-xs animate-pulse">🧩</span>
                                <span className="text-[7.5px] font-black">KUIS</span>
                              </div>
                            );
                          } else {
                            const colors = [
                              "from-pink-50/40 to-pink-100/20 border-pink-100",
                              "from-sky-50/40 to-sky-100/20 border-sky-100",
                              "from-amber-50/40 to-amber-100/20 border-amber-100",
                              "from-emerald-50/40 to-emerald-100/20 border-emerald-100",
                              "from-purple-50/40 to-purple-100/20 border-purple-100"
                            ];
                            bgStyle = `bg-gradient-to-br ${colors[tileNum % colors.length]} hover:scale-[1.03] transition-transform`;
                          }
                          
                          return (
                            <div
                              key={tileNum}
                              className={`h-20 sm:h-24 rounded-3xl border flex flex-col justify-between p-2.5 relative transition-all shadow-2xs ${bgStyle}`}
                              title={`Petak ${tileNum}`}
                            >
                              <span className="text-xs font-display font-black text-slate-400">
                                {tileNum}
                              </span>

                              {specBadge}

                              <div className="flex gap-1 justify-center items-center mt-auto mb-0.5 flex-wrap z-10">
                                {isPlayerHere && (
                                  <div className="bg-rose-500 border-white border px-2 py-0.5 rounded-full flex items-center shadow-md animate-bounce">
                                    <span className="text-[10px] sm:text-xs">👦</span>
                                    <span className="text-[7.5px] font-display font-black text-white leading-none uppercase ml-0.5">KAMU</span>
                                  </div>
                                )}
                                {isCpuHere && (
                                  <div className="bg-blue-600 border-white border px-2 py-0.5 rounded-full flex items-center shadow-md animate-bounce">
                                    <span className="text-[10px] sm:text-xs">🦊</span>
                                    <span className="text-[7.5px] font-display font-black text-white leading-none uppercase ml-0.5">PIKO</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ))
                  }
                </div>

                <div className="mt-6 border-t border-slate-200 pt-4 flex flex-wrap justify-center gap-6 text-[11px] font-bold text-slate-500">
                  <div className="flex items-center gap-1">
                    <span className="text-sm">🏁</span> Mulai Game
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-lg leading-none text-blue-500">🪜</span> Tangga Pintar (Naik)
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-lg leading-none text-rose-500">🐍</span> Ular Nakal (Turun)
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-sm">🧩</span> Jembatan Kuis Otak Kanan (Bonus)
                  </div>
                </div>

              </div>

              {/* RIGHT COLUMN: CONTROLS & LOGS (4 Columns) */}
              <div className="lg:col-span-4 flex flex-col gap-6 w-full">
                
                {/* Dice Roller Card Container */}
                <div className="bg-white/55 backdrop-blur-xl border border-white/85 rounded-[36px] p-6 shadow-xl relative overflow-hidden flex flex-col items-center">
                  
                  <span className="text-slate-500 bg-slate-100 px-3.5 py-0.5 rounded-full border border-slate-200 font-display font-bold text-2xs uppercase tracking-wider mb-2">
                     Kocokan Dadu Ajaib
                  </span>
                  
                  {isUlarTanggaWinner ? (
                    <div className="text-center my-2 animate-bounce">
                      <span className="text-4xl text-amber-500">🏆</span>
                      <h4 className="font-display font-black text-lg text-slate-800 mt-1">
                        {isUlarTanggaWinner === "player" ? "KAMU MENANG! 🏆" : "PIKO MENANG! 🦊"}
                      </h4>
                    </div>
                  ) : (
                    <div className="text-center my-1 animate-pop">
                      <p className="text-[10px] text-slate-400 font-black uppercase tracking-wider leading-none">Giliran Berjalan:</p>
                      <h4 className={`font-display font-black text-sm mt-1 px-4 py-1 rounded-full border border-slate-250 w-fit mx-auto ${
                        gameTurn === "player" 
                          ? "bg-rose-50 border-rose-300 text-rose-700 animate-pulse" 
                          : "bg-blue-50 border-blue-300 text-blue-700"
                      }`}>
                        {gameTurn === "player" ? "👦 Giliran KAMU!" : "🦊 Giliran Kelinci Piko..."}
                      </h4>
                    </div>
                  )}

                  {/* Dice faces representation */}
                  <div className="my-6">
                    <div 
                      onClick={rollPlayerDice}
                      className={`w-28 h-28 bg-gradient-to-br from-rose-500 via-pink-400 to-rose-600 rounded-[24px] border-4 border-white shadow-[0_15px_30px_rgba(244,63,94,0.35),inset_0_-6px_12px_rgba(0,0,0,0.15)] flex justify-center items-center relative cursor-pointer active:scale-95 ${
                        isDiceRolling ? "animate-spin" : "hover:scale-105"
                      } transition-all duration-300`}
                      style={{
                        pointerEvents: gameTurn === "player" && !isDiceRolling && !isUlarTanggaWinner ? "auto" : "none"
                      }}
                      title="Klik untuk mengocok dadu!"
                    >
                      <div className="absolute top-1.5 left-2.5 w-10 h-10 bg-white/20 rounded-full blur-[1px]" />
                      <span className="text-white font-display font-black text-6xl select-none leading-none transform -translate-y-0.5">
                        {diceValue}
                      </span>
                      <span className="absolute bottom-1 text-[8px] text-white/60 font-black uppercase tracking-wider leading-none">
                         {isDiceRolling ? "ROLL" : "KLIK"}
                      </span>
                    </div>
                  </div>

                  {!isUlarTanggaWinner && (
                    <button
                      onClick={rollPlayerDice}
                      disabled={gameTurn !== "player" || isDiceRolling}
                      className={`w-full py-4 rounded-2xl font-display font-black text-sm uppercase tracking-wide transition-all shadow-md active:scale-95 border-b-4 ${
                        gameTurn === "player" && !isDiceRolling
                          ? "bg-rose-500 hover:bg-rose-600 border-rose-700 text-white hover:scale-101"
                          : "bg-slate-100 border-slate-300 text-slate-400 cursor-not-allowed shadow-none"
                      }`}
                    >
                      {isDiceRolling ? "🎲 Sedang Mengocok..." : "Kocok Dadu! 👀"}
                    </button>
                  )}

                  {isUlarTanggaWinner && (
                    <button
                      onClick={() => {
                        SoundEffects.playClick();
                        setPlayerTile(1);
                        setCpuTile(1);
                        setGameTurn("player");
                        setDiceValue(1);
                        setIsDiceRolling(false);
                        setShowUlarTanggaQuiz(false);
                        setCurrentUlarTanggaQuestion(null);
                        setSelectedQuizOption(null);
                        setQuizFeedback(null);
                        setIsUlarTanggaWinner(null);
                        setGameLogs(["Selamat datang kembali! Giliran Anda melangkah meluncurkan dadu! 🎲"]);
                      }}
                      className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-display font-black text-sm uppercase tracking-wider transition-all shadow-md active:scale-95 border-b-4 border-emerald-700"
                    >
                      🧸 Main Lagi Yuk!
                    </button>
                  )}

                  <div className="mt-4 flex items-center gap-2.5 bg-rose-50/70 py-2.5 px-3.5 rounded-2xl border border-rose-100/55 w-full">
                    <span className="text-3xl animate-bounce select-none">🐰</span>
                    <div className="text-left leading-tight">
                      <span className="text-[9px] font-display font-black text-rose-500 uppercase">Piko berkata:</span>
                      <p className="text-[11px] text-slate-655 font-bold">
                        {isUlarTanggaWinner === "player" 
                          ? "Wahhh kamu sangat beruntung & pintar sahabat cilik! Selamat ya! 🏆" 
                          : isUlarTanggaWinner === "cpu"
                          ? "Yeeey! Aku menang kali ini, ayo kita main lagi dan tanding ulang! 🦊"
                          : gameTurn === "player"
                          ? "Giliranmu mengocok dadu manis! Semoga beruntung mendapat angka enam! ⭐"
                          : "Giliranku dulu ya! Aku harap tidak bertemu ular nakal di jembatan. 🧩"}
                      </p>
                    </div>
                  </div>

                </div>

                {/* Game Logs Container */}
                <div className="bg-slate-800 rounded-[36px] p-5.5 text-left border-3 border-indigo-950 shadow-2xl flex flex-col justify-between flex-1 min-h-[220px]">
                  <div>
                    <span className="text-indigo-400 bg-indigo-900/60 px-3 py-0.5 rounded-full border border-indigo-800 font-display font-bold text-2xs uppercase tracking-widest inline-block mb-3">
                       Terminal Kabar Game
                    </span>
                    <div className="space-y-2.5 overflow-y-auto max-h-[190px] pr-2 scrollbar-thin">
                      {gameLogs.map((log, index) => (
                        <p 
                          key={index} 
                          className={`text-xs font-semibold leading-relaxed font-sans ${
                            index === 0
                              ? "text-yellow-200 font-black border-l-2 border-yellow-250 pl-2 py-0.5 animate-pulse"
                              : "text-slate-305 opacity-85"
                          }`}
                        >
                          {log}
                        </p>
                      ))}
                    </div>
                  </div>
                  <div className="text-[9.5px] font-mono text-slate-500 uppercase tracking-widest border-t border-indigo-900/40 pt-2.5 mt-4">
                     PintarKidz Engine v2.0 • Realtime Event
                  </div>
                </div>

              </div>

            </div>

            {/* THE AWESOME INTERACTIVE BRAIN BOOSTER KUIS OVERLAY DIALOG MODAL */}
            {showUlarTanggaQuiz && currentUlarTanggaQuestion && (
              <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
                <div className="bg-white border-[5px] border-yellow-400 rounded-[36px] p-6 md:p-8 max-w-lg w-full shadow-[0_20px_50px_rgba(251,191,36,0.3)] animate-pop relative text-slate-805">
                  
                  <div className="absolute -top-7 -right-4 text-5xl animate-spin pointer-events-none select-none">🧩</div>
                  <div className="absolute -bottom-6 -left-6 text-5xl animate-bounce pointer-events-none select-none">✨</div>
                  
                  <div className="text-center mb-6">
                    <span className="inline-block bg-yellow-100 text-yellow-850 font-display font-black text-xs px-4 py-1.5 rounded-full border border-yellow-300 uppercase tracking-widest">
                       🧩 Jembatan Kuis Otak Kanan
                    </span>
                    <h4 className="font-display font-black text-lg text-slate-800 mt-3 leading-tight">
                       Jawab Cerdas Untuk Bonus +2 Langkah!
                    </h4>
                    <p className="text-slate-500 text-xs mt-1 font-semibold leading-relaxed">
                       Piko si Kelinci ingin menanyakan satu pertanyaan menarik untuk melatih kejeniusan berpikirmu:
                    </p>
                  </div>

                  <div className="bg-gradient-to-r from-amber-50 to-yellow-50/50 p-5 rounded-2xl border border-yellow-200 text-center mb-6 shadow-2xs">
                    <p className="font-display font-black text-base text-slate-800 leading-relaxed">
                      &quot; {currentUlarTanggaQuestion.question} &quot;
                    </p>
                  </div>

                  <div className="space-y-3">
                    {currentUlarTanggaQuestion.options.map((option, idx) => {
                      const isSelected = selectedQuizOption === option;
                      let btnStyle = "bg-white hover:bg-amber-50/50 border-slate-205 text-slate-700 hover:border-amber-300 shadow-2xs";
                      
                      if (selectedQuizOption) {
                        if (option === currentUlarTanggaQuestion.correctAnswer) {
                          btnStyle = "bg-emerald-100 border-emerald-400 text-emerald-850 pointer-events-none shadow-md ring-4 ring-emerald-250 animate-bounce";
                        } else if (isSelected) {
                          btnStyle = "bg-rose-100 border-rose-450 text-rose-850 pointer-events-none shadow-none ring-4 ring-rose-250";
                        } else {
                          btnStyle = "bg-slate-50 border-slate-200 text-slate-400 pointer-events-none shadow-none";
                        }
                      }
                      
                      return (
                        <button
                          key={idx}
                          onClick={() => handleQuizAnswer(option)}
                          className={`w-full py-4 px-6 rounded-2xl font-display font-black text-sm md:text-base border text-center transition-all flex items-center justify-center gap-2.5 ${btnStyle}`}
                        >
                          <span className="text-base font-sans">{idx === 0 ? "A" : idx === 1 ? "B" : "C"}.</span>
                          {option}
                        </button>
                      );
                    })}
                  </div>

                  {quizFeedback && (
                    <div className="mt-5 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-slate-700 font-display font-bold text-xs text-center animate-pop leading-relaxed">
                       {quizFeedback}
                    </div>
                  )}

                  {selectedQuizOption && (
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider text-center mt-4 animate-pulse">
                       Harap tunggu, bonus langkah sedang diproses... ⏳
                    </p>
                  )}

                </div>
              </div>
            )}

          </div>
        )}

      </main>

      {/* Playful elements footer */}
      <footer id="interactive-kidz-footer" className="mt-16 text-center max-w-6xl mx-auto px-4 pb-12 sm:px-6 lg:px-8">
        <hr className="border-slate-200/50 mb-8" />
        
        {/* INTERACTIVE PLAY ZONE CONTAINER */}
        <div className="bg-slate-50 border-2 border-indigo-150 rounded-[32px] p-6 lg:p-8 shadow-xl text-left space-y-6 relative overflow-hidden">
          
          {/* Subtle playful design decorations */}
          <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-br from-amber-200/20 to-pink-200/5 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-br from-sky-200/20 to-indigo-200/5 rounded-full blur-3xl pointer-events-none" />

          {/* Section title header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-200/65 pb-4">
            <div className="text-left">
              <span className="bg-gradient-to-r from-amber-500 via-orange-500 to-pink-500 text-white text-[11px] font-display font-black px-3.5 py-1.5 rounded-full uppercase tracking-wider shadow-sm flex items-center gap-1.5 w-fit">
                <span>🎮</span> Taman Bermain Piko & Musik Pelangi
              </span>
              <p className="text-slate-500 text-xs font-semibold mt-1">
                Kawasan penuh ekspresi kognitif, kehangatan, motorik, dan audio interaktif!
              </p>
            </div>
            <div className="text-right flex items-center gap-2">
              <span className="text-[10px] bg-slate-200 px-2.5 py-1 rounded-md text-slate-600 font-black uppercase tracking-wider">
                Luring Mandiri ⚡
              </span>
              <span className="text-[10px] bg-indigo-50 text-indigo-700 border border-indigo-200 px-2.5 py-1 rounded-md font-black uppercase tracking-wider">
                100% Edukatif 🧸
              </span>
            </div>
          </div>

          {/* THE MASTER GRID LAYOUT: STRETCHED WIDE AND BEAUTIFUL */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* LEFT COLUMN PANEL: MASCOT & PLAYFUL FEED FEEDBACK (5 cols) */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* 1. PIKO THE INTERACTIVE MASCOT CARD */}
              <div className="bg-gradient-to-br from-white/90 to-amber-50/20 border border-white/95 rounded-[24px] p-5 shadow-sm relative overflow-hidden flex flex-col gap-4">
                <div className="absolute top-1 right-2 text-4xl opacity-10 select-none">🐰</div>
                
                <div className="flex flex-col sm:flex-row items-center gap-4.5">
                  {/* Animated Mascot character */}
                  <div className="relative shrink-0 select-none">
                    <div 
                      id="interactive-piko-mascot"
                      onClick={() => {
                        SoundEffects.playClick();
                        setIsMascotBouncing(true);
                        setTimeout(() => setIsMascotBouncing(false), 800);
                        // Dynamic quotes when pet
                        const quotes = [
                          "Wiiih! Geli tahu, tapi aku suka sekali dielus! 🥰💖",
                          "Apakah adik pintar siap belajar hal baru bersamaku hari ini? 🦁🌸",
                          "Wah! Suara bel bermain musik di bawah merdu sekali, ketuk yuk! 🔔🎶",
                          "Makan wortel membuat mataku tambah jernih membaca komik! 🐰🥕",
                          "Horee! Belajar abjad dan matematika bersama PintarKidz seru sekali ya! ⭐️✨",
                        ];
                        setFooterMascotSpeech(quotes[Math.floor(Math.random() * quotes.length)]);
                        setFooterMascotExpression("🐰");
                        triggerConfetti();
                      }}
                      className={`w-24 h-24 bg-gradient-to-br from-amber-100 to-orange-100 rounded-full border-4 border-white flex justify-center items-center shadow-lg cursor-pointer transition-transform duration-305 relative group active:scale-90 ${
                        isMascotBouncing ? "animate-bounce scale-110" : "hover:rotate-6 hover:scale-105"
                      }`}
                    >
                      <span className="text-6xl select-none" role="img" aria-label="Mascot">
                        {footerMascotExpression}
                      </span>
                      {/* Sparkling particles over mascot when hovered */}
                      <span className="absolute -top-1 -right-1 text-lg animate-pulse">✨</span>
                    </div>
                    <div className="text-center mt-1.5">
                      <span className="text-[9px] font-display font-black text-amber-900 bg-yellow-105 px-2.5 py-1 rounded-full border border-yellow-300">
                        Ketuk Badanku!
                      </span>
                    </div>
                  </div>

                  {/* Bubble statement speech */}
                  <div className="flex-1 bg-white border border-slate-200/80 rounded-2xl p-4 relative shadow-2xs">
                    <div className="hidden sm:block absolute top-8 -left-2 w-4 h-4 bg-white border-l border-b border-slate-200 rotate-45" />
                    <div className="absolute sm:hidden -top-2 left-10 w-3 h-3 bg-white border-t border-l border-slate-200 rotate-45" />

                    <span className="text-[10px] font-display font-black text-orange-850 uppercase tracking-wide flex items-center gap-1 mb-1">
                      🗣️ KATA PIKO:
                    </span>
                    <p className="text-slate-700 font-display font-bold text-xs leading-relaxed italic">
                      &quot;{footerMascotSpeech}&quot;
                    </p>
                  </div>
                </div>
              </div>

              {/* 1B. FEEDING ZONE */}
              <div className="bg-white/80 p-5 rounded-[24px] border border-white/95 shadow-2xs space-y-3.5">
                <span className="text-[11px] font-display font-black text-amber-900 uppercase tracking-wider flex items-center gap-1">
                  🍎🥦 Menu Suapan Nutrisi Piko
                </span>
                <p className="text-[10px] text-slate-450 font-bold mt-1">
                   Ayo beri Piko makan sehat untuk memicu reaksi lincah & celoteh lucunya:
                </p>

                <div className="grid grid-cols-2 gap-3">
                  {[
                    {
                      id: "wortel",
                      emoji: "🥕",
                      label: "Makan Wortel",
                      desc: "Kriuk renyah!",
                      sound: () => {
                        SoundEffects.playPop();
                        setFooterMascotSpeech("Nyam nyam nyam! Wortel renyah ini manis dan membuat mataku berbinar sehat membaca komik! Makasih yaa! 🥕🐰");
                      }
                    },
                    {
                      id: "stroberi",
                      emoji: "🍓",
                      label: "Suap Stroberi",
                      desc: "Manis segar!",
                      sound: () => {
                        SoundEffects.playSparkle();
                        setFooterMascotSpeech("Slurp! Stroberi manis merah memberi energi penuh untuk belajar mengeja kata-kata seru! 🍓✨");
                      }
                    },
                    {
                      id: "biskuit",
                      emoji: "🍪",
                      label: "Beri Kuki",
                      desc: "Kriuk gurih!",
                      sound: () => {
                        SoundEffects.playFlip();
                        setFooterMascotSpeech("Chomp! Biskuit madu gurih ini bikin otakku cerdas berhitung balon matematika! Nyam! 🍪🤓");
                      }
                    },
                    {
                      id: "kasih_sayang",
                      emoji: "❤️",
                      label: "Peluk Hangat",
                      desc: "Penuh cinta!",
                      sound: () => {
                        SoundEffects.playSuccess();
                        setFooterMascotSpeech("Aww! Pelukan hangatmu membuat hatiku damai sekali! Aku senang jadi sahabat belajarmu! 🥰💖");
                      }
                    },
                  ].map((feed) => (
                    <button
                      key={feed.id}
                      onClick={() => {
                        feed.sound();
                        setFooterMascotExpression("😋");
                        setIsMascotBouncing(true);
                        triggerConfetti();
                        setPlayedNotesCount(prev => prev + 1);
                        setTimeout(() => {
                          setFooterMascotExpression("🐰");
                          setIsMascotBouncing(false);
                        }, 1200);
                      }}
                      className="bg-white hover:bg-amber-50/50 border border-slate-200/80 p-3 rounded-xl flex items-center gap-2.5 shadow-2xs hover:shadow-xs hover:-translate-y-0.5 active:scale-95 transition-all outline-none"
                    >
                      <span className="text-2xl bounce-hover">{feed.emoji}</span>
                      <div className="text-left">
                        <p className="text-xs font-display font-black text-slate-850 leading-tight">
                          {feed.label}
                        </p>
                        <p className="text-[9px] text-slate-400 font-semibold leading-none">
                          {feed.desc}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* 1C. PIKO'S DYNAMIC STAR ACHIEVEMENT & HONOR SCROLL CARD */}
              {/* This perfectly fills the empty space on wide displays under the mascot feed menu, acting as an interactive reward station */}
              <div id="piko-achievement-card" className="bg-gradient-to-br from-indigo-50/90 to-pink-50/50 border-2 border-dashed border-indigo-200 rounded-[24px] p-5 space-y-4 shadow-sm relative overflow-hidden transition-all duration-300 hover:shadow-md">
                <div className="absolute -right-3 -bottom-3 w-16 h-16 bg-pink-100 rounded-full opacity-50 blur-xl pointer-events-none" />
                
                <div className="flex items-center gap-2">
                  <span className="text-xl">🏆</span>
                  <div className="text-left">
                    <span className="text-[10px] bg-indigo-100 text-indigo-800 font-display font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
                      Stasiun Penghargaan
                    </span>
                    <h5 className="font-display font-black text-sm text-slate-800 leading-tight mt-0.5">
                      Papan Prestasi & Piagam Cilik
                    </h5>
                  </div>
                </div>

                <p className="text-[10px] text-slate-550 font-bold leading-relaxed">
                  Lihat kemajuan belajarmu di sini! Tulis namamu untuk membuat Piagam Kelulusan Hebat yang bisa kamu tunjukkan ke Ibu-Ayah! 🥰👇
                </p>

                {/* Score Indicators Grid */}
                <div className="grid grid-cols-2 gap-3.5">
                  <div className="bg-white/95 border border-slate-200/90 p-3 rounded-2xl flex flex-col items-center justify-center text-center shadow-3xs group hover:border-yellow-300 transition-colors">
                    <span className="text-2xl animate-spin-slow">⭐</span>
                    <span className="text-xs text-slate-400 font-bold mt-1 uppercase tracking-wide">Tabung Bintang</span>
                    <span className="text-lg font-display font-black text-amber-600 mt-0.5">{stars} Bintang</span>

                    {/* Quick increment button for parents to reward their child manually */}
                    <button
                      onClick={() => {
                        SoundEffects.playSparkle();
                        setStars(prev => prev + 1);
                        triggerConfetti();
                      }}
                      className="mt-1.5 text-[8.5px] font-black text-indigo-600 bg-indigo-50 hover:bg-indigo-100 border border-indigo-100 rounded-full px-2.5 py-1 tracking-wider uppercase transition-all duration-200 cursor-pointer active:scale-95 shadow-3xs"
                    >
                      Bintang +1 🌟
                    </button>
                  </div>

                  <div className="bg-white/95 border border-slate-200/90 p-3 rounded-2xl flex flex-col items-center justify-center text-center shadow-3xs group hover:border-sky-300 transition-colors">
                    <span className="text-2xl bounce-hover">📔</span>
                    <span className="text-xs text-slate-400 font-bold mt-1 uppercase tracking-wide">Stiker Terkumpul</span>
                    <span className="text-lg font-display font-black text-indigo-700 mt-0.5">{stampedIcons.length} Stiker</span>
                    
                    <span className="text-[8.5px] font-semibold text-slate-450 mt-1.5 leading-tight select-none">
                      (Tempel di buku stiker 📔)
                    </span>
                  </div>
                </div>

                {/* Kids Custom Name Input */}
                <div className="space-y-1.5 bg-white/70 backdrop-blur-xs p-3.5 rounded-2xl border border-slate-200/50">
                  <label className="block text-[10px] text-slate-500 font-extrabold uppercase tracking-wider">
                    ✍️ TANYAKAN NAMA ANAK:
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      maxLength={18}
                      value={certificateName}
                      onChange={(e) => setCertificateName(e.target.value)}
                      placeholder="Masukkan namamu..."
                      className="bg-white border border-slate-300 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 rounded-xl px-3 py-1.5 text-xs font-display font-bold text-slate-800 outline-none w-full transition-all"
                    />
                    <button
                      onClick={() => {
                        SoundEffects.playSuccess();
                        triggerConfetti();
                        setShowCertificateModal(true);
                      }}
                      className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white px-3.5 py-1.5 rounded-xl text-xs font-display font-black tracking-wider uppercase flex items-center justify-center shrink-0 hover:shadow-md hover:-translate-y-0.5 active:scale-95 transition-all cursor-pointer border border-emerald-400/20 shadow-xs"
                    >
                      Cetak 📜✨
                    </button>
                  </div>
                </div>

                {/* Little Badge Preview */}
                <div 
                  onClick={() => {
                    SoundEffects.playClick();
                    setShowCertificateModal(true);
                  }}
                  className="bg-amber-100/50 hover:bg-amber-100 border border-amber-250 rounded-2xl p-2.5 flex items-center justify-between cursor-pointer transition-all active:scale-[0.98] group"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-2xl group-hover:animate-wiggle">🏅</span>
                    <div className="text-left">
                      <p className="text-[11px] font-display font-black text-amber-800 leading-none">
                        Piagam Kelulusan Hebat {certificateName}
                      </p>
                      <p className="text-[9px] text-amber-700 font-semibold mt-0.5">
                        Ketuk untuk mekar piagam penuhamu!
                      </p>
                    </div>
                  </div>
                  <span className="text-xs text-amber-600">➡️</span>
                </div>

              </div>

            </div>

            {/* RIGHT COLUMN PANEL: AUDIO SYNTH XYLOPHONE + DRUMS + STAMP COLLECTION (7 cols) */}
            <div className="lg:col-span-7 space-y-6">

              {/* Glowing Dynamic Visualizer Bar */}
              <div className="bg-slate-900 rounded-3xl p-5 flex flex-col md:flex-row items-center justify-between gap-4 border border-slate-950 shadow-[0_12px_24px_rgba(15,23,42,0.3)] relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/10 rounded-full blur-xl pointer-events-none" />
                <div className="text-left z-10">
                  <span className="text-[9px] font-mono text-indigo-400 uppercase tracking-widest block font-black">
                     🎼 Piko Realtime Audio Visualizer
                  </span>
                  <p className="text-white font-display font-black text-sm mt-0.5">
                     {activeVisualizerKey !== null ? "🎵 Gelombang Musik Sedang Berdansa!" : "🎹 Sentuh tuts atau tombol untuk memicu nada!"}
                  </p>
                </div>

                <div className="flex items-end gap-1.5 h-10 px-3 z-10">
                  {[0, 1, 2, 3, 4, 5, 6, 7].map((num) => {
                    const isActive = activeVisualizerKey === num;
                    const itemColors = [
                      "bg-rose-500", "bg-orange-500", "bg-yellow-400", "bg-emerald-400", 
                      "bg-teal-400", "bg-blue-400", "bg-indigo-400", "bg-purple-500"
                    ];
                    return (
                      <div
                        key={num}
                        className={`w-2.5 rounded-full transition-all duration-305 ${itemColors[num]} ${
                          isActive 
                            ? "h-9 animate-bounce shadow-[0_0_12px_rgba(236,72,153,0.9)]" 
                            : "h-3.5 opacity-35 hover:opacity-100 animate-pulse"
                        }`}
                      />
                    );
                  })}
                </div>

                {/* Statistics counts badge */}
                <div className="flex bg-slate-800 border border-slate-700/60 px-3 py-1.5 rounded-xl gap-2 items-center text-[10px] font-bold text-slate-300 z-10 shadow-xs">
                  <span>🔊 Nada Diketuk:</span>
                  <span className="bg-gradient-to-r from-pink-500 to-indigo-500 px-2 py-0.5 rounded-full text-white font-black text-xs min-w-[24px] text-center shadow-md animate-pulse">
                    {playedNotesCount}
                  </span>
                </div>
              </div>

              {/* 2. RAINBOW BELLS KEYBOARD (XYLOPHONE) */}
              <div className="space-y-3 bg-gradient-to-br from-slate-50/90 to-slate-100/60 p-5 rounded-[24px] border border-slate-200/60 shadow-inner">
                <div className="flex justify-between items-center px-1">
                  <span className="text-xs font-display font-black text-slate-700 flex items-center gap-1.5">
                    🌈🎹 Xilofon Pelangi Nada Pintar (Tap untuk bunyi!)
                  </span>
                  <span className="text-[9px] bg-indigo-100/80 px-2.5 py-0.5 rounded-full text-indigo-700 font-black border border-indigo-200/50 uppercase tracking-wider">
                    Web Audio Synth Ceria 🔔
                  </span>
                </div>

                <div className="grid grid-cols-8 gap-2 pt-1">
                  {[
                    { label: "Do", freq: 523.25, color: "bg-red-500 hover:bg-red-400 text-red-100 border-red-650 shadow-md shadow-red-500/10", keyLabel: "C" },
                    { label: "Re", freq: 587.33, color: "bg-orange-500 hover:bg-orange-400 text-orange-100 border-orange-650 shadow-md shadow-orange-500/10", keyLabel: "D" },
                    { label: "Mi", freq: 659.25, color: "bg-amber-400 hover:bg-amber-300 text-amber-950 border-amber-600 shadow-md shadow-amber-400/10", keyLabel: "E" },
                    { label: "Fa", freq: 698.46, color: "bg-emerald-500 hover:bg-emerald-400 text-emerald-100 border-emerald-750 shadow-md shadow-emerald-500/10", keyLabel: "F" },
                    { label: "Sol", freq: 783.99, color: "bg-teal-500 hover:bg-teal-400 text-teal-100 border-teal-750 shadow-md shadow-teal-500/10", keyLabel: "G" },
                    { label: "La", freq: 880.00, color: "bg-blue-500 hover:bg-blue-400 text-blue-100 border-blue-750 shadow-md shadow-blue-500/10", keyLabel: "A" },
                    { label: "Si", freq: 987.77, color: "bg-indigo-600 hover:bg-indigo-500 text-indigo-100 border-indigo-800 shadow-md shadow-indigo-600/10", keyLabel: "B" },
                    { label: "Do+", freq: 1046.50, color: "bg-purple-600 hover:bg-purple-500 text-purple-100 border-purple-800 shadow-md shadow-purple-600/10", keyLabel: "C2" }
                  ].map((note, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        playCustomNote(note.freq);
                        setActiveVisualizerKey(idx);
                        setPlayedNotesCount(prev => prev + 1);
                        if (note.label === "Do+") {
                          triggerConfetti();
                        }
                        // Clear visualizer key after short delay
                        setTimeout(() => setActiveVisualizerKey(null), 300);
                        
                        setFooterMascotSpeech(`Ting Tong! Kamu memukul nada "${note.label}" (${note.keyLabel}) dengan sangat hebat! Merdu sekali! 🔔🎶`);
                      }}
                      className={`h-28 rounded-2xl border-b-[8px] active:border-b-2 active:translate-y-1 transition-all flex flex-col justify-between p-2.5 font-display font-black text-xs text-center select-none shadow-sm outline-none hover:brightness-105 active:scale-95 ${note.color}`}
                    >
                      <span className="text-[9px] opacity-75">{note.keyLabel}</span>
                      <div className="flex flex-col items-center">
                        <span className="text-sm select-none leading-none animate-pulse">🎵</span>
                        <span className="text-xs tracking-tighter leading-none mt-1 font-black">{note.label}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* NEW STRETCHED INTERACTIVE DRUM PAD / SOUND GAMEPAD ZONE */}
              <div className="bg-gradient-to-br from-indigo-50/50 via-pink-50/30 to-purple-50/50 p-5 rounded-[24px] border border-indigo-150 shadow-sm space-y-3.5">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-display font-black text-indigo-900 flex items-center gap-1.5 font-black uppercase">
                    🥁🎛️ Konsol Pad Drum Ceria (Ketuk untuk Ketukan!)
                  </span>
                  <span className="text-[9.5px] bg-pink-100 text-pink-700 font-extrabold px-2.5 py-0.5 rounded-full border border-pink-200">
                    Sintesis Karakter 🚀
                  </span>
                </div>
                <p className="text-[10px] text-slate-450 font-bold mt-1">
                   Cobain instrumen pukulan seru untuk melodi buatan sendiri. Ketuk cepat berulang-ulang untuk melodi disko!
                </p>

                <div className="grid grid-cols-4 gap-3">
                  {[
                    { id: "drum", label: "Kendang Bass", emoji: "🥁", color: "from-sky-500 to-sky-600 border-sky-700 text-white", textDesc: "Jedug Mantap" },
                    { id: "kecrek", label: "Kecrek Logam", emoji: "🔔", color: "from-amber-400 to-amber-500 border-amber-700 text-slate-900", textDesc: "Kring Berkilau" },
                    { id: "simbal", label: "Simbal Ceria", emoji: "💥", color: "from-rose-500 to-pink-500 border-rose-700 text-white", textDesc: "Cring Nyaring" },
                    { id: "tepuk", label: "Tepukan Tangan", emoji: "👏", color: "from-emerald-450 to-emerald-550 border-emerald-700 text-white", textDesc: "Plok Ramai" }
                  ].map((pad, idx) => (
                    <button
                      key={pad.id}
                      onClick={() => {
                        playCustomDrum(pad.id as any);
                        // Trigger visualizer animation index-based
                        setActiveVisualizerKey(idx % 8);
                        setPlayedNotesCount(prev => prev + 1);
                        setTimeout(() => setActiveVisualizerKey(null), 350);
                        
                        setFooterMascotSpeech(`Brumm Plok! Kamu baru memicu suara "${pad.label}" ${pad.emoji}! Keren banget ketukannya! 🥁🎹`);
                        triggerConfetti();
                      }}
                      className={`py-3.5 px-2.5 rounded-[20px] bg-gradient-to-b ${pad.color} border-b-[6px] shadow-[0_6px_10px_rgba(0,0,0,0.1)] hover:brightness-105 active:border-b-2 active:translate-y-1 active:scale-95 transition-all text-center focus:outline-none flex flex-col items-center gap-1 justify-between min-h-[92px]`}
                    >
                      <span className="text-3xl animate-bounce pointer-events-none">{pad.emoji}</span>
                      <div className="text-center">
                        <p className="text-[10px] font-display font-black leading-tight tracking-tight">{pad.label}</p>
                        <p className="text-[8.5px] opacity-80 leading-none font-bold">{pad.textDesc}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* 3. VIRTUAL CUTE STAMP STATION */}
              <div className="bg-white/85 p-5 rounded-[24px] border border-white/95 shadow-sm space-y-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-display font-black text-slate-800 flex items-center gap-1.5">
                    🏅🌸 Album & Koleksi Stiker Prestasi Buah Hati
                  </span>
                  <button 
                    onClick={() => {
                      SoundEffects.playPop();
                      setStampedIcons([]);
                    }}
                    disabled={stampedIcons.length === 0}
                    className="text-[10px] text-red-500 hover:text-red-700 font-bold hover:underline transition-all disabled:opacity-30 disabled:no-underline"
                  >
                    Kosongkan Album 🗑️
                  </button>
                </div>

                <p className="text-[10px] text-slate-455 font-bold">
                  Pilih stiker lencana kehormatan di bawah ini untuk menempelkannya ke album lembar prestasimu:
                </p>

                <div className="flex flex-wrap gap-2 pt-1">
                  {[
                    { emoji: "🦊", label: "Rubah Cerdik" },
                    { emoji: "🦁", label: "Singa Berani" },
                    { emoji: "🚀", label: "Astronot Cilik" },
                    { emoji: "⭐", label: "Bintang Juara" },
                    { emoji: "🍎", label: "Apel Jenius" },
                    { emoji: "🐼", label: "Panda Lucu" },
                    { emoji: "🐠", label: "Ikan Ceria" },
                    { emoji: "🏆", label: "Piala Emas" },
                  ].map((st) => (
                    <button
                      key={st.emoji}
                      onClick={() => {
                        SoundEffects.playFlip();
                        if (stampedIcons.length < 12) {
                          setStampedIcons(prev => [...prev, st.emoji]);
                          setFooterMascotSpeech(`Wah! Stiker "${st.label}" (${st.emoji}) berhasil kamu tempel ke album prestasimu! Keren! 🏆✨`);
                        } else {
                          setFooterMascotSpeech("Wah! Album prestasimu sudah penuh dengan 12 stiker hebat! Bersihkan stiker dulu jikalau ingin menempel baru ya! 🤗🎨");
                        }
                      }}
                      className="bg-slate-50 hover:bg-amber-50/50 px-3 py-1.5 rounded-full border border-slate-200 text-xs font-display font-bold text-slate-700 flex items-center gap-1.5 shadow-2xs hover:scale-105 active:scale-95 transition-all outline-none"
                    >
                      <span className="text-base select-none">{st.emoji}</span> 
                      <span className="text-[11px] font-black">{st.label}</span>
                    </button>
                  ))}
                </div>

                {/* Virtual stamped notebook frame sheet */}
                <div className="bg-amber-50/40 border-2 border-dashed border-amber-350 rounded-[20px] p-5 min-h-[96px] flex flex-wrap gap-4.5 items-center justify-center relative overflow-hidden backdrop-blur-xs">
                  {stampedIcons.length === 0 ? (
                    <div className="text-center p-2">
                      <p className="text-xs text-amber-800/60 font-bold italic select-none">
                        (Belum ada stiker terpilih. Ayo ketuk tombol lencana di atas untuk menempelkannya di sini! 📔✨)
                      </p>
                      <p className="text-[10px] text-amber-700/40 font-semibold mt-1">
                         Aktivitas belajar yang menyenangkan melahirkan buah hati cerdas dan berkarakter mulia!
                      </p>
                    </div>
                  ) : (
                    stampedIcons.map((st, i) => (
                      <div
                        key={i}
                        className="bg-white/80 p-2 rounded-2xl shadow-sm border border-amber-100 flex items-center justify-center relative group select-none hover:-translate-y-1 hover:rotate-6 transition-all duration-305 cursor-grab active:cursor-grabbing"
                        title="Klik lagi untuk meletupkan sorai!"
                        onClick={() => {
                          SoundEffects.playPop();
                          triggerConfetti();
                        }}
                      >
                        <span className="text-4xl inline-block animate-pop select-none">
                          {st}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>

          </div>

        </div>

        {/* Footer Brand Info */}
        <div className="mt-8 bg-white border-2 border-indigo-150 rounded-[24px] p-6 max-w-2xl mx-auto shadow-sm relative overflow-hidden group hover:border-indigo-200 transition-all duration-300">
          <div className="absolute -right-6 -bottom-6 w-16 h-16 bg-gradient-to-br from-indigo-50 to-transparent rounded-full opacity-50 pointer-events-none" />
          <p className="text-xs font-display font-black text-indigo-700 tracking-widest uppercase">
            PINTARKIDZ INDONESIA 👶🎨✨
          </p>
          <p className="text-[11px] text-slate-500 font-semibold leading-relaxed max-w-md mx-auto mt-2">
            Aplikasi pendidikan interaktif anak usia dini terbaik di Indonesia. Dirancang ramah mata dengan performa luring mandiri tanpa iklan untuk kenyamanan buah hati belajar seru!
          </p>
          <div className="h-[1px] w-24 bg-gradient-to-r from-transparent via-slate-200 to-transparent mx-auto my-3" />
          <p className="text-xs font-abstract bg-gradient-to-r from-pink-500 via-indigo-600 to-amber-500 bg-clip-text text-transparent font-black tracking-widest transition-transform duration-300 group-hover:scale-105 inline-block cursor-default">
            Hendi Firmansah 2026
          </p>
        </div>
      </footer>

      {/* 3D COMPANION CHARACTERS (BOTTOM LEFT & RIGHT) */}
      
      {/* Left Character: Cici si Kucing Cerdas */}
      <div 
        id="cici-3d-companion"
        className={`fixed bottom-5 left-5 z-40 hidden xl:flex flex-col items-center transition-all duration-300 transform-gpu preserve-3d cursor-pointer ${
          isLeftCharJumping ? "animate-bounce" : "animate-float hover:scale-105"
        }`}
        onMouseEnter={() => setShowLeftBubble(true)}
        onMouseLeave={() => setShowLeftBubble(false)}
        onClick={() => {
          playCiciHelperSound();
          setIsLeftCharJumping(true);
          setTimeout(() => setIsLeftCharJumping(false), 800);
          const dynamicTalks = [
            "Meong! Kamu anak pintar, ayo teruskan belajarmu! 🐱🌟",
            "Ssst! Tahukah kamu? Mengeja kata baru sangat menyenangkan! 📖✨",
            "Mari berlatih berhitung bel balon warna-warni demi piala emas! 🎈💖",
            "Kucing meong suka buah apel segar dan stroberi manis! 🍎🍓",
            "Membaca komik dongeng melatih imajinasimu setinggi angkasa! 🚀🌈"
          ];
          setLeftCharSpeech(dynamicTalks[Math.floor(Math.random() * dynamicTalks.length)]);
          setLeftCharExpression(leftCharExpression === "🐱" ? "😸" : "🐱");
          triggerConfetti();
        }}
        title="Klik aku untuk suara meong pintar!"
      >
        {/* Dynamic 3D Speech Bubble */}
        <div className={`absolute bottom-32 w-48 bg-white/95 backdrop-blur-md border-[3px] border-amber-400 rounded-2xl p-3 shadow-[0_10px_25px_rgba(245,158,11,0.25)] text-left transition-all duration-300 ${
          showLeftBubble ? "scale-100 opacity-100 translate-y-0" : "scale-75 opacity-0 translate-y-4 pointer-events-none"
        }`}>
          <div className="absolute -bottom-3 left-6 w-3 h-3 bg-white border-r-[3px] border-b-[3px] border-amber-400 rotate-45" />
          <span className="text-[9px] font-display font-black text-amber-800 uppercase tracking-widest block mb-0.5">
            🐾 CICI BERKATA:
          </span>
          <p className="text-[11px] text-slate-700 font-display font-bold leading-relaxed">
            {leftCharSpeech}
          </p>
          <p className="text-[8px] text-slate-400 font-bold mt-1 leading-none text-right">
            (Klik untuk meong!)
          </p>
        </div>

        {/* Outer 3D Sphere Character */}
        <div className="w-20 h-20 bg-gradient-to-br from-amber-300 via-amber-400 to-orange-500 rounded-full border-[3px] border-white shadow-[0_10px_25px_rgba(245,158,11,0.4)] flex justify-center items-center relative preserve-3d">
          <div className="absolute top-1 right-2 w-4 h-4 bg-white/30 rounded-full blur-[1px]" />
          
          {/* Flapping cute cat ears */}
          <div className="absolute -top-3.5 -left-1 w-6 h-6 bg-amber-600 rounded-tr-[40px] rounded-bl-[10px] transform -rotate-12 border-t border-l border-white" />
          <div className="absolute -top-3.5 -right-1 w-6 h-6 bg-amber-600 rounded-tl-[40px] rounded-br-[10px] transform rotate-12 border-t border-r border-white" />
          
          {/* Main expression face */}
          <span className="text-5xl select-none transform translate-y-0.5">
            {leftCharExpression}
          </span>
          
          {/* Blinking sparkle indicator */}
          <div className="absolute top-2 left-2 animate-pulse text-[10px]">✨</div>
        </div>

        {/* 3D Round Pedestal stand platform */}
        <div className="mt-1 flex flex-col items-center">
          {/* Cylinder thickness */}
          <div className="w-16 h-3.5 bg-gradient-to-b from-amber-200 to-amber-700 border-x-2 border-white rounded-full shadow-md flex items-center justify-center relative">
            <div className="w-14 h-2 bg-gradient-to-b from-amber-300 to-amber-500 rounded-full opacity-80" />
          </div>
          <span className="text-[10px] font-display font-black text-amber-850 mt-1 bg-amber-100/90 border border-amber-300/80 px-2.5 py-0.5 rounded-full shadow-2xs">
            Cici Kucing
          </span>
        </div>
      </div>

      {/* Right Character: Bobi si Beruang Musik */}
      <div 
        id="bobi-3d-companion"
        className={`fixed bottom-5 right-5 z-40 hidden xl:flex flex-col items-center transition-all duration-300 transform-gpu preserve-3d cursor-pointer ${
          isRightCharJumping ? "animate-bounce" : "animate-float-reverse hover:scale-105"
        }`}
        onMouseEnter={() => setShowRightBubble(true)}
        onMouseLeave={() => setShowRightBubble(false)}
        onClick={() => {
          playBobiHelperSound();
          setIsRightCharJumping(true);
          setTimeout(() => setIsRightCharJumping(false), 800);
          const dynamicTalks = [
            "Brumm! Semangat belajarmu luar biasa tinggi kawan! 🐻💎",
            "Ayo ketuk xilofon pelangi di bawah, duniakan nadamu! 🎹🎶",
            "Mengisi lembar stiker prestasi bikin liburanmu berkesan! 🏆🌸",
            "Beruang madu suka nyanyian merdu dan tawa ceria anak pintar! 🎵🎈",
            "Matematika sangat menantang tapi seru jikalau terus dilatih! 🐻📐"
          ];
          setRightCharSpeech(dynamicTalks[Math.floor(Math.random() * dynamicTalks.length)]);
          setRightCharExpression(rightCharExpression === "🐻" ? "🐻‍❄️" : "🐻");
          triggerConfetti();
        }}
        title="Klik aku untuk nada melodi beruang juara!"
      >
        {/* Dynamic 3D Speech Bubble */}
        <div className={`absolute bottom-32 w-48 bg-white/95 backdrop-blur-md border-[3px] border-sky-400 rounded-2xl p-3 shadow-[0_10px_25px_rgba(14,165,233,0.25)] text-left transition-all duration-300 ${
          showRightBubble ? "scale-100 opacity-100 translate-y-0" : "scale-75 opacity-0 translate-y-4 pointer-events-none"
        }`}>
          <div className="absolute -bottom-3 right-6 w-3 h-3 bg-white border-l-[3px] border-b-[3px] border-sky-400 rotate-45" />
          <span className="text-[9px] font-display font-black text-sky-800 uppercase tracking-widest block mb-0.5">
            🐾 BOBI BERKATA:
          </span>
          <p className="text-[11px] text-slate-700 font-display font-bold leading-relaxed">
            {rightCharSpeech}
          </p>
          <p className="text-[8px] text-slate-400 font-bold mt-1 leading-none text-right">
            (Klik untuk musik!)
          </p>
        </div>

        {/* Outer 3D Sphere Character */}
        <div className="w-20 h-20 bg-gradient-to-br from-sky-300 via-sky-400 to-indigo-500 rounded-full border-[3px] border-white shadow-[0_10px_25px_rgba(14,165,233,0.4)] flex justify-center items-center relative preserve-3d">
          <div className="absolute top-1 left-2 w-4 h-4 bg-white/30 rounded-full blur-[1px]" />
          
          {/* Flapping cute round bear ears */}
          <div className="absolute -top-2.5 -left-1 w-6 h-6 bg-slate-705 rounded-full border-2 border-white" />
          <div className="absolute -top-2.5 -right-1 w-6 h-6 bg-slate-705 rounded-full border-2 border-white" />
          
          {/* Main expression face */}
          <span className="text-5xl select-none transform translate-y-0.5">
            {rightCharExpression}
          </span>
          
          {/* Blinking sparkle indicator */}
          <div className="absolute top-2 right-2 animate-pulse text-[10px]">⭐</div>
        </div>

        {/* 3D Round Pedestal stand platform */}
        <div className="mt-1 flex flex-col items-center">
          {/* Cylinder thickness */}
          <div className="w-16 h-3.5 bg-gradient-to-b from-sky-200 to-sky-700 border-x-2 border-white rounded-full shadow-md flex items-center justify-center relative">
            <div className="w-14 h-2 bg-gradient-to-b from-sky-300 to-sky-500 rounded-full opacity-80" />
          </div>
          <span className="text-[10px] font-display font-black text-sky-850 mt-1 bg-sky-100/90 border border-sky-300/80 px-2.5 py-0.5 rounded-full shadow-2xs">
            Bobi Beruang
          </span>
        </div>
      </div>

      {/* INTERACTIVE POPUP OVERLAY CERTIFICATE MODAL */}
      {showCertificateModal && (
        <div className="fixed inset-0 bg-slate-900/85 backdrop-blur-md flex items-center justify-center p-4 z-50 transition-all duration-300">
          <div className="bg-amber-50 border-[12px] border-double border-amber-600 rounded-[32px] max-w-2xl w-full p-6 md:p-10 text-center relative shadow-2xl overflow-hidden animate-pop flex flex-col gap-5">
            
            {/* Playful background design vectors */}
            <div className="absolute -top-12 -left-12 w-32 h-32 bg-yellow-300/20 rounded-full blur-2xl pointer-events-none" />
            <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-pink-300/20 rounded-full blur-2xl pointer-events-none" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-indigo-200/5 rounded-full blur-3xl pointer-events-none" />

            {/* Top Certificate Corners Ornaments */}
            <div className="absolute top-4 left-4 text-3xl opacity-45">🏵️</div>
            <div className="absolute top-4 right-4 text-3xl opacity-45">🏵️</div>
            <div className="absolute bottom-4 left-4 text-3xl opacity-45">🏵️</div>
            <div className="absolute bottom-4 right-4 text-3xl opacity-45">🏵️</div>

            {/* Certificate Header Stamp Banner */}
            <div className="flex flex-col items-center gap-1.5 mt-2">
              <span className="text-5xl animate-bounce">🏆</span>
              <span className="font-abstract text-base md:text-lg text-amber-700 tracking-wider">
                PIAGAM PENGHARGAAN
              </span>
              <div className="h-1 w-32 bg-gradient-to-r from-transparent via-amber-500 to-transparent rounded-full" />
              <span className="text-[10px] font-mono text-amber-600 uppercase tracking-widest font-black leading-none">
                PintarKidz Indonesia • No: PK/{stars}/{stampedIcons.length || 1}
              </span>
            </div>

            {/* Main Content */}
            <div className="space-y-4">
              <p className="text-slate-500 font-display font-bold text-xs uppercase tracking-wide">
                Dengan bangga dipersembahkan kepada anak berprestasi hebat:
              </p>

              {/* Big Decorated Name Certificate Display */}
              <div className="py-3 bg-white/70 border border-amber-200 rounded-3xl shadow-3xs relative group">
                <span className="absolute -top-2 left-6 text-xl">✨</span>
                <span className="absolute -bottom-2 right-6 text-xl">✨</span>
                <h2 className="font-abstract text-2xl md:text-4xl text-indigo-700 tracking-wide select-all decoration-wavy underline decoration-amber-400">
                  {certificateName || "Anak Hebat Indonesia"}
                </h2>
              </div>

              <p className="text-xs md:text-sm text-slate-700 font-display font-medium leading-relaxed max-w-lg mx-auto">
                Telah diakui secara istimewa atas dedikasi luar biasa, ketekunan berlatih, serta keberhasilan memecahkan modul abjad mandiri, aritmatika balon, petualangan dongeng, dan menguasai nada-nada musik pelangi bersama sahabat PintarKidz!
              </p>
            </div>

            {/* Achievement Statistics badges row */}
            <div className="grid grid-cols-2 gap-4 max-w-md mx-auto w-full pt-1.5 border-t border-dashed border-slate-200">
              <div className="bg-gradient-to-br from-amber-500/10 to-amber-500/0 border border-amber-200/60 p-2.5 rounded-2xl flex items-center justify-center gap-2">
                <span className="text-2xl">⭐</span>
                <div className="text-left">
                  <span className="text-[10px] text-slate-400 font-bold block leading-none uppercase">Buku Bintang</span>
                  <span className="text-sm font-display font-black text-amber-700 leading-tight">
                    {stars} Bintang
                  </span>
                </div>
              </div>

              <div className="bg-gradient-to-br from-indigo-500/10 to-indigo-500/0 border border-indigo-250/60 p-2.5 rounded-2xl flex items-center justify-center gap-2">
                <span className="text-2xl">📔</span>
                <div className="text-left">
                  <span className="text-[10px] text-slate-400 font-bold block leading-none uppercase">Misi Stiker</span>
                  <span className="text-sm font-display font-black text-indigo-700 leading-tight">
                    {stampedIcons.length} Terpasang
                  </span>
                </div>
              </div>
            </div>

            {/* Signatures and Seals Section representing absolute child quality */}
            <div className="flex justify-between items-end gap-4 max-w-lg mx-auto w-full pt-4 relative">
              
              {/* Left Signature */}
              <div className="text-left space-y-0.5">
                <p className="text-[9px] text-slate-400 font-extrabold uppercase tracking-wide">Pendamping Setia</p>
                <p className="font-abstract text-xs text-indigo-505 rotate-[-2deg] opacity-80 leading-none">
                  Piko Kelinci 🐰
                </p>
                <div className="h-0.5 w-16 bg-slate-205" />
                <p className="text-[8px] text-slate-400 font-bold leading-none">PintarKidz Mascot</p>
              </div>

              {/* Central Seal Badge */}
              <div className="relative flex flex-col items-center justify-center -translate-y-2 select-none">
                <div className="w-14 h-14 bg-gradient-to-tr from-yellow-400 via-amber-400 to-amber-500 rounded-full border-2 border-white flex justify-center items-center shadow-md animate-spin-slow">
                  <span className="text-2xl">🏅</span>
                </div>
                <span className="text-[8px] text-amber-800 font-black uppercase mt-1 tracking-widest">LULUS TERBAIK</span>
              </div>

              {/* Right Signature */}
              <div className="text-right space-y-0.5">
                <p className="text-[9px] text-slate-400 font-extrabold uppercase tracking-wide">Mentor Kepribadian</p>
                <p className="font-abstract text-xs text-emerald-600 rotate-[2deg] opacity-80 leading-none">
                  Cici & Bobi 🐾
                </p>
                <div className="h-0.5 w-20 bg-slate-205 ml-auto" />
                <p className="text-[8px] text-slate-400 font-bold leading-none">Karakter Cerdas</p>
              </div>

            </div>

            {/* Modal Controls Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4 border-t border-slate-200">
              <button
                onClick={() => {
                  SoundEffects.playSuccess();
                  triggerConfetti();
                }}
                className="w-full sm:w-auto px-6 py-2.5 bg-gradient-to-r from-amber-500 via-orange-500 to-pink-500 hover:from-amber-600 hover:to-pink-600 border border-amber-300/30 rounded-2xl text-white font-display font-black text-xs uppercase tracking-wider shadow-md hover:-translate-y-0.5 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1"
              >
                Letuskan Confetti! 🎉
              </button>

              <button
                onClick={() => {
                  SoundEffects.playClick();
                  setShowCertificateModal(false);
                }}
                className="w-full sm:w-auto px-6 py-2.5 bg-slate-205 hover:bg-slate-300 border border-slate-300 text-slate-700 font-display font-black text-xs uppercase tracking-wider rounded-2xl transition-all cursor-pointer shadow-3xs active:scale-95 text-center"
              >
                Tutup & Simpan 💖
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
