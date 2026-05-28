import { AlphabetCard, LanguageCategory, ComicPanel, ComicStory, MiniLesson } from "./types";

export const ALPHABET_DATA: AlphabetCard[] = [
  { letter: "A", word: "Apel", emoji: "🍎", color: "bg-red-50 hover:bg-red-100", borderColor: "border-red-200" },
  { letter: "B", word: "Bebek", emoji: "🦆", color: "bg-amber-50 hover:bg-amber-100", borderColor: "border-amber-200" },
  { letter: "C", word: "Ceri", emoji: "🍒", color: "bg-pink-50 hover:bg-pink-100", borderColor: "border-pink-200" },
  { letter: "D", word: "Domba", emoji: "🐑", color: "bg-orange-50 hover:bg-orange-100", borderColor: "border-orange-200" },
  { letter: "E", word: "Elang", emoji: "🦅", color: "bg-yellow-50 hover:bg-yellow-101", borderColor: "border-yellow-200" },
  { letter: "F", word: "Foto", emoji: "📷", color: "bg-teal-50 hover:bg-teal-100", borderColor: "border-teal-200" },
  { letter: "G", word: "Gajah", emoji: "🐘", color: "bg-sky-50 hover:bg-sky-100", borderColor: "border-sky-200" },
  { letter: "H", word: "Harimau", emoji: "🐯", color: "bg-orange-50 hover:bg-orange-100", borderColor: "border-orange-200" },
  { letter: "I", word: "Ikan", emoji: "🐟", color: "bg-cyan-50 hover:bg-cyan-100", borderColor: "border-cyan-200" },
  { letter: "J", word: "Jerapah", emoji: "🦒", color: "bg-yellow-50 hover:bg-yellow-100", borderColor: "border-yellow-200" },
  { letter: "K", word: "Kucing", emoji: "🐱", color: "bg-amber-50 hover:bg-amber-100", borderColor: "border-amber-200" },
  { letter: "L", word: "Lemon", emoji: "🍋", color: "bg-yellow-50 hover:bg-yellow-100", borderColor: "border-yellow-200" },
  { letter: "M", word: "Monyet", emoji: "🐒", color: "bg-amber-50 hover:bg-amber-100", borderColor: "border-amber-200" },
  { letter: "N", word: "Nanas", emoji: "🍍", color: "bg-yellow-50 hover:bg-yellow-100", borderColor: "border-yellow-200" },
  { letter: "O", word: "Orangutan", emoji: "🦧", color: "bg-orange-50 hover:bg-orange-100", borderColor: "border-orange-200" },
  { letter: "P", word: "Pisang", emoji: "🍌", color: "bg-yellow-50 hover:bg-yellow-100", borderColor: "border-yellow-200" },
  { letter: "Q", word: "Quran", emoji: "📖", color: "bg-emerald-50 hover:bg-emerald-100", borderColor: "border-emerald-200" },
  { letter: "R", word: "Rumah", emoji: "🏠", color: "bg-indigo-50 hover:bg-indigo-100", borderColor: "border-indigo-200" },
  { letter: "S", word: "Semangka", emoji: "🍉", color: "bg-red-50 hover:bg-red-100", borderColor: "border-red-200" },
  { letter: "T", word: "Topi", emoji: "🎩", color: "bg-purple-50 hover:bg-purple-100", borderColor: "border-purple-200" },
  { letter: "U", word: "Ular", emoji: "🐍", color: "bg-green-50 hover:bg-green-100", borderColor: "border-green-200" },
  { letter: "V", word: "Vas Bunga", emoji: "🏺", color: "bg-stone-50 hover:bg-stone-100", borderColor: "border-stone-200" },
  { letter: "W", word: "Wortel", emoji: "🥕", color: "bg-orange-50 hover:bg-orange-100", borderColor: "border-orange-200" },
  { letter: "X", word: "Xilofon", emoji: "🎼", color: "bg-indigo-50 hover:bg-indigo-100", borderColor: "border-indigo-200" },
  { letter: "Y", word: "Yoyo", emoji: "🪀", color: "bg-red-50 hover:bg-red-100", borderColor: "border-red-200" },
  { letter: "Z", word: "Zebra", emoji: "🦓", color: "bg-neutral-50 hover:bg-neutral-100", borderColor: "border-neutral-200" }
];

export const BAHASA_INGGRIS_DATA: LanguageCategory[] = [
  {
    id: "en-animals",
    name: "Hewan Lucu 🐶",
    emoji: "🦁",
    items: [
      { id: "ena1", source: "Kucing", target: "Cat", emoji: "🐱" },
      { id: "ena2", source: "Anjing", target: "Dog", emoji: "🐶" },
      { id: "ena3", source: "Burung", target: "Bird", emoji: "🐦" },
      { id: "ena4", source: "Kelinci", target: "Rabbit", emoji: "🐰" },
      { id: "ena5", source: "Kupu-kupu", target: "Butterfly", emoji: "🦋" },
      { id: "ena6", source: "Gajah", target: "Elephant", emoji: "🐘" },
      { id: "ena7", source: "Monyet", target: "Monkey", emoji: "🐒" },
      { id: "ena8", source: "Singa", target: "Lion", emoji: "🦁" }
    ]
  },
  {
    id: "en-numbers",
    name: "Angka Ceria 🔢",
    emoji: "🔢",
    items: [
      { id: "enn1", source: "Satu", target: "One", emoji: "1️⃣" },
      { id: "enn2", source: "Dua", target: "Two", emoji: "2️⃣" },
      { id: "enn3", source: "Tiga", target: "Three", emoji: "3️⃣" },
      { id: "enn4", source: "Empat", target: "Four", emoji: "4️⃣" },
      { id: "enn5", source: "Lima", target: "Five", emoji: "5️⃣" },
      { id: "enn6", source: "Enam", target: "Six", emoji: "6️⃣" },
      { id: "enn7", source: "Tujuh", target: "Seven", emoji: "7️⃣" },
      { id: "enn8", source: "Delapan", target: "Eight", emoji: "8️⃣" }
    ]
  },
  {
    id: "en-colors",
    name: "Warna-Warni 🎨",
    emoji: "🌈",
    items: [
      { id: "enc1", source: "Merah", target: "Red", emoji: "🔴" },
      { id: "enc2", source: "Biru", target: "Blue", emoji: "🔵" },
      { id: "enc3", source: "Hijau", target: "Green", emoji: "🟢" },
      { id: "enc4", source: "Kuning", target: "Yellow", emoji: "🟡" },
      { id: "enc5", source: "Jingga", target: "Orange", emoji: "🟠" },
      { id: "enc6", source: "Ungu", target: "Purple", emoji: "🟣" },
      { id: "enc7", source: "Merah Muda", target: "Pink", emoji: "🌸" },
      { id: "enc8", source: "Cokelat", target: "Brown", emoji: "🍫" }
    ]
  },
  {
    id: "en-fruits",
    name: "Buah Manis 🍉",
    emoji: "🍎",
    items: [
      { id: "enf1", source: "Apel", target: "Apple", emoji: "🍎" },
      { id: "enf2", source: "Pisang", target: "Banana", emoji: "🍌" },
      { id: "enf3", source: "Semangka", target: "Watermelon", emoji: "🍉" },
      { id: "enf4", source: "Stroberi", target: "Strawberry", emoji: "🍓" },
      { id: "enf5", source: "Anggur", target: "Grape", emoji: "🍇" },
      { id: "enf6", source: "Jeruk", target: "Orange", emoji: "🍊" },
      { id: "enf7", source: "Mangga", target: "Mango", emoji: "🥭" },
      { id: "enf8", source: "Nanas", target: "Pineapple", emoji: "🍍" }
    ]
  },
  {
    id: "en-home",
    name: "Benda Sekitar 🏡",
    emoji: "🛌",
    items: [
      { id: "enh1", source: "Meja", target: "Table", emoji: "🪑" },
      { id: "enh2", source: "Kursi", target: "Chair", emoji: "🪎" },
      { id: "enh3", source: "Pintu", target: "Door", emoji: "🚪" },
      { id: "enh4", source: "Buku", target: "Book", emoji: "📖" },
      { id: "enh5", source: "Lampu", target: "Lamp", emoji: "💡" },
      { id: "enh6", source: "Kunci", target: "Key", emoji: "🔑" },
      { id: "enh7", source: "Pencil", target: "Pencil", emoji: "✏️" },
      { id: "enh8", source: "Tas", target: "Bag", emoji: "🎒" }
    ]
  }
];

export const BAHASA_LAMPUNG_DATA: LanguageCategory[] = [
  {
    id: "lp-animals",
    name: "Hewan / Binatang 🐒",
    emoji: "🐗",
    items: [
      { id: "lpa1", source: "Kucing", target: "Kucing (Dialek A/O) / Siau (Dialek O)", emoji: "🐱", pronunciation: "Si-au / Ku-cing" },
      { id: "lpa2", source: "Gajah", target: "Liman", emoji: "🐘", pronunciation: "Li-man" },
      { id: "lpa3", source: "Burung", target: "Manuk", emoji: "🐦", pronunciation: "Ma-nuk" },
      { id: "lpa4", source: "Ular", target: "Ulah (Dialek A) / Ulai (Dialek O)", emoji: "🐍", pronunciation: "U-lah / U-lai" },
      { id: "lpa5", source: "Buaya", target: "Buhaya", emoji: "🐊", pronunciation: "Bu-ha-ya" },
      { id: "lpa6", source: "Tikus", target: "Tikus (Dialek A) / Pungah (Dialek O)", emoji: "🐭", pronunciation: "Ti-kus / Pu-ngah" },
      { id: "lpa7", source: "Ikan", target: "Iwa", emoji: "🐟", pronunciation: "I-wa" },
      { id: "lpa8", source: "Monyet", target: "Kera (Dialek A) / Kero (Dialek O)", emoji: "🐒", pronunciation: "Ke-ra / Ke-ro" }
    ]
  },
  {
    id: "lp-numbers",
    name: "Angka / Nomor 🔢",
    emoji: "🔢",
    items: [
      { id: "lpn1", source: "Satu", target: "Sai", emoji: "1️⃣", pronunciation: "Sai" },
      { id: "lpn2", source: "Dua", target: "Ruwa (Dialek A) / Wo (Dialek O)", emoji: "2️⃣", pronunciation: "Ru-wa / Wo" },
      { id: "lpn3", source: "Tiga", target: "Telo", emoji: "3️⃣", pronunciation: "Te-lo" },
      { id: "lpn4", source: "Empat", target: "Pak", emoji: "4️⃣", pronunciation: "Pak" },
      { id: "lpn5", source: "Lima", target: "Lima (Dialek A) / Limo (Dialek O)", emoji: "5️⃣", pronunciation: "Li-ma / Li-mo" },
      { id: "lpn6", source: "Enam", target: "Unem (Dialek A) / Enom (Dialek O)", emoji: "6️⃣", pronunciation: "U-nem / E-nom" },
      { id: "lpn7", source: "Tujuh", target: "Pitu", emoji: "7️⃣", pronunciation: "Pi-tu" },
      { id: "lpn8", source: "Delapan", target: "Walu", emoji: "8️⃣", pronunciation: "Wa-lu" }
    ]
  },
  {
    id: "lp-colors",
    name: "Warna-Warni 🎨",
    emoji: "🌈",
    items: [
      { id: "lpc1", source: "Merah", target: "Suloh (Dialek A/O)", emoji: "🔴", pronunciation: "Su-loh" },
      { id: "lpc2", source: "Putih", target: "Handak", emoji: "⚪", pronunciation: "Han-dak" },
      { id: "lpc3", source: "Hitam", target: "Halom", emoji: "⚫", pronunciation: "Ha-lom" },
      { id: "lpc4", source: "Kuning", target: "Kuning", emoji: "🟡", pronunciation: "Ku-ning" },
      { id: "lpc5", source: "Hijau", target: "Ijo", emoji: "🟢", pronunciation: "I-jo" },
      { id: "lpc6", source: "Biru", target: "Biru", emoji: "🔵", pronunciation: "Bi-ru" },
      { id: "lpc7", source: "Emas", target: "Emas", emoji: "🌟", pronunciation: "E-mas" },
      { id: "lpc8", source: "Kelabu", target: "Abu-abu", emoji: "🌫️", pronunciation: "A-bu-a-bu" }
    ]
  },
  {
    id: "lp-body",
    name: "Anggota Tubuh 👋",
    emoji: "👋",
    items: [
      { id: "lpb1", source: "Mata", target: "Matto (Dialek A) / Mato (Dialek O)", emoji: "👀", pronunciation: "Mat-to / Ma-to" },
      { id: "lpb2", source: "Telinga", target: "Cuping", emoji: "👂", pronunciation: "Cu-ping" },
      { id: "lpb3", source: "Tangan", target: "Punggua (Dialek A) / Pungo (Dialek O)", emoji: "👋", pronunciation: "Pung-gua / Pu-ngo" },
      { id: "lpb4", source: "Kaki", target: "Kukhut (Dialek A) / Kukut (Dialek O)", emoji: "🦶", pronunciation: "Ku-khut / Ku-kut" },
      { id: "lpb5", source: "Kepala", target: "Hulu (Dialek A) / Ulou (Dialek O)", emoji: "🧑", pronunciation: "Hu-lu / U-lou" },
      { id: "lpb6", source: "Rambut", target: "Buok", emoji: "💇", pronunciation: "Bu-ok" },
      { id: "lpb7", source: "Hidung", target: "Aghung (Dialek A) / Agung (Dialek O)", emoji: "👃", pronunciation: "Ag-hung / A-gung" },
      { id: "lpb8", source: "Gigi", target: "Ipan (Dialek A) / Ipon (Dialek O)", emoji: "🦷", pronunciation: "I-pan / I-pon" }
    ]
  }
];

export const COMIC_STORIES: ComicStory[] = [
  {
    id: "semut-belalang",
    title: "Kisah Semut & Belalang",
    genre: "Fabel & Pesan Moral",
    genreEmoji: "🐜",
    description: "Belajar berkawan baik, menghargai waktu, rajin bekerja keras, dan menabung untuk hari esok.",
    coverEmoji: "🐜",
    cardColor: "from-amber-50 to-orange-100",
    badgeColor: "bg-orange-100 text-orange-800 border-orange-200",
    ageGroup: "Semua Umur",
    panels: [
      {
        id: 1,
        imageEmoji: "🦗",
        secondaryEmojis: ["🎵", "☀️", "🌳"],
        backdropColor: "bg-sky-50",
        speaker: "Belalang Pemalas",
        speakerEmoji: "🦗",
        dialog: "Lalala~ Musim panas menyenangkan sekali! ☀️ Mengapa menguras tenaga bekerja keras? Ayo menari bersama saya, Semut!",
        narrative: "Di pedesaan yang cerah, seekor Belalang gemar menghabiskan harinya menyanyi riang, tanpa bersiap untuk hari esok."
      },
      {
        id: 2,
        imageEmoji: "🐜",
        secondaryEmojis: ["🪵", "🍂", "🍉"],
        backdropColor: "bg-amber-50",
        speaker: "Semut Pekerja Keras",
        speakerEmoji: "🐜",
        dialog: "Aku harus mengumpulkan makanan untuk musim dingin nanti, Belalang! 🐜 Rumah kita butuh persediaan supaya tidak lapar.",
        narrative: "Semut yang bijaksana dan rajin tidak menghiraukan Belalang, terus bergotong-royong memindahkan makanan ke sarang hangatnya."
      },
      {
        id: 3,
        imageEmoji: "🌨️",
        secondaryEmojis: ["🦗", "🥶", "💨"],
        backdropColor: "bg-blue-50",
        speaker: "Belalang Kelaparan",
        speakerEmoji: "🦗",
        dialog: "Aduh... Badanku gemetar hebat! ❄️ Ladang ditutupi es, tidak ada daun hijau satu pun. Perutku lapar sekali, di mana aku cari makan?",
        narrative: "Ketika musim dingin bersalju lebat tiba, Belalang menyadari kesalahannya. Ia kembara mencari sisa makanan namun nihil, tubuhnya mulai lunglai."
      },
      {
        id: 4,
        imageEmoji: "🏡",
        secondaryEmojis: ["🐜", "🍵", "🍞"],
        backdropColor: "bg-orange-50",
        speaker: "Semut yang Baik Hati",
        speakerEmoji: "🐜",
        dialog: "Mari kawan, masuklah ke rumahku! Di sini hangat sekali, silakan nikmati buah beri kering dan gandum lezat ini. 😊",
        narrative: "Dengan harapan tersisa, Belalang mengetuk pintu rumah Semut. Semut dengan senyum tulus mengundang Belalang masuk bersedekah kebaikan."
      },
      {
        id: 5,
        imageEmoji: "🤝",
        secondaryEmojis: ["💖", "🦗", "🐜"],
        backdropColor: "bg-emerald-50",
        speaker: "Belalang Menyesal dan Bersyukur",
        speakerEmoji: "🦗",
        dialog: "Terima kasih, Semut mulia! Kamu menyelamatkan jiwaku. 💖 Aku berjanji musim panas depan aku akan rajin bekerja dan membantu sesama!",
        narrative: "Sambil menikmati makanan hangat, Belalang berjanji dalam hati untuk menghargai waktu dan menjadi serangga yang rajin bekerja keras."
      }
    ]
  },
  {
    id: "kancil-buaya",
    title: "Kancil & Buaya Cerdik",
    genre: "Fabel Dongeng Rakyat",
    genreEmoji: "🦊",
    description: "Kisah kecerdasan sang kancil menyeberangi sungai penuh buaya lapar menggunakan trik berhitung yang jenius.",
    coverEmoji: "🦊",
    cardColor: "from-emerald-50 to-teal-100",
    badgeColor: "bg-emerald-100 text-emerald-800 border-emerald-200",
    ageGroup: "Umur 4+",
    panels: [
      {
        id: 1,
        imageEmoji: "🦌",
        secondaryEmojis: ["🌳", "☀️", "🍎"],
        backdropColor: "bg-orange-50",
        speaker: "Kancil yang Lapar",
        speakerEmoji: "🦌",
        dialog: "Wah, buah rambutan merah ranum di seberang sungai sangat segar! Tapi sungai ini dalam dan dihuni kawanan buaya lapar... 🍎",
        narrative: "Di suatu pagi yang cerah, Kancil yang lincah mendambakan buah-buahan lezat di seberang sungai beraliran deras."
      },
      {
        id: 2,
        imageEmoji: "🐊",
        secondaryEmojis: ["🌊", "🥩", "😡"],
        backdropColor: "bg-sky-50",
        speaker: "Buaya Raksasa Lapar",
        speakerEmoji: "🐊",
        dialog: "Hahaha! Kemarilah kancil kecil, badanku kelaparan sekali hari ini. Kamu akan menjadi santapan siangku yang empuk! 🥩",
        narrative: "Tiba-tiba, muncul buaya raksasa yang lapar mengancam Kancil dengan giginya yang tajam dan seruan menyeramkan."
      },
      {
        id: 3,
        imageEmoji: "💡",
        secondaryEmojis: ["🦌", "🐊", "🌊"],
        backdropColor: "bg-yellow-50",
        speaker: "Kancil Cerdik",
        speakerEmoji: "🦌",
        dialog: "Tunggu dulu buaya! Raja Hutan menyuruhku menghitung jumlah buaya untuk diberi hadiah daging segar. Berbarislah yang rapi! 🥩",
        narrative: "Kancil memikirkan rencana jenius. Ia menantang kawanan buaya untuk berbaris rapi membentuk jembatan penyeberang sungai."
      },
      {
        id: 4,
        imageEmoji: "📝",
        secondaryEmojis: ["1️⃣", "2️⃣", "3️⃣"],
        backdropColor: "bg-pink-50",
        speaker: "Kancil Berhitung",
        speakerEmoji: "🦌",
        dialog: "Satu... dua... tiga... empat... Wah kalian hebat sekali dapat berbaris lurus! Teruslah diam bertumpuk ya kawan buaya! 🔢",
        narrative: "Kancil dengan riang melompat di atas punggung buaya satu demi satu sambil menghitung nyaring hingga tiba di seberang."
      },
      {
        id: 5,
        imageEmoji: "🍎",
        secondaryEmojis: ["😋", "🦌", "🌳"],
        backdropColor: "bg-emerald-50",
        speaker: "Kancil Kenyang",
        speakerEmoji: "🦌",
        dialog: "Hahaha terima kasih kawanku buaya! Berkat jembatan punggung kalian yang kokoh, sekarang aku kenyang makan rambutan! Dadahh~ 🦌🍎",
        narrative: "Kancil bahagia memakan buah sepuasnya. Meskipun buaya marah menyadari mereka ditipu, Kancil menasehati mereka agar selalu ikhlas membantu sesama."
      }
    ]
  },
  {
    id: "kiko-astronot",
    title: "Kiko Astronot di Bulan",
    genre: "Petualangan Sains-Fiksi",
    genreEmoji: "🚀",
    description: "Eksplorasi luar angkasa penuh bintang bersama kucing pintar Kiko menancapkan bendera persahabatan di Bulan.",
    coverEmoji: "🚀",
    cardColor: "from-indigo-50 to-sky-100",
    badgeColor: "bg-sky-101 text-sky-700 border-sky-200",
    ageGroup: "Umur 6+",
    panels: [
      {
        id: 1,
        imageEmoji: "🚀",
        secondaryEmojis: ["👨‍🚀", "🌟", "🌌"],
        backdropColor: "bg-slate-900 text-white",
        speaker: "Kiko si Kucing",
        speakerEmoji: "😸",
        dialog: "Semua mesin pendorong aktif! Tiga, dua, satu, melesattt! 🚀 Ayo melintasi galaksi bintang penuh impian kita!",
        narrative: "Kiko, si kucing berbulu oren yang cerdas mengenakan helm kedap udara dan menaiki roket modern super cepat."
      },
      {
        id: 2,
        imageEmoji: "🌕",
        secondaryEmojis: ["🌠", "🌌", "🌍"],
        backdropColor: "bg-indigo-950 text-white",
        speaker: "Kiko Astronot",
        speakerEmoji: "😸",
        dialog: "Bumi terlihat sangat kecil dan indah bagaikan kelereng biru berkilau! 🌏 Bintang-bintang bersinar begitu megah!",
        narrative: "Melayang bebas dengan berat nol di ruang angkasa, Kiko mengagumi kelestarian planet tercinta dari orbit tinggi."
      },
      {
        id: 3,
        imageEmoji: "👽",
        secondaryEmojis: ["🪐", "🛸", "✨"],
        backdropColor: "bg-purple-900 text-white",
        speaker: "Maro si Alien",
        speakerEmoji: "👽",
        dialog: "Beep boop! Selamat datang di luar bumi kawan berbulu imut! Mari kita melompat gembira bersama! 🛸☄️",
        narrative: "Kiko bertamu dengan Maro, sesosok alien bermata tiga yang ramah dari planet Saturnus dan suka mengoleksi cincin komet bercahaya."
      },
      {
        id: 4,
        imageEmoji: "🏳️",
        secondaryEmojis: ["🌕", "🌟", "😸"],
        backdropColor: "bg-slate-800 text-white",
        speaker: "Kiko di Bulan",
        speakerEmoji: "😸",
        dialog: "Horeee! Aku berhasil mendarat selamat di Bulan! Aku tancapkan bendera bintang lambang kerukunan anak Bumi! 🏳️🌟",
        narrative: "Kiko melompat lambat di permukaan bulan yang berpasir selembut tepung dan menaruh prasasti tanda perdamaian internasional."
      },
      {
        id: 5,
        imageEmoji: "🛰️",
        secondaryEmojis: ["📡", "💤", "🌌"],
        backdropColor: "bg-blue-950 text-white",
        speaker: "Kiko Astronot",
        speakerEmoji: "😸",
        dialog: "Sungguh petualangan menakjubkan! Sekarang waktunya kembali ke Bumi dan bersiap untuk impian menakjubkan berikutnya! 🌌💤",
        narrative: "Kiko terbang pulang berbekal pengetahuan sains luar angkasa yang mengagumkan, siap memotivasi kawan sebangku di sekolah."
      }
    ]
  },
  {
    id: "putri-bunga",
    title: "Putri Bintang & Bunga Ajaib",
    genre: "Fantasi & Dongeng Sihir",
    genreEmoji: "👸",
    description: "Kisah manis Putri Aurora menyembuhkan kebun istana yang layu dengan serbuk keajaiban bunga abadi bersinar.",
    coverEmoji: "👸",
    cardColor: "from-pink-50 to-rose-100",
    badgeColor: "bg-pink-100 text-pink-700 border-pink-200",
    ageGroup: "Umur 5+",
    panels: [
      {
        id: 1,
        imageEmoji: "👸",
        secondaryEmojis: ["🏰", "😢", "🥀"],
        backdropColor: "bg-rose-50",
        speaker: "Putri Aurora",
        speakerEmoji: "👸",
        dialog: "Duh kasihan sekali mawar-mawar indah istana... Mengapa seluruh kelopaknya layu akibat beku angin dingin? 🥀😢",
        narrative: "Putri Aurora bersedih mengelilingi pekarangan istana yang membeku akibat embun bersalju lebat musim dingin."
      },
      {
        id: 2,
        imageEmoji: "🧚",
        secondaryEmojis: ["🌟", "🌸", "✨"],
        backdropColor: "bg-purple-50",
        speaker: "Peri Anggrek",
        speakerEmoji: "🧚",
        dialog: "Wahai putri yang berhati emas, petiklah Bunga Bintang Abadi di puncak tebing Pelangi untuk memupus kegelapan taman! ✨",
        narrative: "Secara tak terduga, sesosok peri mungil bersayap kepakan emas berkilau memberi petunjuk rahasia keajaiban bunga bintang."
      },
      {
        id: 3,
        imageEmoji: "🧗",
        secondaryEmojis: ["🏔️", "🌈", "🧚"],
        backdropColor: "bg-amber-50",
        speaker: "Putri Aurora",
        speakerEmoji: "👸",
        dialog: "Meskipun lereng gunung ini curam dan licin, aku harus bertekad kuat demi kesembuhan bunga-bunga sahabatku! 🌈",
        narrative: "Putri Aurora melangkah gagah dan mendaki jalur terjal bebatuan pelangi tanpa kenal rasa lelah."
      },
      {
        id: 4,
        imageEmoji: "🌸",
        secondaryEmojis: ["✨", "🌟", "🥰"],
        backdropColor: "bg-teal-50",
        speaker: "Putri Aurora",
        speakerEmoji: "👸",
        dialog: "Inilah Bunga Bintang Abadi itu! Indah sekali, baunya sewangi madu dan memancarkan pendar keemasan ajaib! 🌸✨",
        narrative: "Di puncak puncak berawan tinggi, sang Putri akhirnya bersua dengan sekuntum bunga megah legendaris yang memancarkan energi murni hangat."
      },
      {
        id: 5,
        imageEmoji: "🏰",
        secondaryEmojis: ["🎉", "🌹", "??", "🦋"],
        backdropColor: "bg-emerald-50",
        speaker: "Putri Sembuh",
        speakerEmoji: "👸",
        dialog: "Lihatlah! Seluruh taman mekar berseri kembali, mawar tersenyum lebar, dan kupu-kupu menari riang! Terima kasih kawan-kawan! 🦋🌹",
        narrative: "Setelah menaburkan serbuk berpendar, kebun istana langsung hidup kembali memancarkan keindahan semerbak abadi."
      }
    ]
  }
];

export const COMIC_PANELS: ComicPanel[] = COMIC_STORIES[0].panels;

export const SCHOOL_SUBJECTS: MiniLesson[] = [
  {
    id: "matematika-balon",
    title: "Berhitung Balon",
    emoji: "🎈",
    description: "Belajar matematika dasar 1-10 secara visual! Pecahkan balon yang mengembang dalam permainan yang menantang.",
    color: "bg-sky-100 hover:bg-sky-200 border-sky-300 text-sky-700",
    badge: "Matematika"
  },
  {
    id: "bahasa-kata",
    title: "Penyusun Kata",
    emoji: "🧩",
    description: "Mengenal suku kata bahasa Indonesia yang terpotong-potong. Susun kembali huruf yang acak menceritakan nama benda!",
    color: "bg-pink-100 hover:bg-pink-200 border-pink-300 text-pink-700",
    badge: "Bahasa Indonesia"
  },
  {
    id: "ipa-ekosistem",
    title: "Rumah Hewan",
    emoji: "🌳",
    description: "Cari tahu di mana hewan tinggal! Pisahkan jenis hewan yang tinggal di Darat (Hutan) dan Air (Lautan luas).",
    color: "bg-emerald-100 hover:bg-emerald-200 border-emerald-300 text-emerald-700",
    badge: "IPA (Sains)"
  }
];
