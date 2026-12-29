// Şık görsel temaları — Mor tonları kesinlikle kullanılmaz
export const OPTION_THEMES = [
  {
    letter: 'A',
    name: 'Yılbaşı Kırmızısı',
    hex: '#EF4444',
    bgClass: 'bg-[#EF4444]',
    hoverClass: 'hover:bg-[#DC2626]',
    softBgClass: 'bg-[#EF4444]/15',
    borderClass: 'border-[#EF4444]/50',
    textClass: 'text-[#FCA5A5]',
    barClass: 'bg-[#EF4444]',
  },
  {
    letter: 'B',
    name: 'Zümrüt Yeşili',
    hex: '#22C55E',
    bgClass: 'bg-[#22C55E]',
    hoverClass: 'hover:bg-[#16A34A]',
    softBgClass: 'bg-[#22C55E]/15',
    borderClass: 'border-[#22C55E]/50',
    textClass: 'text-[#86EFAC]',
    barClass: 'bg-[#22C55E]',
  },
  {
    letter: 'C',
    name: 'Altın Sarısı',
    hex: '#F59E0B',
    bgClass: 'bg-[#F59E0B]',
    hoverClass: 'hover:bg-[#D97706]',
    softBgClass: 'bg-[#F59E0B]/15',
    borderClass: 'border-[#F59E0B]/50',
    textClass: 'text-[#FDE68A]',
    barClass: 'bg-[#F59E0B]',
  },
  {
    letter: 'D',
    name: 'Buz Mavisi',
    hex: '#0EA5E9',
    bgClass: 'bg-[#0EA5E9]',
    hoverClass: 'hover:bg-[#0284C7]',
    softBgClass: 'bg-[#0EA5E9]/15',
    borderClass: 'border-[#0EA5E9]/50',
    textClass: 'text-[#7DD3FC]',
    barClass: 'bg-[#0EA5E9]',
  },
];

export const QUESTION_CATEGORIES = [
  'Yılbaşı Kültürü',
  'Tarih',
  'Coğrafya',
  'Bilim & Teknoloji',
  'Kültür & Sanat',
  'Spor',
  'Dershane & Hocalar Özel',
];

export function getCategoryStyle(category) {
  switch (category) {
    case 'Yılbaşı Kültürü':
      return 'bg-[#EF4444]/15 text-[#FCA5A5] border-[#EF4444]/35';
    case 'Tarih':
      return 'bg-[#F59E0B]/15 text-[#FDE68A] border-[#F59E0B]/35';
    case 'Coğrafya':
      return 'bg-[#22C55E]/15 text-[#86EFAC] border-[#22C55E]/35';
    case 'Bilim & Teknoloji':
      return 'bg-[#0EA5E9]/15 text-[#7DD3FC] border-[#0EA5E9]/35';
    case 'Kültür & Sanat':
      return 'bg-orange-500/15 text-orange-200 border-orange-400/35';
    case 'Spor':
      return 'bg-teal-500/15 text-teal-200 border-teal-400/35';
    case 'Dershane & Hocalar Özel':
      return 'bg-[#F59E0B]/20 text-amber-200 border-[#F59E0B]/50';
    default:
      return 'bg-white/10 text-slate-200 border-white/20';
  }
}

export const DEFAULT_QUESTIONS = [
  {
    id: 'q_01',
    category: 'Yılbaşı Kültürü',
    text: "Gece yarısı saat 12'yi vururken her çan sesinde bir tane olmak üzere toplam 12 adet üzüm yeme geleneği hangi ülkeye aittir?",
    options: ['İtalya', 'İspanya', 'Portekiz', 'Yunanistan'],
    correctIndex: 1,
    duration: 15,
    explanation:
      'İspanya’da "Las doce uvas de la suerte" (12 şans üzümü) geleneği, yeni yılın 12 ayının bereketli geçmesi dileğiyle yapılır.',
    isCustom: false,
  },
  {
    id: 'q_02',
    category: 'Tarih',
    text: "Türkiye Cumhuriyeti'nde Miladi Takvim ve uluslararası saat sistemi hangi tarihten itibaren yürürlüğe girmiştir?",
    options: ['29 Ekim 1923', '1 Ocak 1926', '1 Kasım 1928', '23 Nisan 1920'],
    correctIndex: 1,
    duration: 15,
    explanation:
      '26 Aralık 1925’te kabul edilen kanunla birlikte 1 Ocak 1926 tarihinden itibaren Miladi Takvim resmen kullanılmaya başlandı.',
    isCustom: false,
  },
  {
    id: 'q_03',
    category: 'Bilim & Teknoloji',
    text: 'Periyodik tabloda "Au" simgesiyle gösterilen ve adını Latince "aurum" (parlayan şafak) kelimesinden alan element hangisidir?',
    options: ['Gümüş', 'Alüminyum', 'Altın', 'Argon'],
    correctIndex: 2,
    duration: 15,
    explanation:
      'Altının simgesi Au, Latince "aurum" kelimesinden gelir; gümüş ise "Ag" (argentum) simgesiyle gösterilir.',
    isCustom: false,
  },
  {
    id: 'q_04',
    category: 'Coğrafya',
    text: 'Dünya üzerinde yeni yıla ilk giren yerleşim yerlerinden biri olan ve Pasifik Okyanusu’nda bulunan ada ülkesi hangisidir?',
    options: ['Kiribati', 'İzlanda', 'Madagaskar', 'Maldivler'],
    correctIndex: 0,
    duration: 15,
    explanation:
      'Kiribati’ye bağlı Kiritimati Adası, UTC+14 saat dilimiyle yeni yılı dünyadaki diğer tüm bölgelerden önce karşılar.',
    isCustom: false,
  },
  {
    id: 'q_05',
    category: 'Kültür & Sanat',
    text: 'Ünlü "Yıldızlı Gece" (The Starry Night) tablosunu 1889 yılında hangi ressam yapmıştır?',
    options: ['Claude Monet', 'Pablo Picasso', 'Salvador Dalí', 'Vincent van Gogh'],
    correctIndex: 3,
    duration: 15,
    explanation:
      'Van Gogh bu ikonik başyapıtı Fransa’nın Saint-Rémy-de-Provence kasabasında bulunduğu dönemde resmetmiştir.',
    isCustom: false,
  },
  {
    id: 'q_06',
    category: 'Spor',
    text: 'Modern Olimpiyat Oyunları’nın sembolü olan iç içe geçmiş 5 halka neyi temsil eder?',
    options: [
      'İlk 5 olimpiyat şehrini',
      '5 temel spor branşını',
      'Dünyanın 5 kıtasını',
      '5 eski olimpiyat şampiyonunu',
    ],
    correctIndex: 2,
    duration: 15,
    explanation:
      'Mavi, sarı, siyah, yeşil ve kırmızı halkalar; Afrika, Amerika, Asya, Avrupa ve Okyanusya kıtalarının birliğini simgeler.',
    isCustom: false,
  },
  {
    id: 'q_07',
    category: 'Tarih',
    text: 'İnsanlık tarihinin bilinen en eski anıtsal tapınak kompleksi kabul edilen Göbeklitepe hangi ilimizdedir?',
    options: ['Mardin', 'Gaziantep', 'Şanlıurfa', 'Diyarbakır'],
    correctIndex: 2,
    duration: 15,
    explanation:
      'Şanlıurfa şehir merkezinin yaklaşık 18 km kuzeydoğusundaki Göbeklitepe, günümüzden yaklaşık 12.000 yıl öncesine tarihlenir.',
    isCustom: false,
  },
  {
    id: 'q_08',
    category: 'Bilim & Teknoloji',
    text: 'Güneş Sistemi’nde diğer gezegenlerin çoğunun tersine saat yönünde dönen ve en sıcak yüzeye sahip gezegen hangisidir?',
    options: ['Merkür', 'Venüs', 'Mars', 'Jüpiter'],
    correctIndex: 1,
    duration: 15,
    explanation:
      'Venüs, yoğun karbondioksit atmosferinin yarattığı sera etkisiyle Güneş’e daha yakın olan Merkür’den bile daha sıcaktır.',
    isCustom: false,
  },
  {
    id: 'q_09',
    category: 'Yılbaşı Kültürü',
    text: 'Kuzey Yarımküre’de yılın en uzun gecesinin yaşandığı ve ardından günlerin uzamaya başladığı kış gündönümü hangi tarihtedir?',
    options: ['21 Aralık', '31 Aralık', '21 Mart', '23 Eylül'],
    correctIndex: 0,
    duration: 15,
    explanation:
      '21 Aralık kış gündönümünde Kuzey Yarımküre en uzun geceyi yaşar; bu tarihten sonra gündüzler uzamaya başlar.',
    isCustom: false,
  },
  {
    id: 'q_10',
    category: 'Kültür & Sanat',
    text: 'Nobel Edebiyat Ödülü’nü kazanan ilk Türk yazar kimdir?',
    options: ['Yaşar Kemal', 'Orhan Pamuk', 'Aziz Nesin', 'Sabahattin Ali'],
    correctIndex: 1,
    duration: 15,
    explanation:
      'Orhan Pamuk, 2006 yılında Nobel Edebiyat Ödülü’ne layık görülerek bu ödülü kazanan ilk Türk yazar oldu.',
    isCustom: false,
  },
  {
    id: 'q_11',
    category: 'Coğrafya',
    text: 'Türkiye’nin yüzölçümü bakımından en büyük gölü hangisidir?',
    options: ['Tuz Gölü', 'Beyşehir Gölü', 'Eğirdir Gölü', 'Van Gölü'],
    correctIndex: 3,
    duration: 15,
    explanation:
      'Yaklaşık 3.713 km² yüzölçümüyle Van Gölü hem Türkiye’nin en büyük gölü hem de dünyanın en büyük sodalı gölüdür.',
    isCustom: false,
  },
  {
    id: 'q_12',
    category: 'Spor',
    text: 'Türkiye A Milli Kadın Voleybol Takımı (Filenin Sultanları), 2023 yılında finalde hangi ülkeyi yenerek Avrupa Şampiyonu olmuştur?',
    options: ['İtalya', 'Sırbistan', 'Polonya', 'Brezilya'],
    correctIndex: 1,
    duration: 15,
    explanation:
      'Filenin Sultanları, 3 Eylül 2023’te Brüksel’deki nefes kesen finalde Sırbistan’ı 3-2 mağlup ederek ilk kez Avrupa Şampiyonu oldu.',
    isCustom: false,
  },
  {
    id: 'q_13',
    category: 'Bilim & Teknoloji',
    text: 'Işık boşlukta saniyede yaklaşık kaç kilometre yol alır?',
    options: ['30.000 km', '150.000 km', '300.000 km', '1.000.000 km'],
    correctIndex: 2,
    duration: 15,
    explanation:
      'Işık hızı boşlukta saniyede tam 299.792 km’dir; Güneş’ten çıkan ışık Dünya’ya yaklaşık 8 dakika 20 saniyede ulaşır.',
    isCustom: false,
  },
  {
    id: 'q_14',
    category: 'Tarih',
    text: 'İstanbul’un Fethi sırasında Osmanlı gemilerinin karadan yürütülerek indirildiği doğal liman hangisidir?',
    options: ['Haliç', 'İzmit Körfezi', 'Saros Körfezi', 'Gemlik Körfezi'],
    correctIndex: 0,
    duration: 15,
    explanation:
      '1453’te Bizans’ın Haliç girişine çektiği zinciri aşmak için Osmanlı donanması kızaklarla karadan Haliç’e indirildi.',
    isCustom: false,
  },
  {
    id: 'q_15',
    category: 'Kültür & Sanat',
    text: 'Beethoven’ın 9. Senfonisi’nin final bölümünde yer alan ve Avrupa Birliği’nin resmi marşı olarak da kabul edilen koro eseri hangisidir?',
    options: ['Ay Işığı Sonatı', 'Neşeye Övgü (Ode to Joy)', 'Türk Marşı', 'Dört Mevsim'],
    correctIndex: 1,
    duration: 15,
    explanation:
      'Friedrich Schiller’in şiiri üzerine bestelenen "Neşeye Övgü", ilk kez 1824 yılında Viyana’da seslendirildi.',
    isCustom: false,
  },
  {
    id: 'q_16',
    category: 'Coğrafya',
    text: 'Dünyada iki kıtayı deniz altından raylı sistemle birleştiren ilk batırma tüp tünel projesi hangisidir?',
    options: ['Avrasya Tüneli', 'Manş Tüneli', 'Marmaray', 'Seikan Tüneli'],
    correctIndex: 2,
    duration: 15,
    explanation:
      '29 Ekim 2013’te açılan Marmaray, 60 metreye ulaşan derinliğiyle dünyanın en derin batırma tüp tüneli unvanına sahiptir.',
    isCustom: false,
  },
  {
    id: 'q_17',
    category: 'Bilim & Teknoloji',
    text: '2015 yılında DNA onarımı üzerine yaptığı çalışmalarla Nobel Kimya Ödülü’nü kazanan Türk bilim insanı kimdir?',
    options: ['Cahit Arf', 'Gazi Yaşargil', 'Oktay Sinanoğlu', 'Aziz Sancar'],
    correctIndex: 3,
    duration: 15,
    explanation:
      'Prof. Dr. Aziz Sancar, hücrelerin hasarlı DNA’yı nasıl onardığını haritalandıran çalışmalarıyla Nobel Kimya Ödülü’nü kazandı.',
    isCustom: false,
  },
  {
    id: 'q_18',
    category: 'Spor',
    text: 'Bir basketbol maçında serbest atış çizgisinden kazanılan her başarılı atış kaç puan değerindedir?',
    options: ['1 puan', '2 puan', '3 puan', '4 puan'],
    correctIndex: 0,
    duration: 15,
    explanation:
      'Serbest atışlar 1 puan, üç sayı çizgisinin içindeki saha içi isabetler 2 puan, çizginin dışındakiler 3 puan kazandırır.',
    isCustom: false,
  },
  {
    id: 'q_19',
    category: 'Yılbaşı Kültürü',
    text: 'New York’taki Times Meydanı’nda 1907 yılından beri her yılbaşı gecesi gece yarısına 60 saniye kala yapılan ikonik gelenek nedir?',
    options: [
      'Dev havai fişek kulesi yakmak',
      'Kristal yılbaşı topunu indirmek (Ball Drop)',
      '1000 adet dilek feneri uçurmak',
      'Özgürlük Heykeli’nin meşalesini değiştirmek',
    ],
    correctIndex: 1,
    duration: 15,
    explanation:
      'Times Square "Ball Drop" geleneği ilk kez 31 Aralık 1907 gecesi demir ve ahşaptan yapılmış ışıklı bir küreyle başladı.',
    isCustom: false,
  },
  {
    id: 'q_20',
    category: 'Tarih',
    text: '10 TL banknotunun arka yüzünde portresi bulunan ve "Arf Değişmezi" ile dünya matematik literatürüne adını yazdıran Türk matematikçi kimdir?',
    options: ['Ali Kuşçu', 'Cahit Arf', 'Ömer Hayyam', 'Kerim Erim'],
    correctIndex: 1,
    duration: 15,
    explanation:
      'Ord. Prof. Dr. Cahit Arf, cebir alanındaki çığır açıcı buluşlarıyla uluslararası matematik dünyasında saygın bir yere sahiptir.',
    isCustom: false,
  },
];

export function createDefaultQuestions() {
  return DEFAULT_QUESTIONS.map((q) => ({
    ...q,
    options: [...q.options],
  }));
}
