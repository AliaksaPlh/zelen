// English storefront copy. Russian text stays in products.json.
// loadProducts checks that every slug and image has a match here.

type EnglishProduct = {
  title: string;
  description: string;
  composition?: string;
  alts: readonly string[];
};

export const englishCatalog: Record<string, EnglishProduct> = {
  'khrizantema-i-anturium': {
    title: 'Chrysanthemum and anthurium',
    description:
      'A small bouquet in soft pink wrapping, with a large chrysanthemum at the center.',
    composition: 'chrysanthemum, anthurium, spray roses, carnations, grevillea',
    alts: [
      'Bouquet with a large chrysanthemum, anthurium, and roses in pink wrapping',
    ],
  },
  'ekzotika-v-korobke': {
    title: 'Exotic flowers in a box',
    description:
      'Bright exotic flowers in a white box with handles — easy to carry, and no vase needed.',
    composition:
      'anthurium, protea, eryngium, gerbera, spray roses, leucadendron',
    alts: ['Red anthurium, protea, and blue eryngium in a white box'],
  },
  georginy: {
    title: 'Dahlias',
    description:
      'A full bouquet in burgundy and wine tones, with dahlias and pink eucalyptus.',
    composition: 'dahlias, chrysanthemums, roses, lisianthus, eucalyptus',
    alts: [
      'Bouquet of burgundy dahlias with chrysanthemums and pink eucalyptus',
    ],
  },
  'bordovye-khrizantemy': {
    title: 'Burgundy chrysanthemums',
    description:
      'A deep burgundy bouquet with calla lilies and a lily. This bouquet is currently unavailable.',
    composition: 'chrysanthemums, calla lilies, lily, burnet, eucalyptus',
    alts: [
      'Burgundy chrysanthemums, pink calla lilies, and a lily in burgundy wrapping',
    ],
  },
  'persikovyy-miks': {
    title: 'Peach mix',
    description:
      'A warm autumn bouquet of carnations, garden roses, and amaryllis with rose hips.',
    composition:
      'carnations, garden roses, amaryllis, chrysanthemums, protea, rose hips',
    alts: ['Peach bouquet with carnations, roses, and amaryllis'],
  },
  'persikovyy-s-yagodami': {
    title: 'Large peach bouquet with berries',
    description:
      'A large bouquet of peach roses and stock with bright ilex branches.',
    composition:
      'spray roses, stock, ilex, oxypetalum, chrysanthemums, eucalyptus',
    alts: ['Large bouquet of peach roses with stock and red ilex berries'],
  },
  'georginy-i-kapusta': {
    title: 'Dahlias and ornamental cabbage',
    description:
      'An autumn bouquet in terracotta tones: pompon dahlias, chrysanthemums, and a head of ornamental cabbage at the center.',
    composition:
      'dahlias, ornamental cabbage, chrysanthemums, carnations, panicum',
    alts: [
      'Bouquet with orange dahlias, ornamental cabbage, and cream carnations',
    ],
  },
  'liliya-i-strelitsiya': {
    title: 'Lilies and bird of paradise',
    description:
      'A long-lasting mix: lilies, anthuriums, and bird of paradise hold up well.',
    composition: 'lilies, bird of paradise, anthuriums',
    alts: [
      'Bouquet of lily buds, orange bird of paradise, and green anthuriums',
    ],
  },
  'yarkiy-s-orkhideey': {
    title: 'Bright bouquet with an orchid',
    description:
      'A vivid bouquet in colorful wrapping, with gerberas, garden roses, and a vanda orchid.',
    composition:
      'vanda orchid, gerberas, garden roses, chrysanthemums, gladiolus',
    alts: [
      'Bright bouquet with gerberas, roses, and a purple orchid in patterned wrapping',
    ],
  },
  'pionovidnye-rozy-i-gvozdiki': {
    title: 'Garden roses and carnations',
    description:
      'A light bouquet of soft garden roses and carnations with sprigs of statice.',
    composition: 'garden roses, carnations, statice',
    alts: ['Bouquet of pink garden roses, carnations, and statice'],
  },
  'serdtse-iz-roz': {
    title: 'Heart of roses',
    description:
      'A heart-shaped arrangement of red roses with a velvet ribbon.',
    composition: 'roses, garden roses',
    alts: ['Red roses arranged in a heart shape with a burgundy velvet ribbon'],
  },
  'zimnyaya-serebryanaya': {
    title: 'Winter arrangement with silver',
    description:
      'A holiday arrangement in a box: blue noble fir, a silver anthurium, and snow-dusted branches.',
    composition: 'noble fir, anthurium, decorative branches',
    alts: [
      'Winter arrangement of noble fir with a silver anthurium in a dark box',
    ],
  },
  'novogodnyaya-s-foto': {
    title: 'Holiday arrangement',
    description: 'A conifer arrangement in a white bucket, with a photo card.',
    composition: 'fir, juniper, cypress',
    alts: ['Holiday conifer arrangement in a white bucket with a photo card'],
  },
  'novogodnyaya-s-shishkami': {
    title: 'Holiday arrangement with pine cones',
    description: 'A conifer arrangement with pine cones in a metal bucket.',
    composition: 'fir, pine, juniper, pine cones',
    alts: ['Holiday arrangement of conifer and pine cones in a metal bucket'],
  },
  'zimnyaya-so-svechami': {
    title: 'Winter arrangement with candles',
    description:
      'A holiday arrangement in a velvet box with red candles and bright branches.',
    composition: 'noble fir, candles, decorative branches',
    alts: ['Noble fir arrangement with red candles in a burgundy velvet box'],
  },
  'keramicheskaya-vaza': {
    title: 'Ceramic vase',
    description:
      'A handmade vase with raised shells. It suits a bouquet, or stands alone as a gift.',
    alts: ['Sand-colored ceramic vase with shells, next to cups and a candle'],
  },
  'svechi-sparzha': {
    title: 'Asparagus candle',
    description:
      'A dinner candle shaped like an asparagus spear. Several colors are available.',
    alts: ['Colorful asparagus-shaped candles in pastel holders'],
  },
  'otkrytka-v-assortimente': {
    title: 'Assorted card',
    description:
      'A small 7×7 cm card to tuck into a bouquet. We choose the design from what is in the shop.',
    alts: [
      'Cards reading “Listen to your heart”, “You are my spring”, and “Enjoy the little things”',
      'Cards reading “Happy Birthday”, “With love”, and “Do what your heart asks”',
    ],
  },
  'otkrytka-happy-birthday-tort': {
    title: 'Card / gift card',
    description:
      'An assorted card. It reads “Happy Birthday”, with a cake and a sparkler.',
    alts: ['Happy Birthday card: a strawberry cake and a sparkler'],
  },
  'otkrytka-s-lyubovyu': {
    title: 'Card / gift card',
    description: 'An assorted card. It reads “With love”.',
    alts: ['“With love” card: strawberry tarts on a table'],
  },
  'otkrytka-happy-birthday-kruzhevo': {
    title: 'Card / gift card',
    description:
      'An assorted card. It reads “Happy Birthday”, with slices of cake on lace.',
    alts: ['Happy Birthday card: cake slices on a plate and lace'],
  },
  'otkrytka-ot-vsego-serdtsa': {
    title: 'Card / gift card',
    description: 'An assorted card. It reads “Congratulations from the heart”.',
    alts: ['“Congratulations from the heart” card against pink flowers'],
  },
  'otkrytka-happy-birthday-svechi': {
    title: 'Card / gift card',
    description:
      'An assorted card. The candles on the cake spell Happy Birthday.',
    alts: ['Card with a cake and candles spelling Happy Birthday'],
  },
  'otkrytka-lyubimoy-mame-ranunkulyusy': {
    title: 'Card / gift card',
    description:
      'An assorted card. It reads “For a beloved mom”, with pink ranunculus.',
    alts: ['“For a beloved mom” card with pink ranunculus'],
  },
  'otkrytka-lyubimoy-mame-piony': {
    title: 'Card / gift card',
    description:
      'An assorted card. It reads “For a beloved mom”, with white peonies.',
    alts: ['“For a beloved mom” card with white peonies in a jug'],
  },
  'otkrytka-with-love': {
    title: 'Card / gift card',
    description: 'An assorted card. It reads “with love”.',
    alts: ['“with love” card with peach and pink ranunculus'],
  },
  'otkrytka-pozdravlyaem': {
    title: 'Card / gift card',
    description: 'An assorted card. It reads “Congratulations”.',
    alts: ['“Congratulations” card with white and orange ranunculus'],
  },
  'otkrytka-slushay-svoe-serdtse': {
    title: 'Card / gift card',
    description: 'An assorted card. It reads “Listen to your heart”.',
    alts: ['“Listen to your heart” card with a notebook on white fabric'],
  },
  'otkrytka-dlya-lyubvi': {
    title: 'Card / gift card',
    description: 'An assorted card. It reads “Love needs no occasion”.',
    alts: ['“Love needs no occasion” card with a picnic'],
  },
  'otkrytki-zelen': {
    title: 'zéleń cards',
    description:
      'zéleń cards with short lines. We choose the design from what is in the shop.',
    alts: [
      'Cards reading “It all starts with you, mom” and “To someone you are just a mom”',
      'Burgundy card reading “falling in love with you”',
      'Cards reading “I don’t pine for you, I bloom for you” and “Happy birthday, my dear”',
      'Cards reading “My heart is given to you” and “If only for a moment, to meet”',
    ],
  },
};
