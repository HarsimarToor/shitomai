/* Change the brand here. The name, the page title and the big word on the first screen all follow. */
export const BRAND = { name: 'Shitomai', line: 'Fine jewelry you can pick up and turn before you buy it', year: 2026 };

export const METALS = { y: { name: 'Yellow gold', dot: '#d9a350' }, w: { name: 'White gold', dot: '#cfd3d6' }, r: { name: 'Rose gold', dot: '#dc9a7c' } };
export const GEMS = { moon: { name: 'Moonstone', dot: '#c8d8ea' }, blood: { name: 'Garnet', dot: '#a3142b' }, sea: { name: 'Sapphire', dot: '#1f4fb0' }, leaf: { name: 'Emerald', dot: '#0c7a4b' } };
export const CATS = { rings: 'Rings', necklaces: 'Necklaces', bracelets: 'Bracelets', pendants: 'Pendants' };

/* Sample pieces. Prices, weights and stones are placeholders until a real jeweller supplies theirs. */
export const PIECES = [
  { id: 'bakunawa', name: 'Bakunawa', cat: 'rings', price: 148000, gems: ['blood', 'leaf', 'sea', 'moon'], short: 'A serpent wound around the finger', text: 'One long gold body, every scale raised, with a polished stone set into its head and two more for its eyes.', specs: ['18k yellow gold', 'Oval cabochon on the head', 'About 14 g'] },
  { id: 'tala', name: 'Tala', cat: 'rings', price: 96000, metals: 1, short: 'One round diamond, a line of small ones', text: 'Named after the morning star. One round diamond in six fine claws, with ten smaller stones running down each shoulder.', specs: ['Round brilliant, 6.8 mm', '20 small diamonds', 'Band 1.9 mm'] },
  { id: 'sinag', name: 'Sinag', cat: 'rings', price: 118000, metals: 1, short: 'A diamond inside a circle of light', text: 'Sinag is a ray of light. Eighteen diamonds stand around the centre stone, carried on two slim rails.', specs: ['Round brilliant, 5.4 mm', '18 diamonds in the halo', 'Double band'] },
  { id: 'bituin', name: 'Bituin', cat: 'necklaces', price: 128000, metals: 1, short: 'One diamond on a fine chain', text: 'One round stone, held by four claws. One link, one chain, nothing else.', specs: ['Round brilliant, 57 faces', 'Cable chain, 45 cm', 'Four claw setting'] },
  { id: 'ilog', name: 'Ilog', cat: 'necklaces', price: 690000, metals: 1, short: 'A river of diamonds', text: 'Ilog means river. The stones grow as they reach the centre, so the line seems to run downhill.', specs: ['Graduated round brilliants', 'Each stone in its own cup', 'Hidden clasp'] },
  { id: 'ulan', name: 'Ulan', cat: 'bracelets', price: 420000, metals: 1, short: 'Forty-four drops of rain', text: 'Ulan means rain. Forty-four round diamonds, linked one by one, so the bracelet moves like water on the wrist.', specs: ['44 round brilliants', '3.4 mm each', 'Safety clasp'] },
  { id: 'seda', name: 'Seda', cat: 'bracelets', price: 186000, metals: 1, short: 'Silk, folded in gold', text: 'Seda means silk. Two ribbons of gold cross over the wrist, and a line of diamonds follows the fold.', specs: ['Two folded bands', 'Diamond edge', '58 mm inside'] },
  { id: 'perlas', name: 'Perlas', cat: 'pendants', price: 58000, metals: 1, short: 'A pearl under four diamonds', text: 'One round pearl hangs below four diamonds in a row, and swings a little with every step.', specs: ['Round pearl, 12 mm', '4 bezel set diamonds', 'Cable chain, 45 cm'] },
  { id: 'buwan', name: 'Buwan', cat: 'pendants', price: 64000, metals: 1, short: 'A new moon, lined with diamonds', text: 'Buwan means moon. A solid gold crescent with thirteen diamonds along its curve.', specs: ['13 diamonds', 'Solid crescent, 20 mm', 'Cable chain, 45 cm'] },
];
export const piece = id => PIECES.find(p => p.id === id);
export const peso = n => '₱' + n.toLocaleString('en-PH');
