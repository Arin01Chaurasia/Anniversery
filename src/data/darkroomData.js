/**
 * THE DARKROOM — Personalization & Auto-Photo Loader
 * --------------------------------------------------
 * Automatically scans and loads every image (.jpg, .jpeg, .png, .webp)
 * placed in the root `photos/` folder in natural order.
 */

const photoModules = import.meta.glob(
  '/photos/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}',
  { eager: true, import: 'default' }
);

const sortedPhotoEntries = Object.entries(photoModules).sort(([a], [b]) =>
  a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' })
);

export const DARKROOM_CONFIG = {
  appTitle: 'THE DARKROOM',
  sessionLabel: 'ISO 400 • DEVELOPER BATH: 20°C',
  completionThreshold: 86,

  entryScreen: {
    openingNote:
      'Some memories deserve to be developed slowly—just like the seven years that brought us here.',
    subLabel: `SAFELIGHT ON • ${sortedPhotoEntries.length} FRAMES WAITING`,
    buttonText: 'Enter the Darkroom',
  },

  // Used for the live relationship duration counter & keepsake card
  relationshipStartDate: '2019-12-16T00:00:00',
  anniversaryDateLabel: 'DECEMBER 16, 2026 • 7 YEARS',

  song: {
    title: 'Tu Keh De Toh',
    artist: 'For You • Studio Lamp Session',
    src: '/assets/Tu%20Keh%20De%20Toh(KoshalWorld.Com).mp3',
  },

  anniversaryLetter: {
    heading: '7 Years, and Every Version of Us',
    paragraphs: [
      'Seven years ago I had no idea that one person could become my favorite place to return to, my calmest breath at the end of every hard day, and the whole reason every tomorrow feels so bright.',
      'You aren’t just the love of my life—you are my everything, my safe place, my home, and my wife. Every dream I have about the rest of my life only makes sense with your hand in mine.',
      'Thank you for loving me through every season, for growing beside me with so much grace, and for letting me spend my whole life loving you back.',
    ],
    signOff: 'Forever yours—today, on our 7th year, and for every lifetime after.',
    signature: 'Your husband, always',
  },
};

const FRAME_MEMORIES = [
  {
    title: 'My Everything, My Wife',
    date: 'YEAR 01 • MEMORY 01',
    filmStock: 'KODAK GOLD 200',
    note: 'You aren’t just the love of my life—you’re my everything, my home, and my wife.',
    insideJoke: 'Still falling harder for you every single day.',
    quietThought: 'The moment you smiled like this, I knew my heart had found where it belongs forever.',
  },
  {
    title: 'Where Forever Lives',
    date: 'YEAR 02 • MEMORY 02',
    filmStock: 'PORTRA 400',
    note: 'Seven years of growing up together, and I already know my whole life belongs to you, my wife.',
    insideJoke: 'Every version of you is my favorite.',
    quietThought: 'Waking up next to you is still the best part of every single day.',
  },
  {
    title: 'My Safe Place',
    date: 'YEAR 03 • MEMORY 03',
    filmStock: 'CINESTILL 800T',
    note: 'Every hard day makes sense the second I remember I have you by my side. Always yours, my wife.',
    insideJoke: 'One hug from you fixes everything.',
    quietThought: 'No matter how loud the world gets, your voice is always where my peace lives.',
  },
  {
    title: 'Home in You',
    date: 'YEAR 04 • MEMORY 04',
    filmStock: 'FUJI PRO 400H',
    note: 'Home was never four walls—it has always been wherever you are standing, laughing, and holding my hand, my wife.',
    insideJoke: 'You still steal all my hoodies, and I love it.',
    quietThought: 'If I had to live all seven years over again, I would still choose you in a heartbeat.',
  },
  {
    title: 'My Whole Life',
    date: 'YEAR 05 • MEMORY 05',
    filmStock: 'PORTRA 800',
    note: 'I look at you, my wife, and see every morning coffee, every lazy Sunday, and every gray hair we are going to earn together.',
    insideJoke: 'Forever my favorite person in every room.',
    quietThought: 'You are the greatest blessing my life has ever been given.',
  },
  {
    title: 'Every Little Detail',
    date: 'YEAR 06 • MEMORY 06',
    filmStock: 'ILFORD HP5',
    note: 'I still notice the way your eyes light up when you talk about the things you love—and I am so grateful I get to be your husband.',
    insideJoke: 'Still my favorite person to do nothing with.',
    quietThought: 'Even in a room full of people, my eyes will always look for yours first.',
  },
  {
    title: 'Through Every Season',
    date: 'YEAR 07 • MEMORY 07',
    filmStock: 'KODAK EKTACHROME',
    note: 'Thank you for holding onto us with so much patience, warmth, and love. Loving you is the easiest thing I have ever done, my wife.',
    insideJoke: '7 years down, forever to go.',
    quietThought: 'I don’t just love who you are—I love who I get to be when I’m with you.',
  },
  {
    title: 'To Forever Together',
    date: 'DEC 16 • 7 YEARS',
    filmStock: 'TRI-X 400',
    note: 'Every photo on this line is just a tiny piece of my heart—and the whole rest of it belongs to you, my love, my life, my wife.',
    insideJoke: 'Turn on the studio lamp, jaan.',
    quietThought: 'Happy 7th Anniversary, my love. Every day as your husband is a gift.',
  },
];

export const PHOTOS = sortedPhotoEntries.map(([, src], index) => {
  const memory = FRAME_MEMORIES[index % FRAME_MEMORIES.length];
  const frameNum = String(index + 1).padStart(2, '0');
  return {
    id: `frame-${frameNum}`,
    frameNumber: `${frameNum}A`,
    src,
    title: memory.title,
    date: memory.date,
    filmStock: memory.filmStock,
    note: memory.note,
    insideJoke: memory.insideJoke,
    quietThought: memory.quietThought,
  };
});
