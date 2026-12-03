import fs from 'fs';
import path from 'path';
import type {
  BookingItem,
  EventItem,
  ProviderItem,
  QuoteItem,
  UserProfile,
  VenueItem,
} from '../src/types';
import { hashPassword, type StoredUser } from './auth';

export interface DatabaseSchema {
  users: StoredUser[];
  events: EventItem[];
  venues: VenueItem[];
  providers: ProviderItem[];
  bookings: BookingItem[];
  quotes: QuoteItem[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.resolve(DATA_DIR, 'eventpro.json');

function ensureDirectoryBoundary(): void {
  if (!DB_PATH.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid database path');
  }
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function createDemoUser(
  id: string,
  name: string,
  email: string,
  role: UserProfile['role'],
  city: UserProfile['city'],
  company?: string
): StoredUser {
  const { hash, salt } = hashPassword('EventProDemo2026!');
  return {
    id,
    name,
    email,
    role,
    city,
    company,
    passwordHash: hash,
    passwordSalt: salt,
  };
}

function createInitialSeed(): DatabaseSchema {
  const users: StoredUser[] = [
    createDemoUser('usr_client_01', 'Salma Bennani', 'salma.bennani@atlascorp.ma', 'client', 'casablanca', 'Atlas Advisory'),
    createDemoUser('usr_org_01', 'Karim El Fassi', 'karim@maisonanfa-events.ma', 'organizer', 'casablanca', 'Maison Anfa Productions'),
    createDemoUser('usr_prov_01', 'Yasmine Chraïbi', 'yasmine@darzellige-catering.ma', 'provider', 'casablanca', 'Dar Zellige Gastronomie'),
    createDemoUser('usr_venue_01', 'Mehdi Tazi', 'mehdi@palaisanfa.ma', 'venue_owner', 'casablanca', 'Palais d’Anfa Hospitality'),
  ];

  const venues: VenueItem[] = [
    {
      id: 'ven_anfa_palace',
      name: {
        fr: 'Palais d’Anfa — Grand Salon',
        ar: 'قصر أنفا — القاعة الكبرى',
        en: 'Palais d’Anfa — Grand Ballroom',
      },
      city: 'casablanca',
      district: { fr: 'Anfa Supérieur', ar: 'أنفا العليا', en: 'Upper Anfa' },
      type: { fr: 'Palais & Ballroom', ar: 'قصر وفضاء احتفالات', en: 'Heritage Ballroom' },
      capacitySeated: 420,
      capacityCocktail: 680,
      basePriceMAD: 85000,
      ownerId: 'usr_venue_01',
      ownerName: 'Palais d’Anfa Hospitality',
      description: {
        fr: 'Architecture néo-marocaine en pierre de travertin, hauteur sous plafond de 9 mètres, acoustique traitée et jardins privés pour galas de prestige.',
        ar: 'هندسة معمارية مغربية معاصرة بحجر الترافرتين، سقف بارتفاع 9 أمتار، عزل صوتي متكامل وحدائق خاصة للحفلات الكبرى.',
        en: 'Contemporary Moroccan travertine architecture with 9-meter ceilings, acoustic treatment, and private gardens for black-tie galas.',
      },
      amenities: [
        { fr: 'Voiturier 180 places', ar: 'خدمة ركن السيارات (180)', en: '180-car Valet' },
        { fr: 'Cuisine traiteur 120 m²', ar: 'مطبخ تجهيز احترافي', en: 'Pro Catering Kitchen' },
        { fr: 'Loges VIP privatives', ar: 'أجنحة خاصة لكبار الشخصيات', en: 'Private VIP Suites' },
      ],
      bookedDates: ['2026-12-18', '2026-12-24', '2026-12-31'],
      imageUrl: '/src/assets/images/venue_anfa_palace_1796308118388.jpg',
    },
    {
      id: 'ven_corniche_sky',
      name: {
        fr: 'Pavillon Atlantique Aïn Diab',
        ar: 'جناح المحيط عين الذئاب',
        en: 'Atlantic Glass Pavilion Aïn Diab',
      },
      city: 'casablanca',
      district: { fr: 'Corniche Aïn Diab', ar: 'كورنيش عين الذئاب', en: 'Corniche Aïn Diab' },
      type: { fr: 'Pavillon Verrière Mer', ar: 'جناح زجاجي مطل على البحر', en: 'Oceanfront Glass Pavilion' },
      capacitySeated: 260,
      capacityCocktail: 450,
      basePriceMAD: 64000,
      ownerId: 'usr_venue_01',
      ownerName: 'Palais d’Anfa Hospitality',
      description: {
        fr: 'Verrière panoramique surplombant l’océan Atlantique avec vue directe sur la Mosquée Hassan II, idéale pour lancements de marque et soirées exécutives.',
        ar: 'قاعة زجاجية بانورامية مطلة على المحيط الأطلسي ومسجد الحسن الثاني، مثالية لإطلاق العلامات التجارية والأمسيات التنفيذية.',
        en: 'Panoramic glass pavilion overlooking the Atlantic with sunset views toward Hassan II Mosque, tailored for brand launches and executive dinners.',
      },
      amenities: [
        { fr: 'Terrasse Océan 400 m²', ar: 'شرفة مطلة على المحيط', en: '400 sqm Ocean Deck' },
        { fr: 'Fibre dédiée 1 Gbps', ar: 'أنترنت ألياف بصرية 1 جيجا', en: '1 Gbps Dedicated Fiber' },
        { fr: 'Régie lumière intégrée', ar: 'نظام إضاءة مدمج', en: 'Integrated Lighting Rig' },
      ],
      bookedDates: ['2026-12-12', '2026-12-20'],
      imageUrl: '/src/assets/images/venue_corniche_rooftop_1796308120130.jpg',
    },
    {
      id: 'ven_cfc_auditorium',
      name: {
        fr: 'CFC Executive Auditorium',
        ar: 'مدرج القطب المالي الدار البيضاء',
        en: 'CFC Executive Auditorium',
      },
      city: 'casablanca',
      district: { fr: 'Casablanca Finance City', ar: 'القطب المالي للدار البيضاء', en: 'Casablanca Finance City' },
      type: { fr: 'Auditorium & Congrès', ar: 'مدرج مؤتمرات', en: 'Conference Auditorium' },
      capacitySeated: 550,
      capacityCocktail: 700,
      basePriceMAD: 72000,
      ownerId: 'usr_venue_01',
      ownerName: 'CFC Venues Group',
      description: {
        fr: 'Auditorium modulaire au cœur du pôle financier, équipé d’un mur LED 12 mètres, cabines de traduction simultanée et foyer networking.',
        ar: 'مدرج متطور في قلب القطب المالي، مجهز بشاشة LED بطول 12 متراً ومقصورات ترجمة فورية وفضاء للتواصل.',
        en: 'Modular auditorium inside Morocco’s financial hub with a 12m LED wall, simultaneous translation booths, and executive networking foyer.',
      },
      amenities: [
        { fr: 'Mur LED 4K 12m', ar: 'شاشة LED 4K', en: '12m 4K LED Wall' },
        { fr: '4 cabines traduction', ar: '4 مقصورات ترجمة', en: '4 Translation Booths' },
        { fr: 'Accès héliport / Tram', ar: 'قرب محطة الترامواي', en: 'Direct Tram & VIP Drop-off' },
      ],
      bookedDates: ['2026-12-15'],
      imageUrl: '/src/assets/images/event_tech_summit_1796308120139.jpg',
    },
    {
      id: 'ven_palmeraie_marrakech',
      name: {
        fr: 'Domaine Dar Al Noor',
        ar: 'ضيعة دار النور النخيل',
        en: 'Domaine Dar Al Noor',
      },
      city: 'marrakech',
      district: { fr: 'Palmeraie', ar: 'النخيل', en: 'Palmeraie' },
      type: { fr: 'Domaine & Jardins', ar: 'ضيعة وحدائق خاصة', en: 'Private Garden Estate' },
      capacitySeated: 350,
      capacityCocktail: 600,
      basePriceMAD: 95000,
      ownerId: 'usr_venue_01',
      ownerName: 'Dar Al Noor Estates',
      description: {
        fr: 'Trois hectares d’oliviers centenaires, bassins éclairés aux chandelles et tente caïdale contemporaine pour mariages royaux et sommets privés.',
        ar: 'ثلاثة هكتارات من أشجار الزيتون، أحواض مضاءة بالشموع وخيام فاخرة لحفلات الزفاف والقمم الخاصة.',
        en: 'Three hectares of olive groves, candlelit reflecting pools, and bespoke reception pavilions for destination weddings and summits.',
      },
      amenities: [
        { fr: 'Hébergement 18 suites', ar: 'إقامة 18 جناحاً', en: '18 On-site Suites' },
        { fr: 'Groupe électrogène 250kVA', ar: 'مولد كهربائي احتياطي', en: '250kVA Backup Power' },
        { fr: 'Piscine miroir 40m', ar: 'مسبح عاكس 40 متر', en: '40m Reflecting Pool' },
      ],
      bookedDates: ['2026-12-26'],
      imageUrl: '/src/assets/images/venue_palmeraie_pavilion_1796310467051.jpg',
    },
    {
      id: 'ven_rabat_chella',
      name: {
        fr: 'Pavillon Souissi Diplomate',
        ar: 'جناح السويسي الدبلوماسي',
        en: 'Souissi Diplomatic Pavilion',
      },
      city: 'rabat',
      district: { fr: 'Souissi', ar: 'السويسي', en: 'Souissi' },
      type: { fr: 'Villa Institutionnelle', ar: 'فيلا مؤسساتية', en: 'Institutional Villa' },
      capacitySeated: 200,
      capacityCocktail: 320,
      basePriceMAD: 52000,
      ownerId: 'usr_venue_01',
      ownerName: 'Rabat Prestige Venues',
      description: {
        fr: 'Cadre confidentiel et sécurisé au cœur du quartier diplomatique pour forums ministériels, conseils d’administration et dîners officiels.',
        ar: 'فضاء هادئ ومؤمن في قلب الحي الدبلوماسي للمنتديات الرسمية ومجالس الإدارة.',
        en: 'Discreet, high-security estate in Rabat’s diplomatic district tailored for forums, board retreats, and official dinners.',
      },
      amenities: [
        { fr: 'Périmètre sécurisé', ar: 'محيط أمني خاص', en: 'Secured Perimeter' },
        { fr: 'Salon presse dédié', ar: 'قاعة صحافة مجهزة', en: 'Dedicated Press Room' },
        { fr: 'Jardin andalou', ar: 'حديقة أندلسية', en: 'Andalusian Courtyard' },
      ],
      bookedDates: [],
      imageUrl: '/src/assets/images/venue_souissi_salon_1796310466869.jpg',
    },
  ];

  const events: EventItem[] = [
    {
      id: 'evt_casa_gala',
      title: {
        fr: 'Nuit d’Or de Casablanca — Gala Annuel des Décideurs',
        ar: 'ليلة الدار البيضاء الذهبية — الحفل السنوي لصنّاع القرار',
        en: 'Casablanca Golden Gala — Annual Leaders Night',
      },
      subtitle: {
        fr: 'Dîner gastronomique, orchestre symphonique et remise des Trophées Atlas',
        ar: 'عشاء فاخر، أوركسترا سيمفونية وتوزيع جوائز الأطلس',
        en: 'Black-tie gastronomy dinner, live symphony, and Atlas Leadership Awards',
      },
      description: {
        fr: 'Le rendez-vous emblématique de la fin d’année sur la Corniche de Casablanca réunissant dirigeants, investisseurs et figures culturelles dans une verrière panoramique face à l’Atlantique.',
        ar: 'الموعد السنوي الأبرز على كورنيش الدار البيضاء يجمع القادة والمستثمرين والشخصيات الثقافية في فضاء زجاجي مطل على المحيط.',
        en: 'Casablanca’s signature year-end black-tie gathering uniting executives, investors, and cultural patrons inside an oceanfront glass pavilion.',
      },
      category: 'gala',
      city: 'casablanca',
      district: { fr: 'Corniche Aïn Diab', ar: 'كورنيش عين الذئاب', en: 'Corniche Aïn Diab' },
      date: '2026-12-19',
      time: '20:00',
      venueId: 'ven_corniche_sky',
      venueName: 'Pavillon Atlantique Aïn Diab',
      organizerId: 'usr_org_01',
      organizerName: 'Maison Anfa Productions',
      priceMAD: 1850,
      vipPriceMAD: 3400,
      corporatePriceMAD: 18000,
      capacity: 260,
      seatsSold: 194,
      status: 'published',
      imageUrl: '/src/assets/images/hero_casablanca_gala_1796308120387.jpg',
      highlights: [
        { fr: 'Menu 5 temps Dar Zellige', ar: 'قائمة طعام من 5 أطباق', en: '5-course Dar Zellige menu' },
        { fr: 'Voiturier & accueil protocole', ar: 'استقبال البروتوكول وركن السيارات', en: 'Valet & protocol welcome' },
      ],
    },
    {
      id: 'evt_cfc_summit',
      title: {
        fr: 'Morocco Tech & FinTech Summit 2026',
        ar: 'قمة المغرب للتكنولوجيا والتكنولوجيا المالية 2026',
        en: 'Morocco Tech & FinTech Summit 2026',
      },
      subtitle: {
        fr: 'Conférences IA, capital-risque africain et démonstrations live à CFC',
        ar: 'ندوات الذكاء الاصطناعي، الاستثمار الجريء وعروض مباشرة بالقطب المالي',
        en: 'AI keynotes, African venture panels, and live product showcases at CFC',
      },
      description: {
        fr: 'Deux jours de plénières de haut niveau à Casablanca Finance City avec 40 intervenants internationaux, sessions B2B curatées et salon investisseurs.',
        ar: 'يومان من الجلسات رفيعة المستوى في القطب المالي للدار البيضاء بمشاركة 40 متحدثاً دولياً ولقاءات أعمال موجهة.',
        en: 'Two days of executive keynotes at Casablanca Finance City featuring 40 international speakers, curated B2B matchmaking, and investor lounges.',
      },
      category: 'conference',
      city: 'casablanca',
      district: { fr: 'Casablanca Finance City', ar: 'القطب المالي', en: 'Casablanca Finance City' },
      date: '2026-12-16',
      time: '09:00',
      venueId: 'ven_cfc_auditorium',
      venueName: 'CFC Executive Auditorium',
      organizerId: 'usr_org_01',
      organizerName: 'Maison Anfa Productions',
      priceMAD: 1200,
      vipPriceMAD: 2600,
      corporatePriceMAD: 14500,
      capacity: 550,
      seatsSold: 412,
      status: 'published',
      imageUrl: '/src/assets/images/event_tech_summit_1796308120139.jpg',
      highlights: [
        { fr: 'Traduction simultanée FR/AR/EN', ar: 'ترجمة فورية ثلاثية اللغات', en: 'FR/AR/EN live translation' },
        { fr: 'Accès Deal Room', ar: 'الولوج لقاعة الصفقات', en: 'Investor Deal Room access' },
      ],
    },
    {
      id: 'evt_royal_showcase',
      title: {
        fr: 'Salon Haute Réception & Mariages d’Anfa',
        ar: 'معرض حفلات الاستقبال الراقية والزفاف بأنفا',
        en: 'Anfa Haute Reception & Bridal Showcase',
      },
      subtitle: {
        fr: 'Scénographies florales, haute gastronomie et créations caftan sur mesure',
        ar: 'عروض الديكور الزهري، فنون الضيافة وتصاميم القفطان الفاخرة',
        en: 'Architectural florals, gourmet tastings, and bespoke couture presentations',
      },
      description: {
        fr: 'Une soirée privée dédiée aux futurs mariés et planificateurs exigeants : dégustations exclusives, défilé de scénographies lumineuses et rencontres directes avec nos maîtres artisans.',
        ar: 'أمسية خاصة لاكتشاف أحدث تصاميم حفلات الزفاف الفاخرة مع تذوق حصري ولقاءات مباشرة مع كبار المبدعين.',
        en: 'An intimate evening showcase for discerning hosts featuring live table scapes, culinary tastings, and private consultations with top Moroccan artisans.',
      },
      category: 'wedding',
      city: 'casablanca',
      district: { fr: 'Anfa Supérieur', ar: 'أنفا العليا', en: 'Upper Anfa' },
      date: '2026-12-22',
      time: '18:30',
      venueId: 'ven_anfa_palace',
      venueName: 'Palais d’Anfa — Grand Salon',
      organizerId: 'usr_org_01',
      organizerName: 'Maison Anfa Productions',
      priceMAD: 750,
      vipPriceMAD: 1600,
      corporatePriceMAD: 9000,
      capacity: 180,
      seatsSold: 132,
      status: 'published',
      imageUrl: '/src/assets/images/event_luxury_wedding_1796308120957.jpg',
      highlights: [
        { fr: 'Dégustation menu royal', ar: 'تذوق القائمة الملكية', en: 'Royal menu tasting' },
        { fr: 'Consultation scénographe incluse', ar: 'استشارة ديكور مجانية', en: '1-on-1 scenography consult' },
      ],
    },
    {
      id: 'evt_marrakech_symphony',
      title: {
        fr: 'Nocturne Andalouse sous les Oliviers',
        ar: 'ليلة الطرب الأندلسي تحت أشجار الزيتون',
        en: 'Andalusian Nocturne Under the Olive Groves',
      },
      subtitle: {
        fr: 'Concert acoustique aux chandelles et réception privée à la Palmeraie',
        ar: 'حفل موسيقي على ضوء الشموع واستقبال خاص بالنخيل',
        en: 'Candlelit acoustic concert and private courtyard reception in Palmeraie',
      },
      description: {
        fr: 'Une immersion acoustique d’exception réunissant luth, quatuor à cordes et gastronomie marocaine revisitée dans les jardins de Dar Al Noor.',
        ar: 'تجربة موسيقية استثنائية تجمع العود والرباعي الوتري وفن الطبخ المغربي الأصيل في حدائق دار النور.',
        en: 'An acoustic evening pairing oud and string quartet ensembles with refined Moroccan gastronomy across candlelit olive gardens.',
      },
      category: 'cultural',
      city: 'marrakech',
      district: { fr: 'Palmeraie', ar: 'النخيل', en: 'Palmeraie' },
      date: '2026-12-27',
      time: '19:30',
      venueId: 'ven_palmeraie_marrakech',
      venueName: 'Domaine Dar Al Noor',
      organizerId: 'usr_org_01',
      organizerName: 'Maison Anfa Productions',
      priceMAD: 1450,
      vipPriceMAD: 2800,
      corporatePriceMAD: 15000,
      capacity: 220,
      seatsSold: 165,
      status: 'published',
      highlights: [
        { fr: 'Acoustique naturelle en plein air', ar: 'صوتيات طبيعية في الهواء الطلق', en: 'Open-air acoustic stage' },
        { fr: 'Transfert navette VIP', ar: 'نقل خاص لكبار الشخصيات', en: 'VIP chauffeur transfer' },
      ],
    },
  ];

  const providers: ProviderItem[] = [
    {
      id: 'prv_dar_zellige',
      name: {
        fr: 'Dar Zellige Haute Gastronomie',
        ar: 'دار الزليج لفنون الطبخ الرفيع',
        en: 'Dar Zellige Haute Gastronomy',
      },
      discipline: 'catering',
      city: 'casablanca',
      startingPriceMAD: 450,
      ownerId: 'usr_prov_01',
      leadTimeDays: 10,
      completedEvents: 318,
      description: {
        fr: 'Brigade de chefs franco-marocains dédiée aux dîners de gala, cocktails dînatoires et réceptions diplomatiques jusqu’à 1 200 couverts.',
        ar: 'فريق طهاة مغربي فرنسي متخصص في حفلات العشاء الكبرى والاستقبالات الدبلوماسية حتى 1200 ضيف.',
        en: 'Franco-Moroccan culinary brigade delivering plated black-tie dinners and diplomatic receptions for up to 1,200 guests.',
      },
      packages: [
        { name: { fr: 'Cocktail Exécutif (par pers.)', ar: 'كوكتيل تنفيذي (للفرد)', en: 'Executive Cocktail (per guest)' }, priceMAD: 450 },
        { name: { fr: 'Dîner Gala 4 Temps (par pers.)', ar: 'عشاء فاخر 4 أطباق (للفرد)', en: '4-Course Gala Dinner (per guest)' }, priceMAD: 890 },
        { name: { fr: 'Banquet Royal Signature (par pers.)', ar: 'مأدبة ملكية فاخرة (للفرد)', en: 'Signature Royal Banquet (per guest)' }, priceMAD: 1350 },
      ],
      imageUrl: '/src/assets/images/provider_gastronomy_1796308120223.jpg',
    },
    {
      id: 'prv_atlas_av',
      name: {
        fr: 'Atlas Stage & LED Architecture',
        ar: 'أطلس للهندسة الصوتية والشاشات',
        en: 'Atlas Stage & LED Architecture',
      },
      discipline: 'audiovisual',
      city: 'casablanca',
      startingPriceMAD: 24000,
      ownerId: 'usr_prov_01',
      leadTimeDays: 7,
      completedEvents: 214,
      description: {
        fr: 'Ingénierie sonore L-Acoustics, murs LED pitch 2.6mm, éclairage architectural DMX et captation multi-caméras 4K.',
        ar: 'هندسة صوتية احترافية، شاشات LED عالية الدقة، إضاءة معمارية وبث مباشر بكاميرات 4K.',
        en: 'L-Acoustics line-array audio, 2.6mm pitch LED walls, architectural DMX lighting, and 4K multi-camera broadcast.',
      },
      packages: [
        { name: { fr: 'Pack Conférence CFC (jusqu’à 300 pl.)', ar: 'باقة مؤتمر حتى 300 شخص', en: 'Conference Rig (up to 300 pax)' }, priceMAD: 24000 },
        { name: { fr: 'Scène Gala & Mur LED 8m', ar: 'منصة حفل وشاشة 8 أمتار', en: 'Gala Stage & 8m LED Wall' }, priceMAD: 52000 },
      ],
    },
    {
      id: 'prv_maison_lumiere',
      name: {
        fr: 'Atelier Majorelle Scénographie',
        ar: 'محترف ماجوريل للسينوغرافيا',
        en: 'Atelier Majorelle Scenography',
      },
      discipline: 'scenography',
      city: 'marrakech',
      startingPriceMAD: 32000,
      ownerId: 'usr_prov_01',
      leadTimeDays: 14,
      completedEvents: 176,
      description: {
        fr: 'Direction artistique, architecture florale sur mesure, mobilier laiton et velours noir, et installations lumineuses immersives.',
        ar: 'إدارة فنية، تصميم زهري مخصص، أثاث فاخر من النحاس والمخمل وإضاءة غامرة.',
        en: 'Art direction, bespoke floral architecture, custom brass & obsidian furniture, and atmospheric candlelit installations.',
      },
      packages: [
        { name: { fr: 'Scénographie Cocktail 150 pers.', ar: 'ديكور استقبال 150 شخص', en: 'Cocktail Scenography (150 pax)' }, priceMAD: 32000 },
        { name: { fr: 'Décor Grand Gala 400 pers.', ar: 'ديكور حفل كبير 400 شخص', en: 'Grand Gala Design (400 pax)' }, priceMAD: 78000 },
      ],
    },
    {
      id: 'prv_maghreb_protocole',
      name: {
        fr: 'Anfa Protocole & Sécurité VIP',
        ar: 'أنفا للبروتوكول والأمن الخاص',
        en: 'Anfa Protocol & VIP Security',
      },
      discipline: 'security',
      city: 'casablanca',
      startingPriceMAD: 12000,
      ownerId: 'usr_prov_01',
      leadTimeDays: 5,
      completedEvents: 405,
      description: {
        fr: 'Accueil protocolaire bilingue/trilingue, contrôle d’accès par badges QR chiffrés, gestion flux VIP et coordination sécurité.',
        ar: 'استقبال بروتوكولي متعدد اللغات، مراقبة الولوج برموز QR وتأمين مسارات كبار الشخصيات.',
        en: 'Multilingual protocol hosts, encrypted QR access control, executive close protection, and discreet crowd flow management.',
      },
      packages: [
        { name: { fr: 'Équipe Accueil & QR (6 agents)', ar: 'فريق الاستقبال والأمن (6 عناصر)', en: 'Protocol & QR Team (6 agents)' }, priceMAD: 12000 },
        { name: { fr: 'Dispositif Sommet Complet (16 agents)', ar: 'تأمين قمة متكامل (16 عنصراً)', en: 'Full Summit Detail (16 agents)' }, priceMAD: 29000 },
      ],
    },
  ];

  const bookings: BookingItem[] = [
    {
      id: 'bkg_seed_01',
      reference: 'EP-CASA-8412',
      eventId: 'evt_casa_gala',
      eventTitle: events[0].title,
      eventDate: events[0].date,
      venueName: events[0].venueName,
      city: 'casablanca',
      userId: 'usr_client_01',
      attendeeName: 'Salma Bennani',
      attendeeEmail: 'salma.bennani@atlascorp.ma',
      attendeePhone: '+212 6 61 42 88 10',
      company: 'Atlas Advisory',
      tier: 'vip',
      quantity: 2,
      unitPriceMAD: 3400,
      subtotalMAD: 6800,
      tvaMAD: 1360,
      totalMAD: 8160,
      status: 'confirmed',
      createdAt: '2026-11-28T14:20:00.000Z',
    },
  ];

  const quotes: QuoteItem[] = [
    {
      id: 'qte_seed_01',
      reference: 'DEV-CASA-3091',
      requesterId: 'usr_client_01',
      requesterName: 'Salma Bennani',
      requesterEmail: 'salma.bennani@atlascorp.ma',
      requesterPhone: '+212 6 61 42 88 10',
      targetType: 'venue',
      targetId: 'ven_anfa_palace',
      targetName: 'Palais d’Anfa — Grand Salon',
      ownerId: 'usr_venue_01',
      city: 'casablanca',
      eventDate: '2027-01-22',
      guestCount: 280,
      budgetMAD: 165000,
      proposedPriceMAD: 158000,
      eventType: { fr: 'Lancement Produit Corporate', ar: 'إطلاق منتج للشركات', en: 'Corporate Product Launch' },
      notes: 'Besoin de privatisation complète journée + soirée avec accès technique dès la veille 18h.',
      responseNote: 'Disponible le 22 janvier. Tarif préférentiel incluant installation J-1 dès 18h00.',
      status: 'quoted',
      createdAt: '2026-11-30T10:15:00.000Z',
    },
  ];

  return { users, events, venues, providers, bookings, quotes };
}

class JsonStore {
  private data: DatabaseSchema;

  constructor() {
    ensureDirectoryBoundary();
    if (fs.existsSync(DB_PATH)) {
      try {
        const raw = fs.readFileSync(DB_PATH, 'utf8');
        this.data = JSON.parse(raw) as DatabaseSchema;
        const seedVenues = createInitialSeed().venues;
        let updated = false;
        for (const v of this.data.venues) {
          if (!v.imageUrl) {
            const match = seedVenues.find((sv) => sv.id === v.id);
            if (match?.imageUrl) {
              v.imageUrl = match.imageUrl;
              updated = true;
            }
          }
        }
        if (updated) this.persist();
      } catch {
        this.data = createInitialSeed();
        this.persist();
      }
    } else {
      this.data = createInitialSeed();
      this.persist();
    }
  }

  private persist(): void {
    ensureDirectoryBoundary();
    const tempPath = path.resolve(DATA_DIR, `eventpro.${process.pid}.tmp`);
    fs.writeFileSync(tempPath, JSON.stringify(this.data, null, 2), 'utf8');
    fs.renameSync(tempPath, DB_PATH);
  }

  getAll(): DatabaseSchema {
    return this.data;
  }

  mutate(fn: (db: DatabaseSchema) => void): void {
    fn(this.data);
    this.persist();
  }
}

export const dbStore = new JsonStore();
