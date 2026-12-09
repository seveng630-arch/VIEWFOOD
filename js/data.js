/* ============================================================
   VIEWFOOD · data.js
   Locked menu (16 dishes), locked guest reviews (20), seating
   zones, craft notes, fisheries, FX rates, and every UI string
   in EN + ID. Nothing here is generated at runtime except prices.
   ============================================================ */

const VF = (function () {
  'use strict';

  /* ── Fixed FX (PRD §5) ─────────────────────────────────── */
  const FX = { AUD: 1, IDR: 10500, USD: 0.65 };
  const GST_RATE = 0.10;

  const CURRENCY_META = {
    AUD: { symbol: 'A$', locale: 'en-AU', decimals: 2, code: 'AUD' },
    IDR: { symbol: 'Rp', locale: 'id-ID', decimals: 0, code: 'IDR' },
    USD: { symbol: 'US$', locale: 'en-US', decimals: 2, code: 'USD' }
  };

  /* ── Categories ────────────────────────────────────────── */
  const CATEGORIES = [
    { id: 'all',       en: 'ALL MENU',          id_name: 'SEMUA MENU',         plate: 'raw',       count: 16 },
    { id: 'raw',       en: 'RAW BAR',           id_name: 'RAW BAR',            plate: 'raw',       count: 4 },
    { id: 'chilled',   en: 'CHILLED & CURED',   id_name: 'DINGIN & CURED',     plate: 'chilled',   count: 4 },
    { id: 'hearth',    en: 'WOOD-FIRED HEARTH', id_name: 'TUNGKU KAYU BAKAR',  plate: 'hearth',    count: 4 },
    { id: 'shellfish', en: 'COASTAL SHELLFISH', id_name: 'KERANG PESISIR',     plate: 'shellfish', count: 4 }
  ];

  const PLATE_STUDIES = {
    raw: {
      img: './assets/menu/plate-study-raw.jpg',
      en: { cat: 'RAW BAR', caption: 'Hand-dived Abrolhos scallop, finger lime, macadamia oil.' },
      id: { cat: 'RAW BAR', caption: 'Kerang kampak Abrolhos selam tangan, jeruk jari, minyak macadamia.' }
    },
    chilled: {
      img: './assets/menu/plate-study-chilled.jpg',
      en: { cat: 'CHILLED & CURED', caption: 'Kelp-cured snapper ribbons and buttermilk whey.' },
      id: { cat: 'DINGIN & CURED', caption: 'Pita kakap marinasi kombu dan whey buttermilk.' }
    },
    hearth: {
      img: './assets/menu/plate-study-hearth.jpg',
      en: { cat: 'WOOD-FIRED HEARTH', caption: 'Whatever the jarrah coals finish first.' },
      id: { cat: 'TUNGKU KAYU BAKAR', caption: 'Apa pun yang selesai lebih dulu di bara jarrah.' }
    },
    shellfish: {
      img: './assets/menu/plate-study-shellfish.jpg',
      en: { cat: 'COASTAL SHELLFISH', caption: 'Mussels, pipis, oysters on crushed ice.' },
      id: { cat: 'KERANG PESISIR', caption: 'Kerang, pipis, tiram di atas es serut.' }
    }
  };

  /* ── Allergen key (order fixed for the matrix) ─────────── */
  const ALLERGENS = [
    { key: 'gluten',     en: 'GLUTEN',       id_name: 'GLUTEN' },
    { key: 'crustacean', en: 'CRUSTACEAN',   id_name: 'KRUSTASEA' },
    { key: 'mollusc',    en: 'MOLLUSC',      id_name: 'MOLUSKA' },
    { key: 'fish',       en: 'FISH',         id_name: 'IKAN' },
    { key: 'dairy',      en: 'DAIRY',        id_name: 'SUSU' },
    { key: 'egg',        en: 'EGG',          id_name: 'TELUR' },
    { key: 'treenut',    en: 'TREE NUT',     id_name: 'KACANG POHON' },
    { key: 'soy',        en: 'SOY',          id_name: 'KEDELAI' }
  ];

  /* ==========================================================
     LOCKED MENU — PRD §5, verbatim. Do not add or re-word.
     Provenance and pairing notes are the only authored fields.
     ========================================================== */
  const DISHES = [
    {
      code: 'VF-01', cat: 'raw', price: 28, kcal: '145 kcal', tags: ['RAW', 'GF', 'SIGNATURE'],
      en: {
        title: 'Abrolhos Island Scallop Crudo',
        desc: 'Hand-dived raw scallop slices, native finger lime pearls, cold-pressed macadamia oil, flaky sea salt.',
        origin: 'Abrolhos Islands, 60 km west of Geraldton. Two dive crews work the coral reef in eight to fourteen metres; the shells come up iced and are landed at Geraldton the same afternoon.',
        pairing: 'Unwooded Swan Valley chenin, cellar cold. The wine\'s natural salt line runs beside the macadamia oil rather than over it.'
      },
      id: {
        title: 'Crudo Kerang Kampak Pulau Abrolhos',
        desc: 'Irisan kerang kampak mentah hasil selam tangan, mutiara jeruk jari asli, minyak macadamia, garam laut.',
        origin: 'Kepulauan Abrolhos, 60 km barat Geraldton. Dua tim penyelam bekerja di terumbu karang kedalaman delapan sampai empat belas meter; kerang naik dalam es dan didaratkan di Geraldton sore hari yang sama.',
        pairing: 'Chenin Swan Valley tanpa oak, disajikan dingin. Rasa asin alami anggur ini berjalan sejajar dengan minyak macadamia.'
      },
      allergens: ['mollusc', 'treenut']
    },
    {
      code: 'VF-02', cat: 'raw', price: 29, kcal: '190 kcal', tags: ['RAW', 'DF'],
      en: {
        title: 'Rottnest Yellowtail Kingfish',
        desc: 'Line-caught kingfish sashimi, white soy verjus, shaved coastal fennel, pickled sea blite.',
        origin: 'Rottnest Island shelf, landed at Fremantle Fishing Boat Harbour. Hook-and-line only, no nets, and each fish is bled at sea within the hour.',
        pairing: 'A young riesling from the Porongurups. Acidity meets the white soy verjus, and the fennel keeps the finish clean.'
      },
      id: {
        title: 'Ikan Kingfish Ekor Kuning Rottnest',
        desc: 'Sashimi kingfish pancingan, verjus kedelai putih, irisan adas pesisir, acar rumput laut.',
        origin: 'Landas Pulau Rottnest, didaratkan di Pelabuhan Perahu Ikan Fremantle. Hanya pancing dan tali, tanpa jaring, dan setiap ikan dikeluarkan darahnya di laut dalam satu jam.',
        pairing: 'Riesling muda dari Porongurups. Keasamannya berpadu dengan verjus kedelai putih, dan adas menjaga akhir rasa tetap bersih.'
      },
      allergens: ['fish', 'soy']
    },
    {
      code: 'VF-03', cat: 'raw', price: 32, kcal: '175 kcal', tags: ['RAW', 'GF'],
      en: {
        title: 'Shark Bay Blue Swimmer Crab',
        desc: 'Chilled hand-picked crab meat, green apple dashi jelly, Meyer lemon oil, wild samphire.',
        origin: 'Shark Bay, some 800 km north along the coast. Blue swimmers come in on day boats during the winter run and are picked by hand the morning they are served.',
        pairing: 'Chablis, or the house kombucha if you are not drinking. Both give a mineral edge that suits the green apple jelly.'
      },
      id: {
        title: 'Kepiting Rajungan Biru Shark Bay',
        desc: 'Daging kepiting kupas dingin, jeli dashi apel hijau, minyak lemon Meyer, samphire liar.',
        origin: 'Shark Bay, sekitar 800 km ke utara menyusuri pesisir. Rajungan biru datang dengan perahu harian pada musim dingin dan dikupas dengan tangan pada pagi hari penyajian.',
        pairing: 'Chablis, atau kombucha rumahan bila tidak mengonsumsi alkohol. Keduanya memberi sentuhan mineral yang cocok dengan jeli apel hijau.'
      },
      allergens: ['crustacean']
    },
    {
      code: 'VF-04', cat: 'raw', price: 34, kcal: '230 kcal', tags: ['RAW', 'GF', 'SIGNATURE'],
      en: {
        title: 'Southern Bluefin Tuna Tartare',
        desc: 'Albany belly tuna, smoked bone-marrow emulsion, crispy saltbush leaf, cured egg yolk.',
        origin: 'Albany, on the south coast. Southern bluefin taken under a quota that has run below half the allowable catch for six seasons. Only the belly cuts come here.',
        pairing: 'A light red served cold — pinot noir from Denmark, WA. The bone marrow wants tannin; the tuna does not want weight.'
      },
      id: {
        title: 'Tartare Tuna Sirip Biru Selatan',
        desc: 'Perut tuna Albany, emulsi sumsum asap, daun saltbush renyah, kuning telur asin.',
        origin: 'Albany, di pesisir selatan. Tuna sirip biru selatan ditangkap di bawah kuota yang selama enam musim berjalan di bawah setengah tangkapan yang diizinkan. Hanya bagian perut yang datang ke sini.',
        pairing: 'Anggur merah ringan disajikan dingin — pinot noir dari Denmark, Australia Barat. Sumsum membutuhkan tanin; tuna tidak butuh bobot berat.'
      },
      allergens: ['fish', 'egg']
    },
    {
      code: 'VF-05', cat: 'chilled', price: 31, kcal: '210 kcal', tags: ['GF', 'DF'],
      en: {
        title: 'Kombu-Cured Goldband Snapper',
        desc: 'Tasmanian kelp-cured snapper ribbons, fermented gooseberry broth, charred leek oil.',
        origin: 'Goldband snapper from the Kimberley, cured forty minutes in Tasmanian kombu, then sliced to order. The gooseberry broth is fermented in-house for three weeks.',
        pairing: 'A skin-contact white from Margaret River. The texture matches the cured fish; the ferment in the broth meets the wine\'s own.'
      },
      id: {
        title: 'Kakap Emas Marinasi Kombu',
        desc: 'Pita ikan kakap marinasi rumput laut Tasmania, kaldu gooseberry fermentasi, minyak daun bawang bakar.',
        origin: 'Kakap emas dari Kimberley, dimarinasi empat puluh menit dalam kombu Tasmania, lalu diiris sesuai pesanan. Kaldu gooseberry difermentasi di dapur selama tiga minggu.',
        pairing: 'Anggur putih kontak kulit dari Margaret River. Teksturnya sepadan dengan ikan marinasi; fermentasi kaldu bertemu fermentasi anggurnya.'
      },
      allergens: ['fish']
    },
    {
      code: 'VF-06', cat: 'chilled', price: 24, kcal: '320 kcal', tags: ['SIGNATURE'],
      en: {
        title: 'Cured Fremantle Sardine Toast',
        desc: 'House-cured silver sardines, cultured sea-salt butter, pickled shallots, grilled sourdough.',
        origin: 'Sardines landed at Fremantle Fishing Boat Harbour, cured in-house for six hours in a salt-and-sugar ratio we do not change. The sourdough is baked two doors down on Marine Terrace.',
        pairing: 'Dry vermouth over ice, or a pale rosé. The butter and the cured oil want something dry and cold, not sweet.'
      },
      id: {
        title: 'Roti Panggang Sarden Marinasi Fremantle',
        desc: 'Sarden perak marinasi dapur, mentega garam laut, acar bawang merah, roti sourdough panggang.',
        origin: 'Sarden didaratkan di Pelabuhan Perahu Ikan Fremantle, dimarinasi di dapur selama enam jam dengan rasio garam dan gula yang tidak kami ubah. Sourdough dipanggang dua pintu dari sini di Marine Terrace.',
        pairing: 'Vermouth kering di atas es, atau rosé pucat. Mentega dan minyak marinasi membutuhkan sesuatu yang kering dan dingin, bukan manis.'
      },
      allergens: ['fish', 'gluten', 'dairy']
    },
    {
      code: 'VF-07', cat: 'chilled', price: 30, kcal: '265 kcal', tags: ['GF'],
      en: {
        title: 'Cold-Smoked Ocean Trout',
        desc: 'Jarrah-smoked trout fillet, buttermilk whey dressing, trout roe, shaved radish.',
        origin: 'Ocean trout farmed in the Great Southern, cold-smoked over jarrah sawdust at 24°C for nine hours. The roe is from the same fish.',
        pairing: 'Blanc de blancs sparkling. The whey dressing is acidic enough that anything with residual sugar will read flat beside it.'
      },
      id: {
        title: 'Trout Samudra Asap Dingin',
        desc: 'Fillet trout asap kayu jarrah, saus whey buttermilk, telur ikan trout, irisan lobak.',
        origin: 'Trout samudra dibudidayakan di Great Southern, diasap dingin di atas serbuk kayu jarrah pada 24°C selama sembilan jam. Telur ikannya berasal dari ikan yang sama.',
        pairing: 'Sampanye blanc de blancs. Saus whey cukup asam, sehingga anggur dengan sisa gula akan terasa datar di sampingnya.'
      },
      allergens: ['fish', 'dairy']
    },
    {
      code: 'VF-08', cat: 'chilled', price: 33, kcal: '220 kcal', tags: ['GF', 'DF'],
      en: {
        title: 'Poached Exmouth Tiger Prawns',
        desc: 'Chilled wild tiger prawns, roasted garlic aioli, desert lime kosho, sea lettuce dust.',
        origin: 'Exmouth Gulf, trawled at night and landed before dawn. Poached in salted water for ninety seconds, then iced hard so the shell stays tight.',
        pairing: 'A dry Australian riesling or the house pét-nat. The desert lime kosho is a citrus ferment, so it wants lift, not oak.'
      },
      id: {
        title: 'Udang Windu Exmouth Rebus Dingin',
        desc: 'Udang windu liar rebus dingin, aioli bawang putih panggang, kosho jeruk gurun, bubuk selada laut.',
        origin: 'Teluk Exmouth, ditangkap malam hari dan didaratkan sebelum fajar. Direbus dalam air garam selama sembilan puluh detik, lalu didinginkan cepat agar cangkang tetap rekat.',
        pairing: 'Riesling Australia kering atau pét-nat rumahan. Kosho jeruk gurun adalah fermentasi sitrus, jadi ia butuh kesegaran, bukan oak.'
      },
      allergens: ['crustacean', 'egg']
    },
    {
      code: 'VF-09', cat: 'hearth', price: 38, kcal: '310 kcal', tags: ['GF', 'SIGNATURE'],
      en: {
        title: 'Charred Fremantle Octopus',
        desc: 'Ember-grilled local octopus tentacle, smoked kelp glaze, whipped white bean, native pepperberry.',
        origin: 'Fremantle reef, pot-caught by a single fisherman who has worked this stretch of water for nineteen years. Braised four hours, then grilled over jarrah embers to order.',
        pairing: 'Grenache from the Swan Valley, served cool. The pepperberry is a native spice with real heat; grenache carries it without competing.'
      },
      id: {
        title: 'Gurita Fremantle Panggang Kayu',
        desc: 'Tentakel gurita lokal panggang bara, glasir rumput laut asap, krim kacang putih, lada asli Australia.',
        origin: 'Terumbu Fremantle, ditangkap dengan bubu oleh satu nelayan yang telah bekerja di perairan ini selama sembilan belas tahun. Direbus empat jam, lalu dipanggang di atas bara jarrah sesuai pesanan.',
        pairing: 'Grenache Swan Valley, disajikan sejuk. Lada asli Australia punya panas sesungguhnya; grenache menyeimbangkannya tanpa bersaing.'
      },
      allergens: ['mollusc']
    },
    {
      code: 'VF-10', cat: 'hearth', price: 46, kcal: '420 kcal', tags: ['GF', 'SIGNATURE'],
      en: {
        title: 'Jarrah-Grilled Dhufish Collar',
        desc: 'Wood-roasted WA dhufish, burnt brown butter, caper leaf, roasted coastal lemon.',
        origin: 'Dhufish from the Perth Canyon, a deep-water species that cannot be line-fished quickly and is never taken in volume. The collar is the richest cut and goes to the hearth first.',
        pairing: 'Chardonnay from Margaret River, lightly wooded. Brown butter and roasted lemon need weight on the other side of the glass.'
      },
      id: {
        title: 'Rahang Ikan Dhufish Bakar Kayu Jarrah',
        desc: 'Ikan dhufish Australia Barat panggang kayu, mentega cokelat bakar, daun caper, lemon pesisir panggang.',
        origin: 'Dhufish dari Perth Canyon, spesies laut dalam yang tidak bisa dipancing cepat dan tidak pernah diambil dalam jumlah besar. Rahang adalah potongan terkaya dan pertama masuk tungku.',
        pairing: 'Chardonnay Margaret River dengan sedikit oak. Mentega cokelat dan lemon panggang membutuhkan bobot sepadan di sisi lain gelas.'
      },
      allergens: ['fish', 'dairy']
    },
    {
      code: 'VF-11', cat: 'hearth', price: 54, kcal: '460 kcal', tags: ['GF'],
      en: {
        title: 'Hearth-Roasted Patagonian Toothfish',
        desc: 'Caramelized miso-kelp toothfish, braised sea spinach, dashi-infused mussel foam.',
        origin: 'Toothfish from the Heard Island and McDonald Islands fishery, fully certified by the Marine Stewardship Council. Arrives frozen at sea; roasted from a cold start at the hearth.',
        pairing: 'A mature white Burgundy, or a full-bodied amontillado. The miso-kelp crust asks for something dry and deep.'
      },
      id: {
        title: 'Toothfish Patagonian Panggang Tungku',
        desc: 'Toothfish karamel miso-kelp, bayam laut rebus lembut, busa kerang kaldu dashi.',
        origin: 'Toothfish dari perikanan Pulau Heard dan Kepulauan McDonald, tersertifikasi penuh Marine Stewardship Council. Tiba beku di laut; dipanggang dari kondisi dingin di tungku.',
        pairing: 'Burgundy putih matang, atau amontillado berbadan penuh. Lapisan miso-kelp menuntut sesuatu yang kering dan dalam.'
      },
      allergens: ['fish', 'soy', 'mollusc']
    },
    {
      code: 'VF-12', cat: 'hearth', price: 68, kcal: '490 kcal', tags: ['GF', 'SIGNATURE'],
      en: {
        title: 'Smoked Geraldton Wax Crayfish',
        desc: 'Split half crayfish over glowing jarrah coals, native waxflower butter, charred asparagus.',
        origin: 'Western rock lobster from the Abrolhos, taken from the state\'s oldest managed fishery. Split live, brushed with waxflower butter, finished over coals in six minutes.',
        pairing: 'Vintage blanc de blancs or a dry amontillado. The waxflower butter is resinous; the wine needs acidity to cut through it.'
      },
      id: {
        title: 'Lobster Air Laut Asap Daun Geraldton',
        desc: 'Belahan lobster di atas bara kayu jarrah, mentega bunga waxflower, asparagus bakar.',
        origin: 'Lobster batu Australia Barat dari Abrolhos, berasal dari perikanan terkelola tertua di negara bagian ini. Dibelah hidup, diolesi mentega bunga waxflower, diselesaikan di atas bara dalam enam menit.',
        pairing: 'Blanc de blancs vintage atau amontillado kering. Mentega bunga waxflower beraroma resin; anggurnya butuh keasaman untuk memotongnya.'
      },
      allergens: ['crustacean', 'dairy']
    },
    {
      code: 'VF-13', cat: 'shellfish', price: 30, kcal: '110 kcal', tags: ['RAW', 'GF', 'DF'],
      en: {
        title: 'Albany Rock Oysters (Half Dozen)',
        desc: 'Freshly shucked Pacific rock oysters on crushed ice, native desert lime mignonette.',
        origin: 'Oyster leases in Oyster Harbour, Albany. Harvested weekly, shucked to order at the raw counter. The mignonette uses desert lime, a native citrus with a sharper edge than lemon.',
        pairing: 'Muscadet sur lie, or the house black tea kombucha. Both are lean and saline; anything rounder flattens the oyster.'
      },
      id: {
        title: 'Tiram Batu Albany (Setengah Lusin)',
        desc: 'Tiram batu segar di atas es serut, saus mignonette jeruk gurun asli.',
        origin: 'Lahan tiram di Oyster Harbour, Albany. Dipanen setiap minggu, dikupas sesuai pesanan di meja bar. Saus mignonette memakai jeruk gurun, sitrus asli dengan ketajaman lebih dari lemon.',
        pairing: 'Muscadet sur lie, atau kombucha teh hitam rumahan. Keduanya ramping dan berasa laut; apa pun yang lebih bulat akan meratakan tiram.'
      },
      allergens: ['mollusc']
    },
    {
      code: 'VF-14', cat: 'shellfish', price: 34, kcal: '380 kcal', tags: ['DF'],
      en: {
        title: 'Kinkawooka Blue Mussels',
        desc: 'Steamed black-lip mussels, dry Margaret River Semillon, wild fennel, charred crust.',
        origin: 'Kinkawooka leases at Port Lincoln, South Australia — the closest farm of this quality to Fremantle. Steamed to order in dry Semillon; the crust is the same sourdough as the sardine toast.',
        pairing: 'The dry Semillon used in the pot, by the glass. Cooking wine and drinking wine as one thing is the point.'
      },
      id: {
        title: 'Kerang Biru Kinkawooka',
        desc: 'Kerang hitam kukus, anggur putih kering Margaret River, adas liar, roti bakar.',
        origin: 'Lahan Kinkawooka di Port Lincoln, Australia Selatan — tambak terdekat dengan kualitas ini dari Fremantle. Dikukus sesuai pesanan dalam Semillon kering; rotinya adalah sourdough yang sama dengan roti sarden.',
        pairing: 'Semillon kering yang dipakai di panci, per gelas. Menyatukan anggur masak dan anggur minum adalah intinya.'
      },
      allergens: ['mollusc', 'gluten', 'dairy']
    },
    {
      code: 'VF-15', cat: 'shellfish', price: 42, kcal: '440 kcal', tags: ['SIGNATURE'],
      en: {
        title: 'Goolwa Pipis & Sea Urchin',
        desc: 'Wok-tossed pipis, Tasmanian sea urchin butter, fermented chili, hand-cut seaweed noodles.',
        origin: 'Goolwa cockles from the Coorong, South Australia, and sea urchin from the Tasmania east coast. Pipis are purged for twelve hours before service; the noodles are cut by hand each morning.',
        pairing: 'Dry sake, warm. The fermented chili and urchin butter both want a savoury, slightly warm counterpart rather than a cold white.'
      },
      id: {
        title: 'Kerang Pipis Goolwa & Bulu Babi',
        desc: 'Kerang pipis tumis cepat, mentega bulu babi Tasmania, cabai fermentasi, mi rumput laut.',
        origin: 'Kerang Goolwa dari Coorong, Australia Selatan, dan bulu babi dari pesisir timur Tasmania. Pipis dibersihkan selama dua belas jam sebelum disajikan; mi dipotong tangan setiap pagi.',
        pairing: 'Sake kering, hangat. Cabai fermentasi dan mentega bulu babi keduanya menginginkan pasangan gurih yang sedikit hangat, bukan putih dingin.'
      },
      allergens: ['mollusc', 'dairy']
    },
    {
      code: 'VF-16', cat: 'shellfish', price: 44, kcal: '350 kcal', tags: ['GF', 'DF'],
      en: {
        title: 'Grilled Skull Island King Prawns',
        desc: 'Wild-caught giant tiger prawns, smoked paprika shell oil, finger lime & herb dressing.',
        origin: 'Skull Island in the Bonaparte Gulf, north of the Kimberley. Wild-caught by trawler during the dry season only. Shells are reserved and pressed for the smoked paprika oil.',
        pairing: 'A chilled light red — grenache or cinsault. The shell oil is smoky and slightly bitter; the wine should be cold and low in tannin.'
      },
      id: {
        title: 'Udang Raja Pulau Skull Bakar',
        desc: 'Udang raja liar ukuran besar, minyak cangkang paprika asap, saus jeruk jari dan herba pesisir.',
        origin: 'Pulau Skull di Teluk Bonaparte, utara Kimberley. Ditangkap liar dengan kapal pukat hanya pada musim kering. Cangkangnya disisihkan dan diperas untuk minyak paprika asap.',
        pairing: 'Anggur merah ringan yang didinginkan — grenache atau cinsault. Minyak cangkang berasap dan sedikit pahit; anggurnya harus dingin dan rendah tanin.'
      },
      allergens: ['crustacean']
    }
  ];

  /* ==========================================================
     LOCKED REVIEWS — PRD §6, verbatim. Twenty entries.
     ========================================================== */
  const REVIEWS = [
    { code: 'REV-01', name: 'Lachlan Mercer', city: 'Perth, Australia', dish: 'Abrolhos Island Scallop Crudo',
      en: 'Cleanest raw bar in Western Australia. The finger lime pearls cut through the sweet scallop with surgical precision.',
      id: 'Raw bar paling bersih di Australia Barat. Mutiara jeruk jarinya menyeimbangkan rasa manis kerang kampak dengan sangat presisi.' },
    { code: 'REV-02', name: 'Hannah Lindqvist', city: 'Stockholm, Sweden', dish: 'Jarrah-Grilled Dhufish Collar',
      en: 'Quiet coastal architecture paired with wood-fired restraint. The dhufish collar had smoky depth without masking the fish.',
      id: 'Arsitektur pesisir yang tenang berpadu dengan teknik bakar kayu yang terkendali. Rahang ikan dhufish terasa berasap tanpa menutupi rasa asli ikannya.' },
    { code: 'REV-03', name: 'Kenji Takahashi', city: 'Tokyo, Japan', dish: 'Rottnest Yellowtail Kingfish',
      en: 'Knife work at the limestone raw counter rivals top ginza counters, yet feels unmistakably rooted in Fremantle Harbour.',
      id: 'Teknik potongan pisau di meja bar batu kapur ini menyaingi konter terbaik di Ginza, namun tetap berakar kuat pada pesisir Fremantle.' },
    { code: 'REV-04', name: 'Claire Beaumont', city: 'Melbourne, Australia', dish: 'Charred Fremantle Octopus',
      en: 'Tender octopus over jarrah embers with zero heaviness. Sitting by the horizon window at dusk was unforgettable.',
      id: 'Gurita panggang bara kayu jarrah yang empuk tanpa terasa berat. Duduk di meja jendela menghadap cakrawala saat senja benar-benar berkesan.' },
    { code: 'REV-05', name: 'Matteo Conti', city: 'Milan, Italy', dish: 'Goolwa Pipis & Sea Urchin',
      en: 'The Tasmanian sea urchin butter emulsified with hand-cut seaweed noodles is pure coastal elegance.',
      id: 'Mentega bulu babi Tasmania yang menyatu dengan mi rumput laut buatan tangan menghadirkan keanggunan pesisir yang murni.' },
    { code: 'REV-06', name: 'Nadia Pranata', city: 'Jakarta, Indonesia', dish: 'Smoked Geraldton Wax Crayfish',
      en: 'Every detail from the bespoke reservation pass to the smoked crayfish butter felt calm, unhurried, and world-class.',
      id: 'Setiap detail mulai dari kartu pas reservasi hingga mentega lobster asapnya terasa tenang, tidak terburu-buru, dan berkelas dunia.' },
    { code: 'REV-07', name: 'Alistair Finch', city: 'London, United Kingdom', dish: 'Albany Rock Oysters',
      en: 'Briny Albany oysters served on crushed ice with desert lime mignonette—sharp, mineral, and deeply refreshing.',
      id: 'Tiram batu Albany yang segar di atas es serut dengan saus mignonette jeruk gurun—tajam, bermineral, dan sangat menyegarkan.' },
    { code: 'REV-08', name: 'Seo-yeon Park', city: 'Seoul, South Korea', dish: 'Kombu-Cured Goldband Snapper',
      en: 'The fermented gooseberry broth poured tableside lifted the kelp-cured snapper into something extraordinary.',
      id: 'Kaldu gooseberry fermentasi yang dituangkan di meja mengangkat ikan kakap marinasi kombu ke level yang luar biasa.' },
    { code: 'REV-09', name: 'David & Eleanor Vance', city: 'Sydney, Australia', dish: 'Jarrah Communal Room',
      en: 'Booked the Jarrah Communal Room for ten guests. Seamless pre-order pacing and zero noise clutter.',
      id: 'Memesan Jarrah Communal Room untuk sepuluh tamu. Alur penyajian pre-order sangat mulus dan suasananya tenang.' },
    { code: 'REV-10', name: 'Lukas Meyer', city: 'Zurich, Switzerland', dish: 'Southern Bluefin Tuna Tartare',
      en: 'Crispy saltbush leaves with cured egg yolk and Albany tuna belly—textural contrast executed to perfection.',
      id: 'Daun saltbush renyah dengan kuning telur asin dan perut tuna Albany—kontras tekstur yang dieksekusi dengan sempurna.' },
    { code: 'REV-11', name: 'Chloe Tremblay', city: 'Montreal, Canada', dish: 'Cold-Smoked Ocean Trout',
      en: 'Subtle jarrah wood smoke and tangy buttermilk whey dressing made the ocean trout shine effortlessly.',
      id: 'Asap kayu jarrah yang halus dan saus whey buttermilk segar membuat ikan trout samudra terasa begitu istimewa.' },
    { code: 'REV-12', name: 'Raka Wijaya', city: 'Surabaya, Indonesia', dish: 'Grilled Skull Island King Prawns',
      en: 'The smoked paprika shell oil on the wild king prawns was extraordinary, and WhatsApp confirmation took seconds.',
      id: 'Minyak cangkang paprika asap pada udang raja liarnya luar biasa, dan konfirmasi reservasi lewat WhatsApp hanya butuh hitungan detik.' },
    { code: 'REV-13', name: 'Freja Holm', city: 'Copenhagen, Denmark', dish: 'Cured Fremantle Sardine Toast',
      en: 'Nordic discipline meets Indian Ocean produce. Simple sourdough, cultured sea-salt butter, and silver sardines.',
      id: 'Disiplin Nordik bertemu hasil laut Samudra Hindia. Sourdough sederhana, mentega garam laut, dan sarden perak segar.' },
    { code: 'REV-14', name: 'Marcus Sterling', city: 'New York, United States', dish: 'Hearth-Roasted Patagonian Toothfish',
      en: 'Caramelized miso-kelp crust with airy mussel foam—easily the standout seafood dinner of our Australian trip.',
      id: 'Lapisan karamel miso-kelp dengan busa kerang yang ringan—makan malam hidangan laut terbaik selama perjalanan kami di Australia.' },
    { code: 'REV-15', name: 'Mei-Ling Tan', city: 'Singapore', dish: 'Shark Bay Blue Swimmer Crab',
      en: 'Delicate hand-picked crab with green apple dashi jelly. Refreshing, light, and impeccably plated.',
      id: 'Daging kepiting kupas lembut dengan jeli dashi apel hijau. Menyegarkan, ringan, dan disajikan dengan sangat rapi.' },
    { code: 'REV-16', name: "Liam O'Connor", city: 'Dublin, Ireland', dish: 'Kinkawooka Blue Mussels',
      en: 'Steamed in dry Margaret River Semillon with wild fennel—we mopped up every last drop with the charred crust.',
      id: 'Dikukus dalam anggur putih Margaret River dengan adas liar—kami menghabiskan setiap tetes kuahnya dengan roti panggang.' },
    { code: 'REV-17', name: 'Sofia Alvarez', city: 'Madrid, Spain', dish: 'Poached Exmouth Tiger Prawns',
      en: 'Sweet wild Exmouth prawns paired with desert lime kosho gave a bright citrus heat that lingered beautifully.',
      id: 'Udang windu liar Exmouth yang manis berpadu dengan kosho jeruk gurun memberikan sensasi pedas sitrus yang elegan.' },
    { code: 'REV-18', name: 'Taro Watanabe', city: 'Osaka, Japan', dish: 'Abrolhos Island Scallop Crudo',
      en: 'Minimalist space, acoustic calm, and hyper-fresh Western Australian shellfish treated with genuine respect.',
      id: 'Ruang minimalis, ketenangan akustik, dan kerang segar Australia Barat yang diolah dengan penuh penghormatan.' },
    { code: 'REV-19', name: 'Grace Holloway', city: 'Auckland, New Zealand', dish: 'Window Horizon Table',
      en: 'Watching the Indian Ocean swell from Table A while tasting four courses from the raw bar felt like a private sanctuary.',
      id: 'Menyaksikan ombak Samudra Hindia dari Meja A sambil mencicipi empat hidangan raw bar terasa seperti suaka pribadi.' },
    { code: 'REV-20', name: 'Henrik Lindholm', city: 'Munich, Germany', dish: 'Charred Fremantle Octopus',
      en: 'Zero pretension, razor-sharp editorial menu book, and honest coastal cooking from start to finish.',
      id: 'Tanpa kepura-puraan, buku menu editorial yang tajam, dan masakan pesisir yang jujur dari awal hingga akhir.' }
  ];

  /* ── Seating zones ─────────────────────────────────────── */
  const ZONES = [
    {
      letter: 'A', slug: 'window', img: './assets/spaces/space-window-table.jpg',
      min: 2, max: 4,
      status: 'open', slots: 3,
      en: {
        name: 'Window Horizon Table',
        capacity: '2–4 GUESTS',
        desc: 'A four-seat table hard against the western glass, level with the low-water line. Dinner here gets the whole sunset; lunch gets the glare and the boats coming back in.',
        status: 'THREE TABLES AVAILABLE',
        pick: 'SELECT ZONE A'
      },
      id: {
        name: 'Meja Cakrawala Jendela',
        capacity: '2–4 TAMU',
        desc: 'Meja empat kursi menempel pada kaca barat, sejajar garis air surut. Makan malam di sini mendapat seluruh matahari terbenam; makan siang mendapat silau dan perahu yang kembali.',
        status: 'TIGA MEJA TERSEDIA',
        pick: 'PILIH ZONA A'
      }
    },
    {
      letter: 'B', slug: 'counter', img: './assets/spaces/space-raw-counter.jpg',
      min: 1, max: 2,
      status: 'limited', slots: 1,
      en: {
        name: 'Limestone Raw Counter',
        capacity: '1–2 GUESTS',
        desc: 'The marble counter itself, eight stools long. Everything is shucked, sliced and handed to you across it. Walk-ins are taken here and nowhere else.',
        status: 'ONE PAIR OF SEATS LEFT',
        pick: 'SELECT ZONE B'
      },
      id: {
        name: 'Meja Bar Batu Kapur',
        capacity: '1–2 TAMU',
        desc: 'Meja marmer itu sendiri, sepanjang delapan kursi. Semua dikupas, diiris, dan diserahkan kepada Anda di atasnya. Tamu tanpa reservasi hanya diterima di sini.',
        status: 'TERSISA SATU PASANG KURSI',
        pick: 'PILIH ZONA B'
      }
    },
    {
      letter: 'C', slug: 'communal', img: './assets/spaces/space-communal-table.jpg',
      min: 6, max: 14,
      status: 'open', slots: 2,
      en: {
        name: 'Jarrah Communal Room',
        capacity: '6–14 GUESTS',
        desc: 'One long jarrah table in a room of its own, behind the hearth. Pre-orders are strongly preferred so the kitchen can pace the table together rather than in relays.',
        status: 'TWO TABLES AVAILABLE',
        pick: 'SELECT ZONE C'
      },
      id: {
        name: 'Ruang Komunal Jarrah',
        capacity: '6–14 TAMU',
        desc: 'Satu meja jarrah panjang di ruang tersendiri, di belakang tungku. Pre-order sangat dianjurkan agar dapur dapat menyajikan seluruh meja bersamaan, bukan bergiliran.',
        status: 'DUA MEJA TERSEDIA',
        pick: 'PILIH ZONA C'
      }
    }
  ];

  /* ── Craft accordion ───────────────────────────────────── */
  const CRAFT = [
    {
      num: '01', en: { title: 'JARRAH WOOD HEARTH' }, id: { title: 'TUNGKU KAYU JARRAH' },
      en_body: 'The hearth is lit at seven each morning and never goes out during service. Jarrah burns hot and slow, holds an even ember bed, and leaves almost no ash flavour — which is why we can finish crayfish over it in six minutes without the smoke taking over the plate. Everything that gets charred here is done by eye and by hand, never by timer.',
      id_body: 'Tungku dinyalakan pukul tujuh setiap pagi dan tidak pernah padam selama jam layanan. Jarrah terbakar panas dan lambat, menahan bara secara merata, dan hampir tidak meninggalkan rasa abu — itulah sebabnya lobster bisa diselesaikan di atasnya dalam enam menit tanpa asap menguasai piring. Semua yang dibakar di sini dinilai dengan mata dan tangan, bukan pengatur waktu.',
      specs: {
        en: ['310–340°C EMBER BED', 'JARRAH · 12% MOISTURE', 'NO GAS ASSIST'],
        id: ['BARAI 310–340°C', 'JARRAH · KELEMBAPAN 12%', 'TANPA BANTUAN GAS']
      }
    },
    {
      num: '02', en: { title: 'COLD-CHAIN RAW BAR' }, id: { title: 'RANTAI DINGIN RAW BAR' },
      en_body: 'Fish for the raw bar never goes through the walk-in. It comes off the boat into a slush of sea water and ice at the harbour, transfers in the same slush, and is broken down on the counter it will be served from. The counter runs at two degrees. From the moment a fish is landed to the moment it is sliced, we log the temperature every thirty minutes.',
      id_body: 'Ikan untuk raw bar tidak pernah melewati lemari pendingin besar. Ia berpindah dari kapal ke campuran air laut dan es di pelabuhan, dipindahkan dalam campuran yang sama, dan dipotong di meja tempat ia akan disajikan. Meja ini berjalan pada dua derajat. Sejak ikan didaratkan hingga diiris, kami mencatat suhu setiap tiga puluh menit.',
      specs: {
        en: ['COUNTER AT 2°C', '90 MIN LANDING TO ICE', 'TEMP LOG EVERY 30 MIN'],
        id: ['MEJA 2°C', '90 MENIT DARAT KE ES', 'CATAT SUHU TIAP 30 MENIT']
      }
    },
    {
      num: '03', en: { title: 'SUSTAINABLE WA DAYBOATS' }, id: { title: 'PERAHU HARIAN WA BERKELANJUTAN' },
      en_body: 'We buy from six day boats and three land-based farms, all inside Western Australia except two farms in South Australia that we have used since we opened. Every fishery on the menu is either MSC certified or managed under a state catch quota we can read. If a species is out of season, it comes off the menu that morning — no substitutions, no frozen stock held back.',
      id_body: 'Kami membeli dari enam perahu harian dan tiga tambak darat, semuanya di dalam Australia Barat kecuali dua tambak di Australia Selatan yang kami pakai sejak awal. Setiap perikanan di menu tersertifikasi MSC atau dikelola di bawah kuota tangkapan negara bagian yang dapat kami baca. Bila spesies sedang di luar musim, ia keluar dari menu pagi itu juga — tanpa pengganti, tanpa stok beku yang disimpan.',
      specs: {
        en: ['6 DAY BOATS · 3 FARMS', 'MSC OR QUOTA MANAGED', 'NO FROZEN RESERVE'],
        id: ['6 PERAHU · 3 TAMBAK', 'MSC ATAU KUOTA TERKELOLA', 'TANPA CADANGAN BEKU']
      }
    }
  ];

  /* ── Provenance fisheries ──────────────────────────────── */
  const FISHERIES = [
    { num: '01', en: { name: 'Abrolhos Islands — scallop, rock lobster' }, id: { name: 'Kepulauan Abrolhos — kerang kampak, lobster batu' }, port: { en: 'GERALDTON', id: 'GERALDTON' } },
    { num: '02', en: { name: 'Rottnest Shelf — yellowtail kingfish' }, id: { name: 'Landas Rottnest — kingfish ekor kuning' }, port: { en: 'FREMANTLE', id: 'FREMANTLE' } },
    { num: '03', en: { name: 'Shark Bay — blue swimmer crab' }, id: { name: 'Shark Bay — rajungan biru' }, port: { en: 'DENHAM', id: 'DENHAM' } },
    { num: '04', en: { name: 'Albany — southern bluefin tuna, rock oysters' }, id: { name: 'Albany — tuna sirip biru selatan, tiram batu' }, port: { en: 'ALBANY', id: 'ALBANY' } },
    { num: '05', en: { name: 'Exmouth Gulf — wild tiger prawns' }, id: { name: 'Teluk Exmouth — udang windu liar' }, port: { en: 'EXMOUTH', id: 'EXMOUTH' } },
    { num: '06', en: { name: 'Bonaparte Gulf — Skull Island king prawns' }, id: { name: 'Teluk Bonaparte — udang raja Pulau Skull' }, port: { en: 'DARWIN', id: 'DARWIN' } }
  ];

  /* ==========================================================
     UI STRINGS — every visible label. EN default, ID complete.
     ========================================================== */
  const I18N = {
    en: {
      'nav.menu': 'MENU', 'nav.craft': 'CRAFT', 'nav.spaces': 'SPACES',
      'nav.reviews': 'REVIEWS', 'nav.provenance': 'PROVENANCE', 'nav.book': 'BOOK',

      'header.reserve': 'RESERVE',
      'header.audioStart': 'Play ambient ocean sound',
      'header.audioStop': 'Mute ambient ocean sound',
      'header.menuOpen': 'Open menu',
      'header.menuClose': 'Close menu',
      'header.open': 'OPEN NOW',
      'header.closed': 'CLOSED · OPENS {DAY} 12:00',
      'header.quiet': 'KITCHEN QUIET · OPENS {DAY} 12:00',

      'hero.coords': 'FREMANTLE HARBOUR · 32.0569° S / 115.7439° E',
      'hero.line1': 'We cook what',
      'hero.line2': 'the harbour',
      'hero.line3': 'hands over.',
      'hero.lede': 'Sixteen plates, all Western Australian water. A raw bar on Marine Terrace where the room stays quiet, the ice stays cold, and the fishing day writes the menu.',
      'hero.ctaMenu': 'EXPLORE MENU',
      'hero.ctaBook': 'BOOK A TABLE',
      'hero.fact1Label': 'SERVICE', 'hero.fact1Value': 'TUE–SUN · LUNCH & DINNER',
      'hero.fact2Label': 'ROOM', 'hero.fact2Value': 'THREE SEATING ZONES',
      'hero.fact3Label': 'CATCH', 'hero.fact3Value': 'LINE-CAUGHT, DAY-BOAT',
      'hero.fact4Label': 'FIRE', 'hero.fact4Value': 'JARRAH HEARTH ONLY',
      'hero.caption': 'Western glass at first light. Beyond it, the harbour mouth and a long swell from the Indian Ocean.',
      'hero.scroll': 'SCROLL FOR THE MENU',

      'menu.title': 'The sixteen plates.',
      'menu.lede': 'Every dish is landed in Western Australia and priced per plate in Australian dollars, before 10% GST. Tap a line for the full record — allergen matrix, landing port, and what we pour beside it.',
      'menu.meta': 'SIXTEEN PLATES · FOUR SECTIONS',
      'menu.searchLabel': 'Search the menu',
      'menu.searchPlaceholder': 'Search — oyster, kelp, dhufish',
      'menu.searchClear': 'Clear search',
      'menu.ledgerKicker': 'THE DIGITAL TASTING LEDGER',
      'menu.ledgerTitle': 'Sixteen plates, printed.',
      'menu.ledgerText': 'The full seated ledger — four sections, cellar note, allergen key. Print it for the table or save it as a PDF.',
      'menu.ledgerBtn': 'PRINT / SAVE MENU PDF',
      'menu.ledgerNote': 'PDF via your browser’s print dialog.',
      'menu.colCode': 'CODE', 'menu.colPlate': 'PLATE', 'menu.colPrice': 'PRICE',
      'menu.emptyTitle': 'Nothing in the ledger matches that.',
      'menu.emptyText': 'Try a shorter word, or clear the filters to see all sixteen plates.',
      'menu.emptyReset': 'RESET FILTERS',
      'menu.note': 'All prices in AUD, exclusive of 10% GST. Catch and availability change with the boats.',
      'menu.add': '+ ADD',
      'menu.added': 'ADDED',
      'menu.dishCount': 'SHOWING {n} OF 16',

      'craft.title': 'Fire, ice, and whoever pulled the line.',
      'craft.lede': 'Three things decide every plate here: how the wood burns, how cold the ice stays, and which boat the fish came off. Nothing else gets a vote.',
      'craft.meta': 'KITCHEN NOTES · 2026',
      'craft.cap1': 'JARRAH HEARTH · 09:00 LIGHT',
      'craft.cap2': 'RAW COUNTER · PRE-SERVICE',
      'craft.stat1Label': 'HEARTH EMBER BED',
      'craft.stat2Label': 'RAW BAR COUNTER',
      'craft.stat3Label': 'LANDING TO ICE',
      'craft.stat3Unit': 'MIN',

      'spaces.title': 'Three rooms inside the room.',
      'spaces.lede': 'Choose where the evening sits — against the horizon glass, along the raw counter, or around one long jarrah table. Selecting a zone carries straight down into the reservation card.',
      'spaces.meta': 'SEATING ZONES · PRIVATE GATHERINGS',
      'spaces.selected': 'SELECTED FOR YOUR BOOKING',
      'spaces.select': 'SELECT THIS ZONE',

      'book.title': 'Hold a table, order ahead.',
      'book.lede': 'The calendar runs sixty days ahead; Mondays the kitchen is dark. Choose a date, a service and a zone, add anything you already know you want, then send it through WhatsApp or issue the pass here.',
      'book.meta': 'RESERVATIONS · AWST (UTC+8)',
      'book.legendOpen': 'AVAILABLE', 'book.legendSelected': 'SELECTED',
      'book.legendSold': 'SOLD OUT', 'book.legendClosed': 'CLOSED',
      'book.slotsLabel': 'SERVICE TIME',
      'book.slotsNote': 'Times shown in AWST. Lunch runs 12:00–15:00, dinner 17:30–22:30.',
      'book.slotsNoteClosed': 'Choose a date first to see which services are running.',
      'book.guestsLabel': 'GUESTS',
      'book.zoneLabel': 'SEATING ZONE',
      'book.nameLabel': 'NAME ON THE PASS',
      'book.namePlaceholder': 'Full name',
      'book.notesLabel': 'NOTES FOR THE KITCHEN',
      'book.notesPlaceholder': 'Allergies, occasion, arrival time',
      'book.errDate': 'Choose an available date to continue.',
      'book.errSlot': 'Choose a service time.',
      'book.errName': 'Add the name the pass should carry.',
      'book.errGuests': 'ZONE {zone} seats {min}–{max} guests. Adjust the party size.',
      'book.ok': 'Ready — confirm by WhatsApp or issue the pass.',
      'book.month0': 'JANUARY', 'book.month1': 'FEBRUARY', 'book.month2': 'MARCH',
      'book.month3': 'APRIL', 'book.month4': 'MAY', 'book.month5': 'JUNE',
      'book.month6': 'JULY', 'book.month7': 'AUGUST', 'book.month8': 'SEPTEMBER',
      'book.month9': 'OCTOBER', 'book.month10': 'NOVEMBER', 'book.month11': 'DECEMBER',
      'book.lunch': 'LUNCH', 'book.dinner': 'DINNER',
      'book.slotTaken': 'FULL',

      'order.title': 'PRE-ORDER LEDGER',
      'order.subtitle': 'Nothing ordered yet.',
      'order.subtitleOne': 'One plate on the ledger.',
      'order.subtitleMany': '{n} plates on the ledger.',
      'order.empty': 'Add plates from the menu above and they will appear here, priced live in your selected currency.',
      'order.subtotal': 'SUBTOTAL', 'order.gst': 'GST (10%)', 'order.total': 'ESTIMATED TOTAL',
      'order.whatsapp': 'CONFIRM VIA WHATSAPP',
      'order.pass': 'ISSUE INSTANT RESERVATION PASS',
      'order.fine': 'No payment is taken on this page. The kitchen confirms every booking by phone or WhatsApp.',
      'order.items': 'ITEMS',

      'pass.label': 'RESERVATION PASS',
      'pass.guest': 'GUEST', 'pass.date': 'DATE', 'pass.time': 'TIME', 'pass.guests': 'GUESTS',
      'pass.zone': 'SEATING ZONE', 'pass.preorder': 'PRE-ORDER', 'pass.total': 'ESTIMATED TOTAL',
      'pass.print': 'PRINT / DOWNLOAD PASS PDF',
      'pass.edit': 'EDIT RESERVATION',
      'pass.fine': 'Present this pass on arrival. Valid for the date and service above only.',
      'pass.none': 'No pre-order — ordering at the table.',

      'drawer.kicker': 'DISH RECORD',
      'drawer.calories': 'CALORIES', 'drawer.section': 'SECTION', 'drawer.price': 'PRICE',
      'drawer.allergens': 'ALLERGEN MATRIX',
      'drawer.origin': 'WA CATCH PROVENANCE',
      'drawer.pairing': 'PAIRING NOTE',
      'drawer.add': 'ADD TO PRE-ORDER',
      'drawer.close': 'CLOSE',

      'reviews.title': 'Twenty logs from the guest ledger.',
      'reviews.lede': 'Kept exactly as written, by people who booked, ate, and signed the book on the way out.',
      'reviews.badge': '20 VERIFIED DINER LOGS',
      'reviews.hint': 'HOVER OR TOUCH TO PAUSE THE LEDGER',
      'reviews.ordered': 'ORDERED',

      'provenance.title': 'Where the boats go out.',
      'provenance.lede': 'Everything on the menu is landed between Shark Bay and Albany — a coastline we can drive in a day and a half. We name the fishery on every dish, because the water is the recipe.',
      'provenance.meta': 'WESTERN AUSTRALIA · 32.0569° S',
      'provenance.cap': 'FREMANTLE HARBOUR · INDIAN OCEAN',
      'provenance.fisheriesTitle': 'FISHERIES WE BUY FROM',
      'provenance.roomTitle': 'THE ROOM TODAY',
      'provenance.roomText': 'Limestone walls, jarrah floors, western glass along the whole south wall. Lunch runs 12:00–15:00, dinner 17:30–22:30 AWST, Tuesday to Sunday. Mondays the kitchen is dark. Walk-ins at the raw counter only.',
      'provenance.findUs': 'FIND US',
      'provenance.directions': 'OPEN IN MAPS',

      'footer.tagline': 'Coastal seafood and raw bar. Fremantle Harbour, Western Australia.',
      'footer.explore': 'EXPLORE', 'footer.visit': 'VISIT',
      'footer.hours': 'SERVICE HOURS',
      'footer.hoursText': 'Tue–Sun · Lunch 12:00–15:00<br />Dinner 17:30–22:30 AWST<br />Closed Mondays',
      'footer.reservations': 'RESERVATIONS',
      'footer.whatsapp': 'WhatsApp +61 8 9430 7184',
      'footer.rights': 'ALL RIGHTS RESERVED.',
      'footer.legal': 'PRICES IN AUD · 10% GST APPLIED ON CONFIRMATION',
      'footer.prototype': 'PROTOTYPE — NO BOOKINGS ARE PROCESSED.',

      'toast.added': '{dish} added to the pre-order.',
      'toast.removed': '{dish} removed from the pre-order.',
      'toast.filtered': 'Showing {n} plates.',
      'toast.lang': 'Language set to English.',
      'toast.langId': 'Bahasa diatur ke Indonesia.',
      'toast.currency': 'Prices now shown in {code}.',
      'toast.audioOn': 'Ocean sound on. It is synthesised live, not a recording.',
      'toast.audioOff': 'Ocean sound muted.',
      'toast.printMenu': 'Opening the print dialog — choose Save as PDF.',
      'toast.passIssued': 'Pass {code} issued.',
      'toast.needBooking': 'Choose a date, time and name before issuing a pass.',
      'toast.zoneSet': 'Zone {zone} selected for your booking.',

      'print.menuTitle': 'TASTING LEDGER',
      'print.menuSub': 'SIXTEEN PLATES · SPRING 2026',
      'print.menuLede': 'Landed between Shark Bay and Albany, cooked over jarrah or served on crushed ice.',
      'print.menuNote': 'ALL PRICES IN AUSTRALIAN DOLLARS<br />EXCLUSIVE OF 10% GST<br />SUBJECT TO THE DAILY CATCH',
      'print.legend': 'DIETARY KEY',
      'print.legendText': 'GF — GLUTEN FREE · DF — DAIRY FREE<br />RAW — UNCURED AND UNCOOKED · SIGNATURE — HOUSE STANDARD<br />ALLERGENS LISTED AT THE TABLE ON REQUEST',
      'print.with': 'with',
      'print.docIssue': 'ISSUED',
      'print.docGuest': 'GUEST',
      'print.docDate': 'DATE',
      'print.docTime': 'TIME',
      'print.docGuests': 'GUESTS',
      'print.docZone': 'ZONE',
      'print.docPreorder': 'PRE-ORDER',
      'print.docTotal': 'ESTIMATED TOTAL',
      'print.docNone': 'No pre-order — ordering at the table.',
      'print.docFine': 'PRESENT THIS PASS ON ARRIVAL · VALID FOR THE DATE AND SERVICE ABOVE ONLY<br />14 MARINE TERRACE, FREMANTLE HARBOUR, WA 6160 · +61 8 9430 7184',
      'print.menuFootA': 'VIEWFOOD · 14 MARINE TERRACE, FREMANTLE HARBOUR, WA 6160',
      'print.menuFootB': 'TUE–SUN · LUNCH 12:00–15:00 · DINNER 17:30–22:30 AWST'
    },

    id: {
      'nav.menu': 'MENU', 'nav.craft': 'KERAJINAN', 'nav.spaces': 'RUANG',
      'nav.reviews': 'ULASAN', 'nav.provenance': 'ASAL USUL', 'nav.book': 'PESAN',

      'header.reserve': 'PESAN MEJA',
      'header.audioStart': 'Putar suara laut ambien',
      'header.audioStop': 'Bisukan suara laut ambien',
      'header.menuOpen': 'Buka menu',
      'header.menuClose': 'Tutup menu',
      'header.open': 'BUKA SEKARANG',
      'header.closed': 'TUTUP · BUKA {DAY} 12:00',
      'header.quiet': 'DAPUR TENANG · BUKA {DAY} 12:00',

      'hero.coords': 'PELABUHAN FREMANTLE · 32.0569° S / 115.7439° E',
      'hero.line1': 'Kami memasak',
      'hero.line2': 'apa yang',
      'hero.line3': 'pelabuhan beri.',
      'hero.lede': 'Enam belas hidangan, semuanya dari perairan Australia Barat. Sebuah raw bar di Marine Terrace tempat ruangan tetap tenang, es tetap dingin, dan hasil tangkapan hari itu yang menulis menu.',
      'hero.ctaMenu': 'LIHAT MENU',
      'hero.ctaBook': 'PESAN MEJA',
      'hero.fact1Label': 'LAYANAN', 'hero.fact1Value': 'SEL–MIN · MAKAN SIANG & MALAM',
      'hero.fact2Label': 'RUANG', 'hero.fact2Value': 'TIGA ZONA TEMPAT DUDUK',
      'hero.fact3Label': 'TANGKAPAN', 'hero.fact3Value': 'PANCINGAN, PERAHU HARIAN',
      'hero.fact4Label': 'API', 'hero.fact4Value': 'HANYA TUNGKU JARRAH',
      'hero.caption': 'Kaca barat di cahaya pagi pertama. Di luarnya, mulut pelabuhan dan alun panjang dari Samudra Hindia.',
      'hero.scroll': 'GULIR UNTUK MENU',

      'menu.title': 'Enam belas hidangan.',
      'menu.lede': 'Setiap hidangan didaratkan di Australia Barat dan dihargai per piring dalam dolar Australia, sebelum GST 10%. Ketuk satu baris untuk catatan lengkap — matriks alergen, pelabuhan pendaratan, dan apa yang kami sajikan di sampingnya.',
      'menu.meta': 'ENAM BELAS HIDANGAN · EMPAT BAGIAN',
      'menu.searchLabel': 'Cari di menu',
      'menu.searchPlaceholder': 'Cari — tiram, kombu, dhufish',
      'menu.searchClear': 'Hapus pencarian',
      'menu.ledgerKicker': 'BUKU RASA DIGITAL',
      'menu.ledgerTitle': 'Enam belas hidangan, tercetak.',
      'menu.ledgerText': 'Buku menu lengkap untuk meja — empat bagian, catatan gudang anggur, kunci alergen. Cetak untuk meja atau simpan sebagai PDF.',
      'menu.ledgerBtn': 'CETAK / SIMPAN MENU PDF',
      'menu.ledgerNote': 'PDF melalui dialog cetak peramban Anda.',
      'menu.colCode': 'KODE', 'menu.colPlate': 'HIDANGAN', 'menu.colPrice': 'HARGA',
      'menu.emptyTitle': 'Tidak ada di buku menu yang cocok.',
      'menu.emptyText': 'Coba kata yang lebih pendek, atau hapus filter untuk melihat seluruh enam belas hidangan.',
      'menu.emptyReset': 'ATUR ULANG FILTER',
      'menu.note': 'Semua harga dalam AUD, di luar GST 10%. Tangkapan dan ketersediaan berubah mengikuti perahu.',
      'menu.add': '+ TAMBAH',
      'menu.added': 'DITAMBAH',
      'menu.dishCount': 'MENAMPILKAN {n} DARI 16',

      'craft.title': 'Api, es, dan siapa yang menarik tali.',
      'craft.lede': 'Tiga hal menentukan setiap piring di sini: bagaimana kayu terbakar, seberapa dingin es bertahan, dan perahu mana yang membawa ikan. Tidak ada yang lain ikut menentukan.',
      'craft.meta': 'CATATAN DAPUR · 2026',
      'craft.cap1': 'TUNGKU JARRAH · CAHAYA 09:00',
      'craft.cap2': 'MEJA RAW · SEBELUM LAYANAN',
      'craft.stat1Label': 'BARAI TUNGKU',
      'craft.stat2Label': 'MEJA RAW BAR',
      'craft.stat3Label': 'DARAT KE ES',
      'craft.stat3Unit': 'MENIT',

      'spaces.title': 'Tiga ruang di dalam ruangan.',
      'spaces.lede': 'Pilih di mana malam Anda duduk — menyandar pada kaca cakrawala, di sepanjang meja bar, atau mengelilingi satu meja jarrah panjang. Memilih zona akan langsung terbawa ke kartu reservasi.',
      'spaces.meta': 'ZONA TEMPAT DUDUK · JAMUAN PRIBADI',
      'spaces.selected': 'TERPILIH UNTUK RESERVASI ANDA',
      'spaces.select': 'PILIH ZONA INI',

      'book.title': 'Amankan meja, pesan lebih awal.',
      'book.lede': 'Kalender tersedia enam puluh hari ke depan; hari Senin dapur tutup. Pilih tanggal, waktu layanan, dan zona, tambahkan hidangan yang sudah Anda inginkan, lalu kirim lewat WhatsApp atau terbitkan pas di sini.',
      'book.meta': 'RESERVASI · AWST (UTC+8)',
      'book.legendOpen': 'TERSEDIA', 'book.legendSelected': 'TERPILIH',
      'book.legendSold': 'PENUH', 'book.legendClosed': 'TUTUP',
      'book.slotsLabel': 'WAKTU LAYANAN',
      'book.slotsNote': 'Waktu ditampilkan dalam AWST. Makan siang 12:00–15:00, makan malam 17:30–22:30.',
      'book.slotsNoteClosed': 'Pilih tanggal lebih dulu untuk melihat layanan yang berjalan.',
      'book.guestsLabel': 'JUMLAH TAMU',
      'book.zoneLabel': 'ZONA TEMPAT DUDUK',
      'book.nameLabel': 'NAMA PADA PAS',
      'book.namePlaceholder': 'Nama lengkap',
      'book.notesLabel': 'CATATAN UNTUK DAPUR',
      'book.notesPlaceholder': 'Alergi, acara, waktu kedatangan',
      'book.errDate': 'Pilih tanggal yang tersedia untuk melanjutkan.',
      'book.errSlot': 'Pilih waktu layanan.',
      'book.errName': 'Tambahkan nama yang akan tercetak pada pas.',
      'book.errGuests': 'ZONA {zone} menampung {min}–{max} tamu. Sesuaikan jumlah tamu.',
      'book.ok': 'Siap — konfirmasi via WhatsApp atau terbitkan pas.',
      'book.month0': 'JANUARI', 'book.month1': 'FEBRUARI', 'book.month2': 'MARET',
      'book.month3': 'APRIL', 'book.month4': 'MEI', 'book.month5': 'JUNI',
      'book.month6': 'JULI', 'book.month7': 'AGUSTUS', 'book.month8': 'SEPTEMBER',
      'book.month9': 'OKTOBER', 'book.month10': 'NOVEMBER', 'book.month11': 'DESEMBER',
      'book.lunch': 'SIANG', 'book.dinner': 'MALAM',
      'book.slotTaken': 'PENUH',

      'order.title': 'BUKU PRE-ORDER',
      'order.subtitle': 'Belum ada pesanan.',
      'order.subtitleOne': 'Satu hidangan di buku.',
      'order.subtitleMany': '{n} hidangan di buku.',
      'order.empty': 'Tambahkan hidangan dari menu di atas dan akan muncul di sini, dihargai langsung dalam mata uang pilihan Anda.',
      'order.subtotal': 'SUBTOTAL', 'order.gst': 'GST (10%)', 'order.total': 'PERKIRAAN TOTAL',
      'order.whatsapp': 'KONFIRMASI VIA WHATSAPP',
      'order.pass': 'TERBITKAN PAS RESERVASI',
      'order.fine': 'Tidak ada pembayaran di halaman ini. Dapur mengonfirmasi setiap reservasi melalui telepon atau WhatsApp.',
      'order.items': 'ITEM',

      'pass.label': 'PAS RESERVASI',
      'pass.guest': 'TAMU', 'pass.date': 'TANGGAL', 'pass.time': 'WAKTU', 'pass.guests': 'TAMU',
      'pass.zone': 'ZONA TEMPAT DUDUK', 'pass.preorder': 'PRE-ORDER', 'pass.total': 'PERKIRAAN TOTAL',
      'pass.print': 'CETAK / UNDUH PAS PDF',
      'pass.edit': 'UBAH RESERVASI',
      'pass.fine': 'Tunjukkan pas ini saat tiba. Berlaku hanya untuk tanggal dan layanan di atas.',
      'pass.none': 'Tanpa pre-order — memesan di meja.',

      'drawer.kicker': 'CATATAN HIDANGAN',
      'drawer.calories': 'KALORI', 'drawer.section': 'BAGIAN', 'drawer.price': 'HARGA',
      'drawer.allergens': 'MATRIKS ALERGEN',
      'drawer.origin': 'ASAL TANGKAPAN WA',
      'drawer.pairing': 'CATATAN PENYAJIAN',
      'drawer.add': 'TAMBAH KE PRE-ORDER',
      'drawer.close': 'TUTUP',

      'reviews.title': 'Dua puluh catatan dari buku tamu.',
      'reviews.lede': 'Disimpan persis seperti ditulis, oleh orang yang memesan, menikmati hidangan, lalu menandatangani buku saat keluar.',
      'reviews.badge': '20 CATATAN TAMU TERVERIFIKASI',
      'reviews.hint': 'ARAHKAN ATAU SENTUH UNTUK MENJEDA BUKU TAMU',
      'reviews.ordered': 'PESANAN',

      'provenance.title': 'Ke mana perahu berlayar.',
      'provenance.lede': 'Semua di menu didaratkan antara Shark Bay dan Albany — garis pantai yang bisa kami tempuh dengan mobil dalam satu setengah hari. Kami menyebut perikanannya pada setiap hidangan, karena airnya adalah resepnya.',
      'provenance.meta': 'AUSTRALIA BARAT · 32.0569° S',
      'provenance.cap': 'PELABUHAN FREMANTLE · SAMUDRA HINDIA',
      'provenance.fisheriesTitle': 'PERIKANAN TEMPAT KAMI MEMBELI',
      'provenance.roomTitle': 'RUANGAN HARI INI',
      'provenance.roomText': 'Dinding batu kapur, lantai kayu jarrah, kaca barat di sepanjang dinding selatan. Makan siang 12:00–15:00, makan malam 17:30–22:30 AWST, Selasa sampai Minggu. Senin dapur tutup. Tamu tanpa reservasi hanya di meja raw.',
      'provenance.findUs': 'TEMUKAN KAMI',
      'provenance.directions': 'BUKA DI PETA',

      'footer.tagline': 'Hidangan laut pesisir dan raw bar. Pelabuhan Fremantle, Australia Barat.',
      'footer.explore': 'JELAJAHI', 'footer.visit': 'KUNJUNGI',
      'footer.hours': 'JAM LAYANAN',
      'footer.hoursText': 'Sel–Min · Makan siang 12:00–15:00<br />Makan malam 17:30–22:30 AWST<br />Senin tutup',
      'footer.reservations': 'RESERVASI',
      'footer.whatsapp': 'WhatsApp +61 8 9430 7184',
      'footer.rights': 'SELURUH HAK DILINDUNGI.',
      'footer.legal': 'HARGA DALAM AUD · GST 10% DITERAPKAN SAAT KONFIRMASI',
      'footer.prototype': 'PROTOTIPE — TIDAK ADA RESERVASI DIPROSES.',

      'toast.added': '{dish} ditambahkan ke pre-order.',
      'toast.removed': '{dish} dihapus dari pre-order.',
      'toast.filtered': 'Menampilkan {n} hidangan.',
      'toast.lang': 'Bahasa diatur ke Inggris.',
      'toast.langId': 'Bahasa diatur ke Indonesia.',
      'toast.currency': 'Harga kini ditampilkan dalam {code}.',
      'toast.audioOn': 'Suara laut aktif. Ini disintesis langsung, bukan rekaman.',
      'toast.audioOff': 'Suara laut dimatikan.',
      'toast.printMenu': 'Membuka dialog cetak — pilih Simpan sebagai PDF.',
      'toast.passIssued': 'Pas {code} diterbitkan.',
      'toast.needBooking': 'Pilih tanggal, waktu, dan nama sebelum menerbitkan pas.',
      'toast.zoneSet': 'Zona {zone} dipilih untuk reservasi Anda.',

      'print.menuTitle': 'BUKU RASA',
      'print.menuSub': 'ENAM BELAS HIDANGAN · MUSIM SEMI 2026',
      'print.menuLede': 'Didaratkan antara Shark Bay dan Albany, dimasak di atas jarrah atau disajikan di atas es serut.',
      'print.menuNote': 'SEMUA HARGA DALAM DOLAR AUSTRALIA<br />DI LUAR GST 10%<br />TERGANTUNG TANGKAPAN HARIAN',
      'print.legend': 'KUNCI DIET',
      'print.legendText': 'GF — BEBAS GLUTEN · DF — BEBAS SUSU<br />RAW — MENTAH · SIGNATURE — STANDAR RUMAH<br />DAFTAR ALERGEN TERSEDIA DI MEJA',
      'print.with': 'dengan',
      'print.docIssue': 'DITERBITKAN',
      'print.docGuest': 'TAMU',
      'print.docDate': 'TANGGAL',
      'print.docTime': 'WAKTU',
      'print.docGuests': 'JUMLAH TAMU',
      'print.docZone': 'ZONA',
      'print.docPreorder': 'PRE-ORDER',
      'print.docTotal': 'PERKIRAAN TOTAL',
      'print.docNone': 'Tanpa pre-order — memesan di meja.',
      'print.docFine': 'TUNJUKKAN PAS INI SAAT TIBA · BERLAKU HANYA UNTUK TANGGAL DAN LAYANAN DI ATAS<br />14 MARINE TERRACE, PELABUHAN FREMANTLE, WA 6160 · +61 8 9430 7184',
      'print.menuFootA': 'VIEWFOOD · 14 MARINE TERRACE, PELABUHAN FREMANTLE, WA 6160',
      'print.menuFootB': 'SEL–MIN · SIANG 12:00–15:00 · MALAM 17:30–22:30 AWST'
    }
  };

  /* ── Time slots ────────────────────────────────────────── */
  const SLOTS = [
    { time: '12:00', service: 'lunch' },
    { time: '13:30', service: 'lunch' },
    { time: '18:00', service: 'dinner' },
    { time: '19:30', service: 'dinner' },
    { time: '21:00', service: 'dinner' }
  ];

  /* ── Public surface ────────────────────────────────────── */
  return {
    FX, GST_RATE, CURRENCY_META, CATEGORIES, PLATE_STUDIES, ALLERGENS,
    DISHES, REVIEWS, ZONES, CRAFT, FISHERIES, I18N, SLOTS,
    WHATSAPP: '61894307184',
    WHATSAPP_DISPLAY: '+61 8 9430 7184'
  };
})();

/* ── Price helpers (global, used by booking + app) ───────── */

function vfConvert(aud, currency) {
  return aud * (VF.FX[currency] || 1);
}

function vfFormatPrice(aud, currency) {
  const meta = VF.CURRENCY_META[currency] || VF.CURRENCY_META.AUD;
  const amount = vfConvert(aud, currency);
  const fmt = new Intl.NumberFormat(meta.locale, {
    minimumFractionDigits: meta.decimals,
    maximumFractionDigits: meta.decimals
  }).format(amount);
  return meta.symbol + fmt;
}

function vfFormatNumber(n) {
  return new Intl.NumberFormat('en-AU').format(n);
}
