import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

/* =====================================================================
   SETTINGS (Cost Optimized, Fast & Hard-Locked Model)
   ===================================================================== */
const MODEL = 'gemini-3.5-flash-lite'; // Hard-locked: sabse fast aur sasta model
const MAX_ROUNDS = 2;                   // 1 single call; fail hone par sirf 1 retry round
const CALL_TIMEOUT_MS = 12000;          // 12 second timeout
const MAX_OUTPUT_TOKENS = 560;          // 1 to 8 lines ke liye proper token cap (8-line review cut na ho)
const HISTORY_SIZE = 120;               // Server memory: pichhle 120 reviews track honge
const RECENT_WINDOW = 25;               // Lagatar 25-50 reviews me pattern repeat nahi hoga

/* =====================================================================
   BUSINESS PACK  (Client: Rudra Collection, Rishikesh, Uttarakhand)
   Verified Address: 7, Railway Station Rd, Swarnim, Manvendera Nagar,
                     Rishikesh, Uttarakhand 249201
   Verified Phone: +91 82181 65470 | Place ID: ChIJF0JRlGsXCTkRUPV1i4fuKI0
   Established: Early 2022 | Category: Ethnic & Readymade Clothing Store
   Complete Offerings Analyzed from Google Profile:
   1. Ethnic & Party Wear:
      - Suits (Unstitched & Readymade)
      - Sarees & Lehengas
      - Anarkalis & Farshi Suits
      - Party Gowns & Indo-Western Dresses
   2. Everyday & Casual Styles:
      - Co-ord Sets & Short Kurti-Plazzo Sets
      - Leggings & Readymade Blouses
   3. Signature Fabrics:
      - Cotton, Crepe, Organza, Muslin, Tissue, Rayon, Cambric & Chanderi
   4. Shopping Experience & Accuracy Guardrails:
      - Trendy festive arrivals, breathable fabric quality, polite helpful staff,
        reasonable rates & convenient Railway Station Road / Manvendera Nagar location
      - Policy Accuracy: Never falsely claim Cash on Delivery or Free Returns on
        remote WhatsApp/Instagram orders
   ===================================================================== */
const OWNER_NAME = process.env.OWNER_NAME || 'Rudra Collection team';
const SHOP_WORD = 'ethnic and readymade clothing store';
const PRODUCT_WORD = 'unstitched or readymade suits, sarees, lehengas, Anarkalis, Farshi suits, Indo-Western gowns, co-ord sets, kurti-plazzo sets or readymade blouses';

// Product & Collection Category groups (MODEL_SERIES):
const MODEL_SERIES = [
  { n: 'suit|suits|unstitched|readymade suit|cotton suit|muslin|chanderi',     w: 10, variants: [['Unstitched & Readymade Suits', 5], ['Chanderi & Muslin Festive Suit', 4]] },
  { n: 'saree|sarees|lehenga|lehengas|organza|tissue|bridal|wedding',          w: 10, variants: [['Organza & Tissue Saree', 5], ['Festive & Wedding Lehenga', 4]] },
  { n: 'anarkali|farshi|farshi suit|flared suit|festive wear',                 w: 9,  variants: [['Designer Anarkali Suit', 5], ['Trendy Farshi Suit', 4]] },
  { n: 'gown|gowns|indo-western|indo western|party wear|drape',                w: 9,  variants: [['Indo-Western Party Dress', 5], ['Party Wear Gown', 4]] },
  { n: 'co-ord|coord|kurti|plazzo|palazzo|casual|cotton|rayon|cambric',        w: 9,  variants: [['Trendy Co-ord Set', 5], ['Short Kurti-Plazzo Set', 4]] },
  { n: 'legging|leggings|blouse|readymade blouse|daily wear',                  w: 7,  variants: [['Readymade Blouse', 4], ['Comfortable Leggings & Essentials', 3]] },
];

// Dedicated Local SEO Keywords covering Rishikesh, Railway Station Rd, Manvendera Nagar & Uttarakhand
const SEO_KEYWORDS = [
  'best ethnic wear shop in Rishikesh',
  'Rudra Collection Rishikesh Uttarakhand',
  'clothing store on Railway Station Road Rishikesh',
  'unstitched and readymade suits in Rishikesh',
  'sarees and lehengas shop in Manvendera Nagar Rishikesh',
  'Anarkali and Farshi suits in Rishikesh',
  'Indo-Western dresses and gowns in Rishikesh',
  'co-ord sets and kurti plazzo sets in Rishikesh',
  'readymade blouse and leggings shop in Rishikesh',
  'organza and tissue sarees in Rishikesh Uttarakhand',
  'muslin and chanderi suits in Manvendera Nagar',
  'trendy party wear boutique in Rishikesh 249201',
  'best women clothing store near Swarnim Rishikesh',
  'cotton and rayon daily wear kurtis in Rishikesh',
  'festive ethnic collection in Rishikesh Uttarakhand',
  'affordable ethnic clothing store in Rishikesh',
  'ladies ethnic wear on Railway Station Road Rishikesh',
  'top women fashion store in Manvendera Nagar Rishikesh',
];

const KEYWORD_PLACEMENTS = [
  'in the first half of the review (never as the very first words)',
  'somewhere naturally in the middle of the review',
  'near the end of the review',
  'wherever it blends most naturally into a sentence',
];

// Topics: id, prompt text, aur check regex — covering 100% of Rudra Collection's Catalog & Store Experience
const TOPICS = {
  location: {
    id: 'location',
    text: 'the convenient Rishikesh location: easy to spot at 7, Railway Station Road (Swarnim) in Manvendera Nagar, Rishikesh, Uttarakhand',
    must: /rishikesh|railway station|manvendera nagar|swarnim|uttarakhand|249201|location|road|shop|store|market/i,
  },
  suits_collection: {
    id: 'suits_collection',
    text: 'unstitched and readymade suits: fresh colours, flattering cuts and comfortable fabrics in cotton, muslin, cambric, crepe and chanderi',
    must: /suit|suits|unstitched|readymade|cotton|muslin|cambric|crepe|chanderi|dupatta|collection/i,
  },
  sarees_lehengas: {
    id: 'sarees_lehengas',
    text: 'festive sarees and lehengas: lightweight organza and tissue sarees alongside graceful lehengas suited for weddings, pujas and family functions',
    must: /saree|sarees|lehenga|lehengas|organza|tissue|wedding|festive|drape|function|ethnic/i,
  },
  anarkali_farshi: {
    id: 'anarkali_farshi',
    text: 'Anarkalis and trendy Farshi suits: stylish flared Anarkalis and eye-catching Farshi suits with neat fall and modern festive appeal',
    must: /anarkali|anarkalis|farshi|flare|flared|festive|suit|suits|traditional|elegant|design/i,
  },
  gowns_indowestern: {
    id: 'gowns_indowestern',
    text: 'party gowns and Indo-Western dresses: chic evening gowns and fusion Indo-Western outfits that stand out at receptions, birthdays and get-togethers',
    must: /gown|gowns|indo-western|indo western|fusion|party|party wear|dress|dresses|modern|stylish/i,
  },
  coords_kurti_plazzo: {
    id: 'coords_kurti_plazzo',
    text: 'everyday co-ord sets and short kurti-plazzo sets: breezy cotton, rayon and cambric co-ord sets and kurti-plazzo pairs ideal for daily wear and college/office',
    must: /co-ord|coord|kurti|plazzo|palazzo|casual|daily|everyday|office|college|cotton|rayon|comfortable/i,
  },
  leggings_blouses: {
    id: 'leggings_blouses',
    text: 'readymade blouses and leggings: neat, well-stitched readymade blouses in matching festive shades along with stretchable, comfortable leggings',
    must: /blouse|blouses|readymade blouse|legging|leggings|matching|stretch|fit|fitting|comfortable|essential/i,
  },
  fabric_variety: {
    id: 'fabric_variety',
    text: 'rich fabric selection: genuine feel across cotton, crepe, organza, muslin, tissue, rayon, cambric and chanderi that stays breathable and comfortable all day',
    must: /fabric|fabrics|cotton|crepe|organza|muslin|tissue|rayon|cambric|chanderi|soft|breathable|quality|material/i,
  },
  latest_designs: {
    id: 'latest_designs',
    text: 'fresh, trendy festive designs: regularly updated new arrivals (just like their Instagram reels) with modern colour palettes and clean finishing',
    must: /design|designs|latest|trendy|new arrival|new arrivals|fresh|collection|variety|instagram|reels|style|colour|color/i,
  },
  staff_pricing: {
    id: 'staff_pricing',
    text: 'polite staff and fair pricing: patient, courteous staff who show different shades calmly without rushing, paired with reasonable rates for the fabric quality (do not mention exact rupee amounts)',
    must: /staff|team|behav|polite|friendly|helpful|patient|price|pricing|rate|rates|fair|reasonable|affordable|value|worth/i,
  },
  repeat: {
    id: 'repeat',
    text: 'go-to Rishikesh ethnic store: have shopped here for festive and everyday wear before too and always find something fresh to pick up',
    must: /again|regular|always|often|repeat|family|recommend|favourite|favorite|fresh|visit/i,
  },
};

// Frontend rudra-collection-rishikesh/app/page.js ke exact chip labels (strict isolation + single-keyword)
const CHIPS = {
  'Suits (Stitched & Unstitched)': {
    id: 'chip_suits',
    text: 'fresh collection of unstitched and readymade suits in cotton, muslin, crepe, cambric and chanderi',
    must: /suit|suits|unstitched|readymade|cotton|muslin|cambric|crepe|chanderi|dupatta/i,
    forbid: /lehenga|saree|gown|indo-western|indo western|co-ord|coord|legging|blouse/i,
    strictRule: 'Focus strictly on unstitched and readymade suits. Do NOT mention sarees, lehengas, gowns, Indo-Western dresses, co-ord sets, leggings, or blouses.',
    personas: [
      'a woman from Rishikesh shopping for unstitched and readymade suits in muslin and cotton, warm and happy with the fabric feel and prints',
      'a homemaker from Manvendera Nagar picking up chanderi and cambric suits for a family function, practical and appreciative tone',
    ],
    buyerLines: [
      'You bought an unstitched muslin suit and a readymade cotton suit here.',
      'You picked up a festive chanderi suit and everyday cambric suit.',
    ],
    openers: [
      'start with shopping for unstitched or readymade suits at Rudra Collection in Rishikesh',
      'start with the soft cotton, muslin and chanderi suit variety displayed in the store',
      'start with finding fresh colours in readymade and unstitched suits on Railway Station Road',
    ],
    middleFlows: [
      'mention how breathable and soft the cotton, muslin, crepe or chanderi suit fabric felt with clean prints and matching dupattas',
      'describe how patiently the staff opened multiple unstitched and readymade suit sets in different colours without rushing',
    ],
    seoKeywords: [
      'unstitched and readymade suits in Rishikesh',
      'muslin and chanderi suits in Manvendera Nagar',
      'best ethnic wear shop in Rishikesh',
      'Rudra Collection Rishikesh Uttarakhand',
    ],
  },
  'Sarees & Lehengas': {
    id: 'chip_sarees_lehengas',
    text: 'festive organza and tissue sarees alongside graceful wedding and party lehengas',
    must: /saree|sarees|lehenga|lehengas|organza|tissue|drape/i,
    forbid: /co-ord|coord|kurti|plazzo|palazzo|legging|anarkali|farshi|indo-western|indo western/i,
    strictRule: 'Focus strictly on Sarees and Lehengas (organza, tissue, festive & wedding sarees/lehengas). Do NOT mention co-ord sets, kurti-plazzo, leggings, Anarkalis, Farshi suits, or Indo-Western.',
    personas: [
      'a shopper in Rishikesh buying an organza/tissue saree and festive lehenga for a family wedding, warm and pleased tone',
      'a woman visiting Railway Station Road for lightweight festive sarees, happy with the drape and colour options',
    ],
    buyerLines: [
      'You bought a lightweight organza / tissue saree for a wedding function.',
      'You shopped for a festive lehenga and saree for a family celebration.',
    ],
    openers: [
      'start with looking for festive sarees or lehengas at Rudra Collection',
      'start with the lightweight organza and tissue saree collection in Rishikesh',
      'start with picking out a wedding lehenga or festive saree in Manvendera Nagar',
    ],
    middleFlows: [
      'highlight how gracefully the organza and tissue sarees draped and how rich the festive lehenga shades looked in person',
      'mention how helpful the staff were in showing different saree borders and lehenga styles within a reasonable budget',
    ],
    seoKeywords: [
      'sarees and lehengas shop in Manvendera Nagar Rishikesh',
      'organza and tissue sarees in Rishikesh Uttarakhand',
      'best ethnic wear shop in Rishikesh',
      'Rudra Collection Rishikesh Uttarakhand',
    ],
  },
  'Anarkalis & Farshi Suits': {
    id: 'chip_anarkali_farshi',
    text: 'stylish flared Anarkalis and trendy Farshi suits for festive and family occasions',
    must: /anarkali|anarkalis|farshi|flared|flare/i,
    forbid: /saree|lehenga|co-ord|coord|legging|blouse|indo-western|indo western|kurti-plazzo/i,
    strictRule: 'Focus strictly on Anarkalis and Farshi suits. Do NOT mention sarees, lehengas, co-ord sets, kurti-plazzo, leggings, blouses, or Indo-Western dresses.',
    personas: [
      'a young woman from Rishikesh who picked up a trendy Farshi suit and flared Anarkali for a festive function, upbeat and satisfied tone',
      'a shopper who loved the royal drape of their Farshi suits and Anarkalis after spotting new arrivals online, warm and genuine tone',
    ],
    buyerLines: [
      'You bought a trendy Farshi suit for a family celebration.',
      'You picked up a flared festive Anarkali suit here.',
    ],
    openers: [
      'start with trying on Farshi suits or Anarkalis at Rudra Collection in Rishikesh',
      'start with how nicely the flared Anarkali or Farshi suit fell when tried on',
    ],
    middleFlows: [
      'highlight the graceful flare, soft lining and rich festive finishing on their Anarkalis and trendy Farshi suits',
      'mention how fresh the colour combinations were and how neatly the silhouette looked without feeling heavy',
    ],
    seoKeywords: [
      'Anarkali and Farshi suits in Rishikesh',
      'festive ethnic collection in Rishikesh Uttarakhand',
      'best ethnic wear shop in Rishikesh',
      'Rudra Collection Rishikesh Uttarakhand',
    ],
  },
  'Gowns & Indo-Western': {
    id: 'chip_gowns_indowestern',
    text: 'chic party wear gowns and stylish Indo-Western dresses for receptions and celebrations',
    must: /gown|gowns|indo-western|indo western|fusion|party wear|party dress/i,
    forbid: /saree|lehenga|farshi|legging|blouse|kurti-plazzo|co-ord|coord/i,
    strictRule: 'Focus strictly on Party Gowns and Indo-Western dresses. Do NOT mention sarees, lehengas, Farshi suits, co-ord sets, kurti-plazzo, leggings, or blouses.',
    personas: [
      'a college student or young professional in Rishikesh buying an Indo-Western dress and party gown for an evening celebration, lively and clear tone',
      'a shopper looking for modern fusion wear in Rishikesh who was happy to find trendy gowns right on Railway Station Road',
    ],
    buyerLines: [
      'You bought an Indo-Western party dress for an evening function.',
      'You picked up a stylish party wear gown here.',
    ],
    openers: [
      'start with shopping for an Indo-Western dress or party gown in Rishikesh',
      'start with finding fresh, modern party gowns and Indo-Western styles at Rudra Collection',
    ],
    middleFlows: [
      'highlight the modern cuts, smooth crepe/organza drape and clean finishing on their party gowns and Indo-Western outfits',
      'mention how nice it is to find contemporary Indo-Western party wear right in Manvendera Nagar without travelling out of town',
    ],
    seoKeywords: [
      'Indo-Western dresses and gowns in Rishikesh',
      'trendy party wear boutique in Rishikesh 249201',
      'best women clothing store near Swarnim Rishikesh',
      'Rudra Collection Rishikesh Uttarakhand',
    ],
  },
  'Co-ord & Kurti-Plazzo Sets': {
    id: 'chip_coords_kurti',
    text: 'breezy co-ord sets and comfortable short kurti-plazzo sets in cotton, rayon and cambric',
    must: /co-ord|coord|kurti|plazzo|palazzo|casual|daily wear/i,
    forbid: /lehenga|saree|bridal|farshi|blouse|gown/i,
    strictRule: 'Focus strictly on Co-ord sets and Short Kurti-Plazzo sets for everyday/casual wear. Do NOT mention lehengas, sarees, Farshi suits, gowns, or readymade blouses.',
    personas: [
      'a working woman from Rishikesh picking up breezy cotton and rayon co-ord sets and short kurti-plazzo sets for daily wear, crisp and pleased tone',
      'a college shopper buying casual cambric kurti-plazzo sets and trendy co-ords, relaxed and genuine tone',
    ],
    buyerLines: [
      'You bought a comfortable cotton co-ord set and a short kurti-plazzo set.',
      'You picked up everyday rayon and cambric kurti-plazzo sets here.',
    ],
    openers: [
      'start with picking up everyday co-ord sets or short kurti-plazzo sets at Rudra Collection',
      'start with how breathable and smart their casual cotton and rayon co-ord sets feel',
    ],
    middleFlows: [
      'highlight the soft cotton, rayon and cambric fabric that stays comfortable through long days in Rishikesh',
      'mention the trendy prints, neat stitching and easy everyday styling of their co-ord sets and short kurti-plazzo sets',
    ],
    seoKeywords: [
      'co-ord sets and kurti plazzo sets in Rishikesh',
      'cotton and rayon daily wear kurtis in Rishikesh',
      'clothing store on Railway Station Road Rishikesh',
      'Rudra Collection Rishikesh Uttarakhand',
    ],
  },
  'Leggings & Blouses': {
    id: 'chip_leggings_blouses',
    text: 'well-stitched readymade blouses in festive shades and comfortable everyday leggings',
    must: /blouse|blouses|legging|leggings/i,
    forbid: /lehenga|anarkali|farshi|gown|indo-western|indo western|co-ord|coord/i,
    strictRule: 'Focus strictly on Readymade Blouses and Leggings. Do NOT mention lehengas, Anarkalis, Farshi suits, gowns, Indo-Western dresses, or co-ord sets.',
    personas: [
      'a shopper in Rishikesh who needed a matching readymade blouse urgently before a family function and also picked up leggings, relieved and appreciative tone',
      'a local customer buying comfortable stretchable leggings and neat readymade blouses in Manvendera Nagar',
    ],
    buyerLines: [
      'You picked up a matching readymade blouse and comfortable leggings here.',
      'You bought readymade festive blouses in two shades.',
    ],
    openers: [
      'start with finding a matching readymade blouse or comfortable leggings at Rudra Collection',
      'start with how neatly stitched and comfortable the readymade blouses and leggings were',
    ],
    middleFlows: [
      'highlight the clean fitting, good colour match and comfortable fabric of their readymade blouses and stretchable leggings',
    ],
    seoKeywords: [
      'readymade blouse and leggings shop in Rishikesh',
      'ladies ethnic wear on Railway Station Road Rishikesh',
      'Rudra Collection Rishikesh Uttarakhand',
    ],
  },
  'Premium Fabrics': {
    id: 'chip_fabrics',
    text: 'rich variety of fabrics including cotton, crepe, organza, muslin, tissue, rayon, cambric and chanderi',
    must: /fabric|fabrics|cotton|crepe|organza|muslin|tissue|rayon|cambric|chanderi|material|soft|breathable/i,
  },
  'Latest Festive Designs': {
    id: 'chip_designs',
    text: 'fresh, trendy festive arrivals and modern colour combinations with neat finishing',
    must: /design|designs|latest|trendy|new arrival|fresh|collection|variety|festive|style|instagram/i,
  },
  'Polite Staff & Fair Rates': {
    id: 'chip_staff_rates',
    text: 'polite, patient staff behaviour and fair, reasonable pricing for the quality offered',
    must: /staff|team|behav|polite|friendly|helpful|patient|price|pricing|rate|rates|fair|reasonable|affordable|value/i,
  },
  'Railway Station Rd Rishikesh': {
    id: 'chip_location',
    text: 'easy-to-reach ethnic clothing store at 7, Railway Station Road, Swarnim, Manvendera Nagar, Rishikesh',
    must: /rishikesh|railway station|manvendera nagar|swarnim|uttarakhand|location|road|shop|store/i,
  },
};

const ALL_TOPICS = [
  'location', 'suits_collection', 'sarees_lehengas', 'anarkali_farshi',
  'gowns_indowestern', 'coords_kurti_plazzo', 'leggings_blouses',
  'fabric_variety', 'latest_designs', 'staff_pricing', 'repeat',
];

// Neutral supporting topics safe to pair with ANY product chip (never introduces another garment category)
const SUPPORTING_TOPICS = [
  'location', 'fabric_variety', 'latest_designs', 'staff_pricing', 'repeat',
];

// Socio-Economic Class Matrix (Rishikesh, Haridwar, Dehradun & Uttarakhand shopper diversity)
const PERSONAS = [
  { id: 'rishikesh_festive', cls: 'upper', text: 'a woman from Rishikesh shopping for festive wear like Anarkalis, Farshi suits, sarees or lehengas, warm and appreciative tone' },
  { id: 'local_manvendera', cls: 'mass', text: 'a local resident from Manvendera Nagar / Railway Station Road Rishikesh, speaks plain and natural, short sentences, a little loose grammar is fine' },
  { id: 'working_woman', cls: 'upper', text: 'a working professional in Rishikesh picking up breezy cotton/rayon co-ord sets and kurti-plazzo sets for office and daily wear, crisp and clear tone' },
  { id: 'insta_shopper', cls: 'upper', text: 'someone who spotted Rudra Collection’s new arrivals on Instagram and visited the store near Swarnim on Railway Station Road, pleased with the trendy designs' },
  { id: 'family_shopper', cls: 'middle', text: 'a family shopper buying unstitched muslin/chanderi suits and readymade blouses for a wedding celebration, practical and happy with the fair rates' },
  { id: 'college_girl', cls: 'middle', text: 'a college student from Rishikesh picking out an Indo-Western dress or party gown, upbeat, casual and genuine tone' },
  { id: 'blunt', cls: 'mass', text: 'a straightforward no-nonsense shopper, few words, says only what mattered about fabric, designs and staff' },
  { id: 'regular', cls: 'middle', text: 'a repeat shopper who visits Rudra Collection whenever fresh festive stock arrives, trusting and natural tone' },
];

const WRITING_STYLES = [
  'neat spelling and proper grammar',
  'casual WhatsApp-style typing, relaxed',
  'all small letters, casual typing, no capital letters',
  'simple and direct everyday typing',
];

const HINGLISH_LEVELS = [
  'mostly Hindi words, only a few English words like suits, saree, lehenga, Anarkali, co-ord set, fabric, staff, price',
  'half Hindi, half English words',
  'Hindi grammar but many common English words mixed in',
];

const OPENERS = [
  'start with what you shopped for (suits, saree, lehenga, Anarkali, Farshi suit, Indo-Western gown or co-ord set)',
  'start with visiting Rudra Collection on Railway Station Road in Manvendera Nagar, Rishikesh',
  'start with how fresh and trendy the festive designs looked in the store',
  'start with the soft cotton, muslin, organza or chanderi fabric quality',
  'start with how politely and patiently the staff showed different outfits',
  'start in the middle of a thought, casually',
  'start with spotting their new arrivals and visiting the shop near Swarnim',
  'start with your plain verdict in your own words',
];

// Middle-Part Story Diversity
const MIDDLE_FLOWS = [
  'mention how breathable and rich the cotton, crepe, organza, muslin, tissue or chanderi fabric felt in person',
  'highlight finding both everyday co-ord/kurti-plazzo sets and festive Anarkalis, Farshi suits, sarees or lehengas under one roof',
  'describe how calmly the staff showed multiple colours and sizes without any pressure and offered reasonable rates',
  'talk about the fresh Instagram-worthy festive designs, neat finishing and comfortable fit',
  'focus on how convenient the Railway Station Road, Manvendera Nagar location is for Rishikesh shoppers',
];

const ENDINGS = [
  'end with a small heartfelt thanks to the Rudra Collection team',
  'end by saying you would recommend Rudra Collection to friends and family in Rishikesh',
  'end by saying you will definitely visit again for the next festival or family function',
  'end with a short plain remark about being happy with the outfits picked',
  'end with one line about it being a handy ethnic clothing store on Railway Station Road',
  'just stop naturally after your last point, no wrap-up line',
];

const BUYER_LINES = [
  'You bought unstitched muslin suits and a readymade cotton suit here.',
  'You picked up an organza saree and a matching readymade blouse.',
  'You shopped for a festive Farshi suit and flared Anarkali.',
  'You bought breezy cotton co-ord sets and short kurti-plazzo sets for daily wear.',
  'You picked out a stylish Indo-Western party gown for a family celebration.',
];

// 3 length-varied tone samples per language (short, medium, long feel ke liye)
const EXAMPLES = {
  ENGLISH: [
    'Loved the soft muslin suit and polite staff at Rudra Collection in Rishikesh.',
    'Visited Rudra Collection on Railway Station Road in Manvendera Nagar for a festive Farshi suit and organza saree, the fabrics felt comfortable, designs were fresh and pricing felt fair.',
    'Stopped by Rudra Collection near Swarnim on Railway Station Road in Rishikesh while shopping for a family function and was genuinely pleased with the variety. They had fresh arrivals across unstitched chanderi suits, flared Anarkalis, Indo-Western gowns and breezy cotton co-ord sets for everyday wear. The staff patiently opened different colours so we could compare fabrics like muslin, crepe and organza properly without feeling rushed. Neat finishing, reasonable rates and definitely a nice ethnic wear store to visit in Rishikesh.',
  ],
  HINGLISH: [
    'rishikesh me unstitched cotton suit aur staff ka behaviour dono kaafi achha laga.',
    'railway station road manvendera nagar me Rudra Collection se Farshi suit aur organza saree li thi, fabric soft mila, designs fresh the aur rate bhi sahi laga.',
    'manvendera nagar rishikesh me family function ki shopping ke liye Rudra Collection gayi thi aur collection dekh kar kaafi achha laga. Ek hi jagah par unstitched muslin suits, Anarkali, Farshi suits, party gowns aur daily wear ke liye cotton co-ord sets sab mil gaye. Staff ne bina jaldi kiye sab colours aur fabrics aaram se dikhaye, organza aur chanderi ki quality achhi thi aur price bhi budget me laga, dobara zaroor visit karungi.',
  ],
};

/* =====================================================================
   ENGINE  (Master Length Rotation + Single-Keyword Selection + Strict Alignment)
   ===================================================================== */
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const chance = (p) => Math.random() < p;
const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);
const countWords = (t) => t.trim().split(/\s+/).filter(Boolean).length;

function pickWeighted(items) {
  const total = items.reduce((s, i) => s + i.w, 0);
  let r = Math.random() * total;
  for (const i of items) {
    if ((r -= i.w) <= 0) return i;
  }
  return items[0];
}

function pickModel(recentModels) {
  const flat = [];
  for (const sr of MODEL_SERIES) {
    const total = sr.variants.reduce((a, v) => a + v[1], 0);
    for (const [name, vw] of sr.variants) {
      if (recentModels.includes(name)) continue;
      flat.push({ name, series: sr.n, w: sr.w * (vw / total) });
    }
  }
  return pickWeighted(flat.length ? flat : [{ name: MODEL_SERIES[0].variants[0][0], series: MODEL_SERIES[0].n, w: 1 }]);
}

/* ---- Master Dynamic Length System (1 to 8 Lines · Forced Tier Rotation) ---- */
const LENGTHS = [
  {
    w: 11,
    lines: 1,
    bucket: 'short',
    min: 9,
    max: 15,
    rule: 'STRICTLY ONE short line (1 crisp sentence, 10 to 15 words total). Be super brief and direct.',
  },
  {
    w: 20,
    lines: 2,
    bucket: 'short',
    min: 16,
    max: 24,
    rule: 'STRICTLY TWO short lines (1 to 2 crisp sentences, 17 to 23 words total). Keep it short and punchy.',
  },
  {
    w: 15,
    lines: 3,
    bucket: 'medium',
    min: 26,
    max: 35,
    rule: 'THREE lines (2 natural sentences, 27 to 34 words total).',
  },
  {
    w: 16,
    lines: 4,
    bucket: 'medium',
    min: 37,
    max: 47,
    rule: 'FOUR lines (3 sentences, 38 to 46 words total).',
  },
  {
    w: 11,
    lines: 5,
    bucket: 'medium',
    min: 49,
    max: 60,
    rule: 'FIVE lines (3 to 4 sentences, 50 to 59 words total).',
  },
  {
    w: 12,
    lines: 6,
    bucket: 'long',
    min: 62,
    max: 74,
    rule: 'SIX detailed lines (4 sentences, 63 to 73 words total). Share concrete details about the outfit style, fabric feel, staff help and fair value.',
  },
  {
    w: 9,
    lines: 7,
    bucket: 'long',
    min: 75,
    max: 88,
    rule: 'SEVEN detailed lines (4 to 5 sentences, 76 to 87 words total). Tell the full shopping experience from visiting Railway Station Road Rishikesh to fabric feel, designs, staff guidance and value.',
  },
  {
    w: 6,
    lines: 8,
    bucket: 'long',
    min: 89,
    max: 105,
    rule: 'EIGHT rich lines (5 to 6 sentences, 90 to 103 words total). Write a thorough heartfelt shopping story covering the occasion, exact outfits & fabrics checked, finishing, staff patience, fair rates and overall store impression.',
  },
];

const SERVER_LENGTHS = [];

function chooseLength(recent, minLines = 1) {
  const history = recent.length ? recent : SERVER_LENGTHS;
  const lastEntries = history.filter((r) => r && r.lines).slice(-3);
  const lastLines = lastEntries.map((r) => r.lines);
  const lastBucket = lastEntries.length
    ? lastEntries[lastEntries.length - 1].bucket ||
      (lastEntries[lastEntries.length - 1].lines <= 2
        ? 'short'
        : lastEntries[lastEntries.length - 1].lines <= 5
          ? 'medium'
          : 'long')
    : null;
  const recentBuckets = lastEntries.slice(-2).map(
    (r) => r.bucket || (r.lines <= 2 ? 'short' : r.lines <= 5 ? 'medium' : 'long')
  );

  let pool = LENGTHS.filter((x) => x.lines >= minLines);

  if (lastBucket) {
    const diffBucket = pool.filter((x) => x.bucket !== lastBucket);
    if (diffBucket.length) pool = diffBucket;
  }

  if (recentBuckets.length === 2 && recentBuckets[0] !== recentBuckets[1]) {
    const thirdBucket = pool.filter((x) => !recentBuckets.includes(x.bucket));
    if (thirdBucket.length && chance(0.82)) {
      pool = thirdBucket;
    }
  }

  const freshLines = pool.filter((x) => !lastLines.includes(x.lines));
  if (freshLines.length) pool = freshLines;

  return pickWeighted(pool);
}

function choosePersona(recent) {
  const lastVoices = recent.map((r) => r.voice).filter(Boolean).slice(-12);
  const lastClass = recent.map((r) => r.cls).filter(Boolean).slice(-2);

  let pool = PERSONAS.filter((v) => !lastVoices.includes(v.id));
  if (lastClass.length === 2 && lastClass[0] === lastClass[1]) {
    const diffClass = pool.filter((v) => v.cls !== lastClass[1]);
    if (diffClass.length) pool = diffClass;
  }
  return pick(pool.length ? pool : PERSONAS);
}

function chooseTopic(recent) {
  const last = recent.map((r) => r.topic).filter(Boolean).slice(-12);
  const pool = ALL_TOPICS.filter((t) => !last.includes(t));
  return TOPICS[pick(pool.length ? pool : ALL_TOPICS)];
}

// Single-keyword selection only: sirf chuna hua 1 keyword hi process hoga
function chosenChips(body) {
  const labels = Array.isArray(body.selectedChips) ? body.selectedChips : [];
  const valid = labels.filter((l) => typeof l === 'string' && CHIPS[l]).slice(0, 1);
  return valid.map((l) => ({ label: l, ...CHIPS[l] }));
}

function chooseFrom(list, key, recent, n = 8) {
  const last = recent.map((r) => r[key]).filter((v) => v !== undefined && v !== null).slice(-n);
  const pool = list.filter((x) => !last.includes(x));
  return pick(pool.length ? pool : list);
}

const SERVER_KWS = [];

function chooseKeyword(recent, allowedList = SEO_KEYWORDS) {
  let used = recent.map((r) => r.seo).filter(Boolean).slice(-15);
  if (!used.length) used = SERVER_KWS.slice(-15);
  const pool = allowedList.filter((k) => !used.includes(k));
  return pick(pool.length ? pool : allowedList);
}

const BANNED_OPENINGS = [
  'Great', 'Best', 'Amazing', 'Excellent', 'Highly recommend', 'Bhai', 'Superb', 'Awesome', 'The staff here',
  'Outstanding', 'Fantastic', 'Wonderful', 'Perfect', 'Must visit', 'Trust me',
];

const AI_PHRASES = /seamless|hassle[- ]free|top[- ]notch|look no further|go-to|game[- ]changer|one[- ]stop|unparalleled|exceptional|impeccable|commendable|must[- ]visit|highly recommended|hands down|truly|delighted|kudos|—|–/i;

const DANGLING = new Set([
  'to', 'aur', 'ki', 'ke', 'ka', 'se', 'me', 'mein', 'par', 'pe', 'ko', 'toh',
  'and', 'but', 'the', 'a', 'an', 'of', 'in', 'on', 'for', 'with', 'at', 'that',
  'so', 'if', 'or', 'because', 'jo', 'jab', 'agar', 'lekin', 'ya', 'jaise', 'kyunki',
]);

const HINDI_WORDS = new Set([
  'hai', 'hain', 'nahi', 'nahin', 'bahut', 'bohot', 'bhot', 'mera', 'meri', 'mere', 'mujhe', 'hume',
  'aur', 'ki', 'ke', 'ka', 'ko', 'se', 'par', 'pe', 'tha', 'thi', 'kiya', 'mila', 'mil', 'gaya', 'gayi',
  'liya', 'wala', 'wale', 'jo', 'kaafi', 'accha', 'acha', 'achha', 'sach', 'yahan', 'yaha', 'kar', 'karke', 'raha',
  'rahe', 'rahi', 'laga', 'lagi', 'bilkul', 'ekdum', 'sab', 'kuch', 'koi', 'phir', 'fir', 'bhi', 'toh', 'lekin',
  'isliye', 'abhi', 'dekh', 'dekha', 'diya', 'dikhaya', 'samjhaya', 'sahi', 'kapda', 'shaadi', 'aap', 'aapne',
  'paise', 'kam', 'jyada', 'zyada', 'badhiya', 'mast', 'yaar', 'mein', 'yeh', 'ye', 'woh', 'wo', 'ne', 'hu', 'hun', 'tak', 'wahan', 'sabse',
]);

const KW_STOP_WORDS = new Set([
  'rudra', 'collection', 'rishikesh', 'uttarakhand', 'railway', 'station', 'road',
  'manvendera', 'nagar', 'swarnim', 'ethnic', 'wear', 'clothing', 'store', 'shop', 'best', 'near', 'in', 'and', 'for',
]);

/* ------------------ Memory & 120-Review Anti-Repetition ------------------ */
const HISTORY = [];
const HITS = new Map();

const openingOf = (text) => text.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean).slice(0, 3).join(' ');
const wordSet = (t) =>
  new Set(
    t
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !KW_STOP_WORDS.has(w))
  );

function tooSimilar(text, recentOpenings) {
  const open = openingOf(text);
  if (recentOpenings.includes(open)) return true;
  const ws = wordSet(text);
  for (const h of HISTORY) {
    if (h.open === open) return true;
    if (ws.size < 7 || h.ws.size < 7) continue;
    let inter = 0;
    for (const w of ws) if (h.ws.has(w)) inter++;
    const union = ws.size + h.ws.size - inter || 1;
    if (inter / union > 0.36) return true;
  }
  return false;
}

function remember(text) {
  HISTORY.push({ open: openingOf(text), ws: wordSet(text) });
  while (HISTORY.length > HISTORY_SIZE) HISTORY.shift();
}

function rateLimited(request) {
  const ip = (request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
  const now = Date.now();
  const arr = (HITS.get(ip) || []).filter((t) => now - t < 5 * 60 * 1000);
  arr.push(now);
  HITS.set(ip, arr);
  if (HITS.size > 2000) {
    for (const [k, v] of HITS) if (!v.some((t) => now - t < 5 * 60 * 1000)) HITS.delete(k);
  }
  return arr.length > 35;
}

/* ------------------ Auto-Repair & Cleaning Pipeline ------------------ */
function scrubRobotic(text) {
  const startedUpper = /^[A-Z]/.test(text);
  let t = text
    .replace(/\s*[—–]\s*/g, ', ')
    .replace(/\btruly\s+/gi, '')
    .replace(/\bseamless(ly)?\b/gi, (m, ly) => (ly ? 'smoothly' : 'smooth'))
    .replace(/\bhassle[- ]free\b/gi, 'easy')
    .replace(/\btop[- ]notch\b/gi, 'very good')
    .replace(/\bexceptional(ly)?\b/gi, (m, ly) => (ly ? 'very' : 'very good'))
    .replace(/\bimpeccabl(e|y)\b/gi, (m, e) => (e === 'y' ? 'very well' : 'very good'))
    .replace(/\bcommendable\b/gi, 'good')
    .replace(/\bunparalleled\b/gi, 'very good')
    .replace(/\bgo-to\b/gi, 'favourite')
    .replace(/\bgame[- ]changer\b/gi, 'big plus')
    .replace(/\bone[- ]stop\b/gi, 'complete')
    .replace(/\bmust[- ]visit\b/gi, 'worth visiting')
    .replace(/\bhighly recommended\b/gi, 'recommended')
    .replace(/\bhands down,?\s*/gi, '')
    .replace(/\bdelighted\b/gi, 'happy')
    .replace(/\bkudos( to)?\b/gi, (m, to) => (to ? 'thanks to' : 'thanks'));
  t = t.replace(/\s{2,}/g, ' ').replace(/\s+([.,])/g, '$1').trim();
  if (startedUpper && /^[a-z]/.test(t)) t = t[0].toUpperCase() + t.slice(1);
  return t;
}

function cleanReview(text, useFullStop) {
  let t = text
    .replace(/[*#]/g, '')
    .replace(/^["'`\s]+|["'`\s]+$/g, '')
    .replace(/\s*\n+\s*/g, ' ')
    .replace(/[—–]/g, ', ');

  if (useFullStop) {
    t = t
      .replace(/!+/g, '.')
      .replace(/\.{2,}|…/g, '.')
      .replace(/\s+([.,])/g, '$1')
      .replace(/\.(?=[A-Za-z])/g, '. ')
      .replace(/\.\s*\./g, '.')
      .replace(/,\s*\./g, '.');
  } else {
    t = t
      .replace(/!+/g, ',')
      .replace(/\.{2,}|…/g, ' ')
      .replace(/\.\s+/g, ', ')
      .replace(/\.+$/g, '');
  }

  return t
    .replace(/,\s*,/g, ',')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function fixCutOff(text) {
  let parts = text.trim().replace(/[,\-\s]+$/g, '').split(/\s+/);
  while (parts.length > 5) {
    const last = parts[parts.length - 1].toLowerCase().replace(/[^a-z]/g, '');
    if (!DANGLING.has(last)) break;
    parts.pop();
    parts = parts.join(' ').replace(/[,\-\s]+$/g, '').split(/\s+/);
  }
  return parts.join(' ');
}

function trimToLimit(text, maxWords, stillOk) {
  const m = text.match(/^([\s\S]*?)([\s\uFE0F\u200D\p{Extended_Pictographic}]*)$/u);
  const core = m ? m[1].trim() : text;
  const tail = m ? m[2].trim() : '';
  const sentences = core.split(/(?<=[.,])\s+/).filter(Boolean);

  while (countWords(sentences.join(' ')) > maxWords && sentences.length > 2) {
    let removed = false;
    for (let i = sentences.length - 1; i >= 1; i--) {
      const test = sentences.filter((_, j) => j !== i).join(' ');
      if (!stillOk(test)) continue;
      sentences.splice(i, 1);
      removed = true;
      break;
    }
    if (!removed) break;
  }
  const out = sentences.join(' ');
  return tail ? `${out} ${tail}` : out;
}

function finalizeReview(text, useFullStop) {
  const m = text.match(/^([\s\S]*?)([\s\p{Extended_Pictographic}\uFE0F\u200D]*)$/u);
  let core = (m ? m[1] : text).replace(/[,;:\-\s]+$/g, '').trim();
  const tail = (m ? m[2] : '').replace(/\s+/g, '');

  if (useFullStop) {
    if (!/\.$/.test(core)) core += '.';
  } else {
    core = core.replace(/\.+$/g, '').trim();
  }
  return tail ? `${core} ${tail}` : core;
}

function looksCutOff(text) {
  const last = text.split(/\s+/).pop().toLowerCase().replace(/[^a-z]/g, '');
  return DANGLING.has(last) || /[,\-]$/.test(text.trim());
}

function hindiCount(text) {
  return text.toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter((w) => HINDI_WORDS.has(w)).length;
}

function languageOk(text, language, words) {
  const h = hindiCount(text);
  if (language === 'HINGLISH') return h >= Math.max(2, Math.floor(words * 0.18));
  return h <= 2;
}

function startsBanned(text) {
  const t = text.trim().toLowerCase();
  return BANNED_OPENINGS.some((b) => t.startsWith(b.toLowerCase()));
}

/* ------------------ Compressed Prompt Builder (Length-Aware + Strict Alignment) ------------------ */
function buildPrompt(body, recent) {
  const language = body.language === 'HINGLISH' ? 'HINGLISH' : 'ENGLISH';
  const businessName = String(body.businessName || 'Rudra Collection').slice(0, 120);
  const category = String(body.category || 'ETHNIC & READYMADE CLOTHING STORE IN RISHIKESH').slice(0, 200);
  const description = String(
    body.description ||
      'Ethnic and readymade clothing store established in 2022 at 7, Railway Station Rd, Swarnim, Manvendera Nagar, Rishikesh, Uttarakhand, offering unstitched & readymade suits, sarees, lehengas, Anarkalis, Farshi suits, party gowns, Indo-Western dresses, co-ord sets, short kurti-plazzo sets, leggings and readymade blouses in cotton, crepe, organza, muslin, tissue, rayon, cambric and chanderi fabrics.'
  ).slice(0, 600);
  const city = String(body.city || 'Rishikesh, Uttarakhand').slice(0, 120);

  const recentModels = recent.map((r) => r.model).filter(Boolean).slice(-6);
  const chips = chosenChips(body);
  const activeChip = chips[0] || null;
  const isProductChip = Boolean(activeChip && activeChip.strictRule);

  const length = chooseLength(recent, 1);
  const isShort = length.bucket === 'short';
  const isLong = length.bucket === 'long';

  const picked = !isProductChip && !isShort && chance(0.58) ? pickModel(recentModels) : null;
  const model = picked ? picked.name : null;

  const persona = isProductChip
    ? { id: `chip_${activeChip.id}`, cls: 'upper', text: pick(activeChip.personas) }
    : choosePersona(recent);

  const primaryTopic = activeChip
    ? { id: activeChip.id, text: activeChip.text, must: activeChip.must, forbid: activeChip.forbid || null }
    : chooseTopic(recent);
  const extraChips = [];

  let bonusTopic = null;
  let secondBonusTopic = null;
  if (length.lines >= 4 && (isLong || chance(0.65))) {
    const bonusPool = isProductChip ? SUPPORTING_TOPICS : ALL_TOPICS;
    const recentTopics = recent.map((r) => r.topic).filter(Boolean).slice(-12);
    const freshPool = bonusPool.filter((t) => t !== primaryTopic.id && !recentTopics.includes(t));
    const candidateKey = pick(freshPool.length ? freshPool : bonusPool.filter((t) => t !== primaryTopic.id));
    if (candidateKey && TOPICS[candidateKey]) bonusTopic = TOPICS[candidateKey];

    if (isLong) {
      const secondPool = SUPPORTING_TOPICS.filter(
        (t) => t !== primaryTopic.id && (!bonusTopic || t !== bonusTopic.id)
      );
      const secondKey = pick(secondPool);
      if (secondKey && TOPICS[secondKey]) secondBonusTopic = TOPICS[secondKey];
    }
  }

  const opener = isProductChip
    ? pick(activeChip.openers)
    : chooseFrom(OPENERS, 'opener', recent, 9);
  const middleFlow = isProductChip
    ? pick(activeChip.middleFlows)
    : chooseFrom(MIDDLE_FLOWS, 'mid', recent, 5);
  const ending = chooseFrom(ENDINGS, 'ending', recent, 5);

  const hasSpellingSlip = chance(0.10);
  const style = hasSpellingSlip
    ? 'casual WhatsApp typing with 1 or 2 natural human spelling slips (like real shoppers typing fast on phone)'
    : pick(WRITING_STYLES);
  const useFullStop = chance(0.80);
  const hinglishLevel = pick(HINGLISH_LEVELS);
  const buyerLine = isShort
    ? ''
    : isProductChip
      ? pick(activeChip.buyerLines) + ' '
      : length.lines >= 3 && chance(0.5)
        ? pick(BUYER_LINES) + ' '
        : '';

  const mentionName = length.lines >= 3 && chance(0.45);
  const mentionStaff = false;
  const useEmoji = chance(0.08);

  const includeSeo = length.lines >= 2;
  const seo = chooseKeyword(recent, isProductChip ? activeChip.seoKeywords : SEO_KEYWORDS);
  const kwPlacement = pick(KEYWORD_PLACEMENTS);

  const languageBlock =
    language === 'HINGLISH'
      ? `LANGUAGE: HINGLISH = Hindi sentences typed in Roman/English letters like a Rishikesh / North Indian shopper on WhatsApp. Level: ${hinglishLevel}. Hindi grammar (hai, tha, kiya, mila, nahi, bahut, aur, ke liye). Ethnic wear/fabric/SEO words can stay in English. Never write a full English sentence. No Devanagari.`
      : `LANGUAGE: Simple natural Indian English. Do not use Hindi words.`;

  const examples = shuffle(EXAMPLES[language]).map((e) => `- ${e}`).join('\n');

  const punctuationRule = useFullStop
    ? `- FULL STOPS: End every sentence with a full stop (.) and end the review with a full stop (.). No exclamation marks or dashes.`
    : `- NO FULL STOPS: Do NOT use a full stop (.) anywhere. Use commas, "aur"/"and", or natural flow.`;

  const prompt = `${languageBlock}

You are ${persona.text}. ${buyerLine}You shopped at this ${SHOP_WORD} for ${isProductChip ? activeChip.text : PRODUCT_WORD} and are writing a Google Maps review.
Business: ${businessName} (${city}) | ${category}
About: ${description}

Tone samples (feel only, never copy words/structure):
${examples}

THIS REVIEW:
- TARGET LENGTH (CRITICAL — DO NOT IGNORE): ${length.rule} You MUST stay strictly within ${length.min} to ${length.max} words.
- Main topic: ${primaryTopic.text}.
${isProductChip ? `- STRICT CATALOG BOUNDARY: ${activeChip.strictRule}` : ''}
${bonusTopic ? `- Also weave in a natural mention of ${bonusTopic.text}.` : '- Keep it focused strictly on the main topic.'}
${secondBonusTopic ? `- Since this is a longer review, also naturally touch on ${secondBonusTopic.text}.` : ''}
- Style: ${style}.
- Opening: ${opener}.
${length.lines >= 4 ? `- Middle flow: ${middleFlow}.` : ''}
${length.lines >= 3 ? `- Ending: ${ending}.` : '- Stop immediately after the short point — no extra wrap-up sentence.'}
${includeSeo ? `- SEO KEYWORD (MANDATORY): Naturally include the phrase "${seo}" ${kwPlacement}.` : '- Keep it ultra-brief; no need to force a long keyword phrase.'}
${mentionName ? `- Mention "${businessName}" once naturally.` : '- Do not repeat the full store name.'}
${model ? `- You may mention ${model}.` : ''}
${mentionStaff ? `- Mention "${OWNER_NAME}" once naturally.` : '- Do not name any person.'}
${useEmoji ? '- One emoji at the very end is allowed.' : '- No emojis.'}

RULES:
- ONE single paragraph. No line breaks, bullets, or title.
${punctuationRule}
- Never start with: ${BANNED_OPENINGS.join(', ')}.
- Sound like a real human shopper praising from the heart, not an ad. No hashtags, slogans, keyword stuffing, or heavy marketing words.
- CATALOG & POLICY ACCURACY: Only mention items Rudra Collection actually sells (unstitched/readymade suits, sarees, lehengas, Anarkalis, Farshi suits, gowns, Indo-Western dresses, co-ord sets, short kurti-plazzo sets, leggings, readymade blouses in cotton, crepe, organza, muslin, tissue, rayon, cambric, chanderi). NEVER mention menswear, kids wear, Cash on Delivery (COD), or easy/free returns.
- No fake facts: no other clothing shop names, no exact rupee prices, no fake discount percentages.
- Complete thought only. Output ONLY the review text.`;

  return { prompt, length, persona, topic: primaryTopic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop };
}

async function callGemini(apiKey, payload, signal) {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal,
    }
  );
  const data = await res.json();
  return { res, data };
}

/* ------------------ Single-Shot Attempt + Auto-Repair ------------------ */
async function attempt(apiKey, body, recent, signal, strict = true) {
  const built = buildPrompt(body, recent);
  const { prompt, length, persona, topic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop } = built;

  const payload = {
    contents: [{ role: 'user', parts: [{ text: `Write the review for ${body.businessName || 'Rudra Collection'} now.` }] }],
    systemInstruction: { parts: [{ text: prompt }] },
    generationConfig: {
      temperature: 1.0,
      topP: 0.95,
      maxOutputTokens: MAX_OUTPUT_TOKENS,
    },
  };

  try {
    const { res, data } = await callGemini(apiKey, payload, signal);
    if (!res.ok) return { ok: false, error: data?.error?.message || 'Gemini API request failed.' };

    const candidate = data.candidates?.[0];
    const parts = candidate?.content?.parts || [];
    const raw = parts.filter((p) => !p.thought).map((p) => p.text || '').join('');
    const usage = data.usageMetadata;

    if (!raw.trim()) return { ok: false, error: 'Empty response from Gemini.' };
    if (candidate?.finishReason === 'MAX_TOKENS') return { ok: false, error: 'Response was cut off.' };

    let review = scrubRobotic(raw);
    review = fixCutOff(cleanReview(review, useFullStop));
    if (looksCutOff(review)) return { ok: false, error: 'Review ended mid-sentence.' };

    const stillOk = (t) => topic.must.test(t) && extraChips.every((c) => c.must.test(t));

    let words = countWords(review);
    if (words > length.max + 4) {
      review = trimToLimit(review, length.max + 2, stillOk);
      words = countWords(review);
    }

    review = finalizeReview(review, useFullStop);
    words = countWords(review);

    const maxPad = length.bucket === 'short' ? (strict ? 3 : 6) : (strict ? 7 : 14);
    const minFactor = length.bucket === 'long' ? (strict ? 0.82 : 0.72) : (strict ? 0.78 : 0.68);
    const maxAllowed = length.max + maxPad;
    const minAllowed = Math.max(7, Math.floor(length.min * minFactor));

    if (words > maxAllowed) return { ok: false, error: 'Review too long for target length.' };
    if (words < minAllowed) return { ok: false, error: 'Review too short for target length.' };
    if (/[\u0900-\u097F]/.test(review)) return { ok: false, error: 'Devanagari used.' };
    if (AI_PHRASES.test(review)) return { ok: false, error: 'Robotic phrase used.' };
    if (startsBanned(review)) return { ok: false, error: 'Banned opening used.' };
    if (!languageOk(review, language, words)) return { ok: false, error: 'Wrong language style.' };
    if (!topic.must.test(review)) return { ok: false, error: 'Review missed the selected topic.' };
    if (topic.forbid && topic.forbid.test(review)) return { ok: false, error: 'Review mentioned an unrelated clothing item.' };
    if (/cash on delivery|\bcod\b|free return|easy return/i.test(review)) return { ok: false, error: 'Review violated store policy accuracy.' };
    if (extraChips.some((c) => !c.must.test(review))) return { ok: false, error: 'Review missed a selected keyword.' };

    const recentOpenings = recent.map((r) => r.open).filter(Boolean);
    if (tooSimilar(review, recentOpenings)) return { ok: false, error: 'Too similar to an earlier review.' };

    return {
      ok: true,
      review,
      usage,
      meta: {
        lines: length.lines,
        bucket: length.bucket,
        voice: persona.id,
        cls: persona.cls,
        topic: topic.id,
        opener,
        mid: middleFlow,
        ending,
        seo,
        model: model || null,
        open: openingOf(review),
      },
    };
  } catch (e) {
    return {
      ok: false,
      error: e?.name === 'AbortError' ? 'Request timed out.' : e?.message || 'Request failed.',
    };
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'API Key not configured.' }, { status: 500 });
    }
    if (rateLimited(request)) {
      return NextResponse.json({ error: 'Too many requests. Please wait a minute.' }, { status: 429 });
    }

    const recent = (Array.isArray(body.recentLengths) ? body.recentLengths : [])
      .filter((r) => r && typeof r === 'object')
      .slice(-RECENT_WINDOW);

    let lastError = 'Failed to generate review draft.';

    for (let round = 0; round < MAX_ROUNDS; round++) {
      const strict = round === 0;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), CALL_TIMEOUT_MS);

      const result = await attempt(apiKey, body, recent, controller.signal, strict);
      clearTimeout(timer);

      if (result.ok) {
        remember(result.review);
        SERVER_KWS.push(result.meta.seo);
        while (SERVER_KWS.length > SEO_KEYWORDS.length) SERVER_KWS.shift();
        SERVER_LENGTHS.push({ lines: result.meta.lines, bucket: result.meta.bucket });
        while (SERVER_LENGTHS.length > RECENT_WINDOW) SERVER_LENGTHS.shift();

        if (result.usage) {
          console.log(
            `[API Cost] ${MODEL} | In: ${result.usage.promptTokenCount} | Out: ${result.usage.candidatesTokenCount} | Total: ${result.usage.totalTokenCount}`
          );
        }
        return NextResponse.json({ review: result.review, meta: result.meta });
      }
      lastError = result.error;
    }

    throw new Error(lastError);
  } catch (error) {
    console.error('API Review Generation Error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate review draft.' },
      { status: 500 }
    );
  }
}
