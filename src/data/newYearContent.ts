export interface NovelChapter {
  id: string;
  tag: string;
  title: string;
  paragraphs: string[];
  quote?: string;
}

export interface SliderQuestion {
  id: string;
  key: 'gratitude2026' | 'distanceFaith2027' | 'countdownLonging' | 'readyFuture2027';
  stickerUrl: string;
  fallbackEmoji: string;
  questionPrefix: string;
  questionHighlight: string;
  questionSuffix: string;
  defaultValue: number;
}

export interface TextPromptQuestion {
  id: string;
  field: 'memory2026' | 'datePlan2027' | 'resolution2027';
  stickerUrl: string;
  fallbackEmoji: string;
  questionPrefix: string;
  questionHighlight: string;
  questionSuffix: string;
  placeholder: string;
  multiline?: boolean;
}

export interface LanternItem {
  id: string;
  label: string;
  title: string;
  wish: string;
  color: string;
  glow: string;
  xPct: number;
}

export interface FortuneCracker {
  id: number;
  tag: string;
  prompt: string;
  message: string;
  voucher: string;
  moods: string[];
}

export interface ResolutionTheme {
  id: 'champagne' | 'sky' | 'sakura';
  label: string;
  bgClass: string;
  borderClass: string;
  accentClass: string;
  badgeHex: string;
}

/**
 * Background image and music assets for the Happy New Year 2027 celebration.
 */
export const ASSETS = {
  musicUrl:
    'https://raw.githubusercontent.com/tmctomystudio26/Source/main/CUTTTTNEWYEAR_Basalamah_kota_ini_tak_sama_tanpamu_(Official_Lyri.mp3',
  bgImageUrl:
    'https://raw.githubusercontent.com/tmctomystudio26/Source/refs/heads/main/1001520126-picsay.jpg',
};

export const NOVEL_CHAPTERS: NovelChapter[] = [
  {
    id: 'prolog',
    tag: 'Prolog · Malam Pergantian Tahun',
    title: 'Dari Langit 2026 Menuju Cahaya 2027',
    paragraphs: [
      'Di penghujung setiap tahun, orang-orang berlomba menengadah ke langit untuk menunggu letupan kembang api pertama. Namun bagiku, cahaya paling indah di malam pergantian tahun ini bukanlah yang mekar di udara, melainkan senyummu yang selalu menerangi hidupku sepanjang 2026.',
      'Dari Jawa Tengah menuju Sulawesi Selatan, jarak memang sering memisahkan langkah kaki kita. Tetapi menjelang fajar 2027, tidak ada satu pun jarak yang sanggup memadamkan rasa syukur karena tahun ini aku menjalaninya dengan namamu di dalam doa.',
    ],
  },
  {
    id: 'bab-1',
    tag: 'Bab I · Jejak Langkah 2026',
    title: 'Satu Tahun Penuh Cerita yang Kita Simpan',
    paragraphs: [
      'Jika membuka kembali halaman-halaman tahun 2026, ada begitu banyak tawa sederhana yang tumbuh dari layar ponsel kita: obrolan larut malam sebelum terlelap, candaan kecil yang membuat lupa waktu, dan saling menyapa hangat setiap pagi.',
      'Tahun ini mengajarkanku bahwa rumah bukanlah sebatas dinding dan alamat. Rumah adalah tempat di mana suaramu membuat hatiku tenang setelah seharian lelah menghadapi dunia.',
    ],
    quote:
      'Jika aku harus mengulang tahun 2026 seribu kali, aku akan tetap memilih jatuh cinta pada orang yang sama di setiap detiknya: kamu, Zalzabila.',
  },
  {
    id: 'bab-2',
    tag: 'Bab II · Lentera di Atas Jarak',
    title: 'Saat Sabar dan Doa Menjadi Jembatan Kita',
    paragraphs: [
      'Perjalanan melewati 2026 tentu tidak selalu cerah. Ada malam-malam rindu yang terasa sunyi, ada salah paham kecil yang menguji ego, dan ada lelah ketika hanya bisa memeluk lewat kata-kata.',
      'Namun setiap kali badai datang, kita tidak memilih pergi. Kita justru belajar menenangkan hati, memperbaiki nada bicara, dan menaruh harapan seperti lentera yang menyala lembut di atas samudra.',
    ],
  },
  {
    id: 'bab-3',
    tag: 'Bab III · Cahaya di Ujung Desember',
    title: 'Tentangmu yang Menjadi Doa Terindahku',
    paragraphs: [
      'Aku selalu terpukau oleh ketulusanmu sepanjang tahun ini—bagaimana kamu tetap mendampingiku di masa berproses, bagaimana kamu merayakan ulang tahunmu dengan rasa cukup dan syukur, serta bagaimana kamu selalu percaya pada niat baikku.',
      'Menutup lembaran Desember 2026, aku tidak membawa penyesalan yang berlebihan. Aku hanya membawa rasa terima kasih yang dalam karena Tuhan menghadirkanmu dalam cerita hidupku.',
    ],
  },
  {
    id: 'epilog',
    tag: 'Epilog · Fajar 1 Januari 2027',
    title: 'Selamat Tahun Baru, Masa Depanku',
    paragraphs: [
      'Kini kembang api bersiap menyambut tahun 2027. Kalender boleh berganti, angka tahun boleh bertambah, tetapi satu hal tidak akan pernah berubah: kamu tetap menjadi nama pertama yang aku panjatkan dalam setiap rencana baik di masa depan.',
    ],
    quote:
      'Happy New Year 2027, Zalzabila Tahir. Semoga tahun baru ini mendekatkan langkah kita menuju satu atap yang hangat dan halal.',
  },
];

export const SLIDER_QUESTIONS: SliderQuestion[] = [
  {
    id: 'q-gratitude',
    key: 'gratitude2026',
    stickerUrl: 'https://htmlku.com/0/panda/pusn.gif',
    fallbackEmoji: '✨',
    questionPrefix: 'Menutup lembar tahun 2026 ini, seberapa ',
    questionHighlight: 'bahagia & bersyukur',
    questionSuffix: ' kamu menjalani hari-hari bersamaku?',
    defaultValue: 90,
  },
  {
    id: 'q-distance-2027',
    key: 'distanceFaith2027',
    stickerUrl: 'https://htmlku.com/0/panda/cubit.gif',
    fallbackEmoji: '🎆',
    questionPrefix: 'Di tahun baru 2027 nanti, seberapa ',
    questionHighlight: 'yakin hatimu',
    questionSuffix: ' kita bisa makin kuat menaklukkan jarak Jawa–Sulawesi?',
    defaultValue: 100,
  },
  {
    id: 'q-countdown',
    key: 'countdownLonging',
    stickerUrl: 'https://htmlku.com/0/panda/sinisini.gif',
    fallbackEmoji: '🫂',
    questionPrefix: 'Seberapa besar rasa ',
    questionHighlight: 'rindu dan ingin',
    questionSuffix: ' nonton kembang api tahun baru sambil duduk tepat di sampingku?',
    defaultValue: 100,
  },
  {
    id: 'q-future-2027',
    key: 'readyFuture2027',
    stickerUrl: 'https://htmlku.com/0/panda/cilukba.gif',
    fallbackEmoji: '💍',
    questionPrefix: 'Memasuki 2027, seberapa ',
    questionHighlight: 'siap kamu',
    questionSuffix: ' melangkah lebih dekat dan serius menuju masa depan halal bareng aku?',
    defaultValue: 100,
  },
];

export const TEXT_QUESTIONS: TextPromptQuestion[] = [
  {
    id: 'q-memory-2026',
    field: 'memory2026',
    stickerUrl: 'https://feeldreams.github.io/mndkat.gif',
    fallbackEmoji: '🥰',
    questionPrefix: 'Satu kenangan kita di ',
    questionHighlight: 'tahun 2026',
    questionSuffix: ' yang paling ingin kamu simpan dan kenang sampai tua nanti?',
    placeholder: 'Tulis kenangan favoritmu di 2026...',
  },
  {
    id: 'q-date-2027',
    field: 'datePlan2027',
    stickerUrl: 'https://feeldreams.github.io/smprt.gif',
    fallbackEmoji: '🌙',
    questionPrefix: 'Kalau di ',
    questionHighlight: 'tahun 2027',
    questionSuffix: ' kita akhirnya bertemu tanpa jarak, aktivitas pertama yang pengen kita lakukan bareng?',
    placeholder: 'Ceritakan rencana kencan impianmu di 2027...',
  },
  {
    id: 'q-resolution-2027',
    field: 'resolution2027',
    stickerUrl: 'https://htmlku.com/0/panda/ciumpipi.gif',
    fallbackEmoji: '💌',
    questionPrefix: 'Tuliskan satu ',
    questionHighlight: 'doa & resolusi tahun baru 2027',
    questionSuffix: ' paling jujur untuk hubungan kita ke depannya:',
    placeholder: 'Tulis doa dan harapanmu untuk tahun 2027...',
    multiline: true,
  },
];

export const WISH_LANTERNS: LanternItem[] = [
  {
    id: 'sehat',
    label: 'Lentera 01',
    title: 'Sehat & Tenang',
    wish: 'Semoga di 2027 kamu selalu diberi kesehatan lahir batin, hati yang lapang, dan senyum yang tidak pernah pudar.',
    color: '#ff96c5',
    glow: 'rgba(255, 150, 197, 0.55)',
    xPct: 14,
  },
  {
    id: 'rezeki',
    label: 'Lentera 02',
    title: 'Rezeki Halal',
    wish: 'Semoga segala usaha, kerja keras, dan rencana baikku di 2027 dimudahkan menuju rezeki yang berkah untuk kita.',
    color: '#f5c451',
    glow: 'rgba(245, 196, 81, 0.58)',
    xPct: 38,
  },
  {
    id: 'pertemuan',
    label: 'Lentera 03',
    title: 'Menjemputmu',
    wish: 'Semoga tahun 2027 menjadi tahun di mana jarak Jawa–Sulawesi akhirnya runtuh dan aku bisa mengetuk pintu rumahmu.',
    color: '#6ab3f7',
    glow: 'rgba(106, 179, 247, 0.58)',
    xPct: 62,
  },
  {
    id: 'selamanya',
    label: 'Lentera 04',
    title: 'Sakinah Bersama',
    wish: 'Semoga cinta kita bertumbuh semakin dewasa, saling menguatkan dalam doa, dan dipersatukan dalam ikatan suci.',
    color: '#fda4af',
    glow: 'rgba(253, 164, 175, 0.58)',
    xPct: 86,
  },
];

export const FORTUNE_CRACKERS: FortuneCracker[] = [
  {
    id: 1,
    tag: 'Kejutan 01',
    prompt: 'Apa hal pertama yang Tomy doakan tepat jam 00:00 di 2027?',
    message:
      'Semoga Tuhan selalu menjaga langkahmu, memudahkan semua impianmu, dan mengizinkan kita menyapa tahun berikutnya di rumah yang sama.',
    voucher: 'Peluk hangat tanpa batas saat kita ketemu',
    moods: ['Aamiin paling kencang 🤲', 'Terharu banget 🥹'],
  },
  {
    id: 2,
    tag: 'Kejutan 02',
    prompt: 'Kebiasaan baru apa yang ingin Tomy jaga untuk Billa di 2027?',
    message:
      'Lebih sabar mendengar ceritamu, lebih cepat meminta maaf tanpa menunda, dan selalu memastikan kamu merasa dicintai setiap hari.',
    voucher: 'Dengerin curhat & manja prioritas 24/7',
    moods: ['Janji ya sayang 🫶', 'Seneng banget dengernya 💗'],
  },
  {
    id: 3,
    tag: 'Kejutan 03',
    prompt: 'Satu tiket spesial yang diam-diam terus aku tabung untuk 2027?',
    message:
      'Tiket perjalanan menuju Sulawesi Selatan dengan kesiapan terbaik untuk bertemu orang tuamu secara terhormat.',
    voucher: 'Kencan pertama pilihan bebas dari Billa',
    moods: ['Gas wujudkan di 2027 ✈️', 'Meleleh beneran 🫠'],
  },
  {
    id: 4,
    tag: 'Kejutan 04',
    prompt: 'Resolusi terbesarku tentang kita berdua di tahun baru ini?',
    message:
      'Bukan sekadar bertahan dari jarak, tapi membuktikan bahwa doa yang dijaga dengan sabar dan setia akan berakhir bahagia bersama.',
    voucher: 'Surat cinta & hadiah kejutan berikutnya',
    moods: ['Selamanya bareng 💍', 'Love you Tomy 🎆'],
  },
];

export const RESOLUTION_THEMES: ResolutionTheme[] = [
  {
    id: 'champagne',
    label: 'Emas 2027',
    bgClass: 'from-[#282012] via-[#1b2242] to-[#2e1c2f]',
    borderClass: 'border-[#f5cf73]/55',
    accentClass: 'text-[#f5cf73]',
    badgeHex: '#f5cf73',
  },
  {
    id: 'sky',
    label: 'Biru Tengah Malam',
    bgClass: 'from-[#102044] via-[#162952] to-[#2a1f45]',
    borderClass: 'border-[#7db8ff]/50',
    accentClass: 'text-[#93c5fd]',
    badgeHex: '#60a5fa',
  },
  {
    id: 'sakura',
    label: 'Mawar Emas',
    bgClass: 'from-[#331a2b] via-[#261c3d] to-[#2a2216]',
    borderClass: 'border-[#f29cb8]/50',
    accentClass: 'text-[#f9b4cb]',
    badgeHex: '#f29cb8',
  },
];

export const RESOLUTION_WORD_BANK = [
  'Di 2027',
  'Aku',
  'Zalzabila',
  'Memilih',
  'Tomy',
  'Bertumbuh',
  'Sabar',
  'Setia',
  'Kalahkan',
  'Jarak',
  'Wujudkan',
  'Pertemuan',
  'Menuju',
  'Halal',
  'Bahagia',
  'Selamanya',
  '🎆',
  '💗',
];

export const FINAL_LETTER_PARAGRAPHS: string[] = [
  'Untuk perempuan yang menjadi alasan terindahku mensyukuri perjalanan kemarin dan bersemangat menyambut tahun baru ini, Zalzabila Tahir.',
  'Sayangku... tarik napas pelan, nikmati cahaya kembang api yang sedang mekar di langit malam ini, dan biarkan setiap kalimat dalam surat ini memeluk hatimu erat-erat. Di malam pergantian waktu ini kita kembali berdiri di titik yang sama: meninggalkan lembaran tahun 2026 dengan sejuta cerita, dan membuka pintu tahun baru 2027 dengan doa serta harapan yang tetap menyala.',
  'HAPPY NEW YEAR 2027, SAYANGKU 🎆💗',
  'Sepanjang tahun 2026 yang baru saja berlalu, terima kasih karena sudah menjadi tempat pulang paling hangat di antara jauhnya jarak Jawa Tengah dan Sulawesi Selatan. Terima kasih untuk setiap tawa di sela obrolan malam, untuk kesabaranmu ketika rindu terasa begitu berat, dan untuk caramu selalu menguatkan aku di saat langkahku terasa ragu. Kamu tidak pernah tahu betapa besar arti suaramu dalam menjaga semangat hidupku setiap hari.',
  'Namun malam ini, di bawah kembang api tahun baru 2027, ada rasa bersalah dan sesak yang harus aku akui dengan jujur kepadamu. Maafkan aku ya sayang... maaf sejak September 2025 hingga hari ini aku masih belum bisa menemui kamu secara langsung. Rasanya begitu berat menyadari betapa banyak waktu telah berlalu, sementara tangan ini belum juga mampu menggenggam tanganmu tanpa terhalang layar.',
  'Dan maaf juga... sejak malam tahun baru kemarin aku belum bisa menemani kamu secara langsung, sampai malam tahun baru kali ini pun aku masih hanya bisa hadir lewat layar ponsel dan rangkaian kata di halaman ini. Aku tahu betapa kamu mungkin juga ingin merayakan detik pergantian tahun sambil menatap langit yang sama tepat di sampingku.',
  'Aku tidak pernah lupa wishlist kita pada pergantian tahun 2026 kemarin. Malam itu kita berdua menyimpan satu harapan paling besar yang sama: semoga di sepanjang tahun 2026 kita bisa bertemu secara langsung, menghapus rindu yang sudah lama menumpuk. Namun maafkan aku, sayang... sampai sekarang kalender sudah berganti menjadi 2027, aku tetap belum bisa memenuhi harapan itu untukmu. Hati kecilku benar-benar meminta maaf atas penantian panjang yang harus kamu jalani.',
  'Aku juga memohon maaf atas segala kekuranganku sepanjang tahun 2026. Maaf jika pernah ada salah paham yang membuat kita terdiam, jika pernah ada kalimatku yang kurang lembut, atau jika rasa takut kehilanganku kadang berubah menjadi sikap yang belum dewasa. Terima kasih karena meski aku masih penuh kekurangan dan pertemuan kita masih tertunda, kamu tetap memilih bertahan dan percaya kepadaku.',
  'Mari kita tinggalkan lelah, kecewa, dan air mata 2026 di belakang. Biarlah hanya pelajaran, ketulusan, kesabaran, dan doa yang kita bawa melangkah ke halaman baru. Di tahun 2027 ini, janjiku padamu semakin sederhana namun jauh lebih serius: aku tidak ingin lagi sekadar berangan-angan. Aku akan bekerja jauh lebih keras, menyiapkan diri dengan lebih matang, menjaga rezeki yang halal, dan terus menabung dengan penuh kesungguhan demi mewujudkan pertemuan kita.',
  'Aku ingin menyudahi kerinduan panjang sejak September 2025 ini dengan langkah yang nyata—bukan hanya sekadar singgah, tetapi datang menemui kedua orang tuamu dengan niat paling baik, meminta restu secara terhormat, dan menjadikanmu rumah seumur hidupku di hadapan saksi yang sah.',
  'Selamat Tahun Baru 2027, Zalzabila sayangku. Semoga tahun yang baru ini menjadi tahun yang lebih lembut untuk hatimu, dipenuhi kesehatan, kebahagiaan, kelapangan rezeki, dan ketenangan jiwa. Semoga wishlist terbesar kita yang sempat tertunda akhirnya dijawab indah oleh Tuhan di tahun 2027 ini—mempertemukan dua hati yang sudah begitu sabar saling menjaga.',
  'Terima kasih telah berjalan bersamaku melewati 2026 dengan segala kesabarannya. Mari kita jemput 2027 dengan cinta yang lebih kuat, lebih dewasa, lebih tulus, dan tidak pernah terpisahkan.',
  'Happy New Year 2027, my forever home. In every firework, every prayer, and every sunrise this year, I will always choose you—until distance finally turns into home.',
];
