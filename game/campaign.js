// Campaign data: 40 snow gardens, each played in 4 winds.
// Counts are summed from this data by tools/verify.mjs.
export const WINDS = [
  { name: 'North', dx: 0, dy: 1, veerTo: 'East' },
  { name: 'East', dx: -1, dy: 0, veerTo: 'South' },
  { name: 'South', dx: 0, dy: -1, veerTo: 'West' },
  { name: 'West', dx: 1, dy: 0, veerTo: 'North' },
];
export const DISTRICTS = [
  'Fountain Market', 'Cedar Steps', 'Glass Orangery', 'Salt Arcade',
  'Winter Baths', 'Perfume Vaults', 'Bell Cloister', 'Ice Conservatory',
  'Amber Court', 'The Long Hedge',
];
const GARDEN_WORDS = [
  'Fountain', 'Cedar', 'Glass', 'Salt', 'Winter', 'Perfume', 'Bell',
  'Ice', 'Amber', 'Hedge', 'Marble', 'Velvet', 'Copper', 'Jasmine',
  'Saffron', 'Myrrh', 'Camphor', 'Vetiver', 'Orris', 'Tuberose',
];
export function gardenAt(index) {
  const district = DISTRICTS[Math.floor(index / 4) % DISTRICTS.length];
  const word = GARDEN_WORDS[index % GARDEN_WORDS.length];
  return {
    index,
    name: `${word} Garden ${index + 1}`,
    district,
    wardens: 3 + (index % 4),
    hides: 5 + ((index * 7) % 9),
    vial: 180 + ((index * 20) % 560),
    purse: 70 + ((index * 29) % 90),
  };
}
export const GARDENS = Array.from({ length: 40 }, (_, i) => gardenAt(i));
export function levelAt(level) {
  const garden = GARDENS[Math.floor(level / 4) % 40];
  const wind = WINDS[level % 4];
  return { level: level + 1, garden, wind, medal: 40 + (level % 5) * 10 };
}
export function campaignCounts() {
  let wardens = 0, hides = 0, vials = 0;
  for (let level = 0; level < 160; level++) {
    const { garden } = levelAt(level);
    wardens += garden.wardens;
    hides += garden.hides;
    vials += garden.vial;
  }
  return {
    gardens: 40, winds: 4, levels: 160, districts: DISTRICTS.length,
    medals: 160 * 3, wardenShifts: wardens, hides, vialValue: vials,
  };
}
