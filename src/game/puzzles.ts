import type { PuzzleDefinition } from './types';

/**
 * 12 handcrafted 10-tile daily word-chain puzzles.
 * Every adjacent pair forms an unmistakable compound word or everyday phrase,
 * and every puzzle totals exactly 10 letterpress tiles across its 4 rungs.
 */
export const PUZZLES: PuzzleDefinition[] = [
  {
    id: 'harbor-signal',
    number: 1,
    title: 'Harbor Signal',
    startAnchor: 'SUN',
    endAnchor: 'STICK',
    finalCompound: 'Yardstick',
    rungs: [
      {
        word: 'LIGHT',
        chunks: ['LI', 'GH', 'T'],
        clue: 'Golden daytime warmth that powers a coastal beacon',
        compoundWithPrev: 'Sunlight',
      },
      {
        word: 'HOUSE',
        chunks: ['HO', 'US', 'E'],
        clue: 'A coastal tower above, a floating dwelling below',
        compoundWithPrev: 'Lighthouse',
      },
      {
        word: 'BOAT',
        chunks: ['BO', 'AT'],
        clue: 'A vessel that doubles as a home on the river',
        compoundWithPrev: 'Houseboat',
      },
      {
        word: 'YARD',
        chunks: ['YA', 'RD'],
        clue: 'Where vessels are built, or a three-foot wooden measure',
        compoundWithPrev: 'Boatyard',
      },
    ],
  },
  {
    id: 'winter-park',
    number: 2,
    title: 'Winter Park',
    startAnchor: 'SNOW',
    endAnchor: 'ROOM',
    finalCompound: 'Press room',
    rungs: [
      {
        word: 'BALL',
        chunks: ['BA', 'LL'],
        clue: 'Packed by gloved hands in winter; rough estimate with the next word',
        compoundWithPrev: 'Snowball',
      },
      {
        word: 'PARK',
        chunks: ['PA', 'RK'],
        clue: 'A stadium diamond above, a leafy resting spot below',
        compoundWithPrev: 'Ballpark',
      },
      {
        word: 'BENCH',
        chunks: ['BE', 'NC', 'H'],
        clue: 'Wooden public seat or a classic weight-training station',
        compoundWithPrev: 'Park bench',
      },
      {
        word: 'PRESS',
        chunks: ['PR', 'ES', 'S'],
        clue: 'Gym barbell lift above, journalists’ briefing hub below',
        compoundWithPrev: 'Bench press',
      },
    ],
  },
  {
    id: 'checkmate',
    number: 3,
    title: 'Checkmate',
    startAnchor: 'TIME',
    endAnchor: 'MATE',
    finalCompound: 'Checkmate',
    rungs: [
      {
        word: 'TABLE',
        chunks: ['TA', 'BL', 'E'],
        clue: 'A train schedule above, a flat dining surface below',
        compoundWithPrev: 'Timetable',
      },
      {
        word: 'TOP',
        chunks: ['TO', 'P'],
        clue: 'Where board games rest, and the outermost layer of winter wear',
        compoundWithPrev: 'Tabletop',
      },
      {
        word: 'COAT',
        chunks: ['CO', 'AT'],
        clue: 'Tailored outer garment left at a theater counter',
        compoundWithPrev: 'Topcoat',
      },
      {
        word: 'CHECK',
        chunks: ['CH', 'EC', 'K'],
        clue: 'Lobby claim ticket above, final chess threat below',
        compoundWithPrev: 'Coat check',
      },
    ],
  },
  {
    id: 'midnight-express',
    number: 4,
    title: 'Midnight Express',
    startAnchor: 'NIGHT',
    endAnchor: 'WORK',
    finalCompound: 'Groundwork',
    rungs: [
      {
        word: 'WATCH',
        chunks: ['WA', 'TC', 'H'],
        clue: 'Late-hour sentry duty that shares a secret motto',
        compoundWithPrev: 'Night watch',
      },
      {
        word: 'WORD',
        chunks: ['WO', 'RD'],
        clue: 'A guiding slogan above, clever punning below',
        compoundWithPrev: 'Watchword',
      },
      {
        word: 'PLAY',
        chunks: ['PL', 'AY'],
        clue: 'Witty language game that leads straight to swings and slides',
        compoundWithPrev: 'Wordplay',
      },
      {
        word: 'GROUND',
        chunks: ['GR', 'OU', 'ND'],
        clue: 'Recess yard above, essential foundation below',
        compoundWithPrev: 'Playground',
      },
    ],
  },
  {
    id: 'paper-trail',
    number: 5,
    title: 'Paper Trail',
    startAnchor: 'NEWS',
    endAnchor: 'BELL',
    finalCompound: 'Doorbell',
    rungs: [
      {
        word: 'PAPER',
        chunks: ['PA', 'PE', 'R'],
        clue: 'Morning print edition above, softcover novel below',
        compoundWithPrev: 'Newspaper',
      },
      {
        word: 'BACK',
        chunks: ['BA', 'CK'],
        clue: 'Pocket book binding above, behind the theater curtain below',
        compoundWithPrev: 'Paperback',
      },
      {
        word: 'STAGE',
        chunks: ['ST', 'AG', 'E'],
        clue: 'Performer’s arena with a famous side entrance for fans',
        compoundWithPrev: 'Backstage',
      },
      {
        word: 'DOOR',
        chunks: ['DO', 'OR'],
        clue: 'Back-alley theater exit that rings when guests arrive',
        compoundWithPrev: 'Stage door',
      },
    ],
  },
  {
    id: 'open-water',
    number: 6,
    title: 'Open Water',
    startAnchor: 'RAIN',
    endAnchor: 'DOOR',
    finalCompound: 'Outdoor',
    rungs: [
      {
        word: 'WATER',
        chunks: ['WA', 'TE', 'R'],
        clue: 'Collected from storm clouds and sealed out by a tight jacket',
        compoundWithPrev: 'Rainwater',
      },
      {
        word: 'PROOF',
        chunks: ['PR', 'OO', 'F'],
        clue: 'Impervious seal above, editor’s careful final pass below',
        compoundWithPrev: 'Waterproof',
      },
      {
        word: 'READ',
        chunks: ['RE', 'AD'],
        clue: 'Check copy for typos above, instrument display below',
        compoundWithPrev: 'Proofread',
      },
      {
        word: 'OUT',
        chunks: ['OU', 'T'],
        clue: 'Digital meter output above, open-air adventure below',
        compoundWithPrev: 'Readout',
      },
    ],
  },
  {
    id: 'firefly-dusk',
    number: 7,
    title: 'Firefly Dusk',
    startAnchor: 'CAMP',
    endAnchor: 'GAME',
    finalCompound: 'Board game',
    rungs: [
      {
        word: 'FIRE',
        chunks: ['FI', 'RE'],
        clue: 'Crackling woods gathering above, cozy hearth below',
        compoundWithPrev: 'Campfire',
      },
      {
        word: 'PLACE',
        chunks: ['PL', 'AC', 'E'],
        clue: 'Brick chimney alcove above, formal dinner seating marker below',
        compoundWithPrev: 'Fireplace',
      },
      {
        word: 'CARD',
        chunks: ['CA', 'RD'],
        clue: 'Guest name slip above, corrugated shipping box material below',
        compoundWithPrev: 'Place card',
      },
      {
        word: 'BOARD',
        chunks: ['BO', 'AR', 'D'],
        clue: 'Stiff brown packaging above, tabletop strategy pastime below',
        compoundWithPrev: 'Cardboard',
      },
    ],
  },
  {
    id: 'lunar-chime',
    number: 8,
    title: 'Lunar Chime',
    startAnchor: 'HONEY',
    endAnchor: 'WORK',
    finalCompound: 'Clockwork',
    rungs: [
      {
        word: 'MOON',
        chunks: ['MO', 'ON'],
        clue: 'Post-wedding getaway above, pearlescent June gem below',
        compoundWithPrev: 'Honeymoon',
      },
      {
        word: 'STONE',
        chunks: ['ST', 'ON', 'E'],
        clue: 'Luminous mineral above, stubborn defensive barrier below',
        compoundWithPrev: 'Moonstone',
      },
      {
        word: 'WALL',
        chunks: ['WA', 'LL'],
        clue: 'Block an inquiry above, holds a round timepiece in the kitchen',
        compoundWithPrev: 'Stonewall',
      },
      {
        word: 'CLOCK',
        chunks: ['CL', 'OC', 'K'],
        clue: 'Mounted pendulum keeper above, runs with precision gears below',
        compoundWithPrev: 'Wall clock',
      },
    ],
  },
  {
    id: 'gold-rush',
    number: 9,
    title: 'Gold Rush',
    startAnchor: 'GOLD',
    endAnchor: 'HOLD',
    finalCompound: 'Household',
    rungs: [
      {
        word: 'RUSH',
        chunks: ['RU', 'SH'],
        clue: '1849 prospecting frenzy above, bumper-to-bumper commute below',
        compoundWithPrev: 'Gold rush',
      },
      {
        word: 'HOUR',
        chunks: ['HO', 'UR'],
        clue: 'Peak traffic period above, sand-filled sixty-minute timer below',
        compoundWithPrev: 'Rush hour',
      },
      {
        word: 'GLASS',
        chunks: ['GL', 'AS', 'S'],
        clue: 'Narrow-waisted timer above, sunlit botanical conservatory below',
        compoundWithPrev: 'Hourglass',
      },
      {
        word: 'HOUSE',
        chunks: ['HO', 'US', 'E'],
        clue: 'Crystal plant shelter above, everyone under one roof below',
        compoundWithPrev: 'Glasshouse',
      },
    ],
  },
  {
    id: 'crossroads',
    number: 10,
    title: 'Crossroads',
    startAnchor: 'RAIL',
    endAnchor: 'BOOK',
    finalCompound: 'Phonebook',
    rungs: [
      {
        word: 'ROAD',
        chunks: ['RO', 'AD'],
        clue: 'Iron locomotive line above, traffic barricade below',
        compoundWithPrev: 'Railroad',
      },
      {
        word: 'BLOCK',
        chunks: ['BL', 'OC', 'K'],
        clue: 'Detour obstacle above, classic comic-strip nickname below',
        compoundWithPrev: 'Roadblock',
      },
      {
        word: 'HEAD',
        chunks: ['HE', 'AD'],
        clue: 'Playful Charlie Brown tease above, personal audio gear below',
        compoundWithPrev: 'Blockhead',
      },
      {
        word: 'PHONE',
        chunks: ['PH', 'ON', 'E'],
        clue: 'Ear-worn listener above, thick yellow directory below',
        compoundWithPrev: 'Headphone',
      },
    ],
  },
  {
    id: 'high-tide',
    number: 11,
    title: 'High Tide',
    startAnchor: 'SEA',
    endAnchor: 'SIDE',
    finalCompound: 'Poolside',
    rungs: [
      {
        word: 'SHELL',
        chunks: ['SH', 'EL', 'L'],
        clue: 'Spiral treasure on the sand above, stunned reaction below',
        compoundWithPrev: 'Seashell',
      },
      {
        word: 'SHOCK',
        chunks: ['SH', 'OC', 'K'],
        clue: 'Sudden jolt above, sonic ripple after an impact below',
        compoundWithPrev: 'Shellshock',
      },
      {
        word: 'WAVE',
        chunks: ['WA', 'VE'],
        clue: 'Expanding blast front above, artificial surf attraction below',
        compoundWithPrev: 'Shockwave',
      },
      {
        word: 'POOL',
        chunks: ['PO', 'OL'],
        clue: 'Waterpark basin above, sunny lounge chair zone below',
        compoundWithPrev: 'Wave pool',
      },
    ],
  },
  {
    id: 'greenhouse',
    number: 12,
    title: 'Point Blank',
    startAnchor: 'BLACK',
    endAnchor: 'BLANK',
    finalCompound: 'Point blank',
    rungs: [
      {
        word: 'BOARD',
        chunks: ['BO', 'AR', 'D'],
        clue: 'Classroom slate above, coastal wooden promenade below',
        compoundWithPrev: 'Blackboard',
      },
      {
        word: 'WALK',
        chunks: ['WA', 'LK'],
        clue: 'Seaside planks above, covered pedestrian corridor below',
        compoundWithPrev: 'Boardwalk',
      },
      {
        word: 'WAY',
        chunks: ['WA', 'Y'],
        clue: 'Garden path above, charted navigation coordinate below',
        compoundWithPrev: 'Walkway',
      },
      {
        word: 'POINT',
        chunks: ['PO', 'IN', 'T'],
        clue: 'Route marker above, direct and unhesitating range below',
        compoundWithPrev: 'Waypoint',
      },
    ],
  },
];

/** Format a local Date into YYYY-MM-DD */
export function formatLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Deterministic daily puzzle index anchored to 2026-12-23 -> Puzzle #1 */
export function getDailyPuzzleForDate(dateKey: string): PuzzleDefinition {
  const epoch = Date.UTC(2026, 11, 23); // 2026-12-23 -> Puzzle #1
  const [y, m, d] = dateKey.split('-').map(Number);
  const current = Date.UTC(y, (m || 1) - 1, d || 1);
  const diffDays = Math.floor((current - epoch) / 86_400_000);
  const index = ((diffDays % PUZZLES.length) + PUZZLES.length) % PUZZLES.length;
  return PUZZLES[index];
}

export function getPuzzleById(id: string): PuzzleDefinition | undefined {
  return PUZZLES.find((p) => p.id === id);
}
