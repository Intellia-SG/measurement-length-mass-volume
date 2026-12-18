// src/utils/narration.js
export const say       = (text) => ({ text, style: 'statement' });
export const ask       = (text) => ({ text, style: 'question' });
export const cheer     = (text) => ({ text, style: 'encouragement' });
export const emphasize = (text) => ({ text, style: 'emphasis' });
export const think     = (text) => ({ text, style: 'thinking' });
export const celebrate = (text) => ({ text, style: 'celebration' });
export const instruct  = (text) => ({ text, style: 'instruction' });

export {
  VOICE_SETTINGS,
  VOICE_ID,
  VOICE_MODEL,
} from '../config/audio.config.js';

export function introNarration() {
  return [cheer("Let's explore length, mass and volume!")];
}

export function wonderHookNarration(wonder) {
  if (!wonder) return [];
  return [
    cheer(`Hmm, I wonder! ${wonder.question}`),
    think(wonder.subtext),
  ];
}

// Aligned 1-to-1 with the 3 Story Sections (A, B, C)
export const storyNarrations = {
  measurement: [
    say("Zara is marking the border of the new class garden bed. She has a ribbon that is 2 metres long. Her teacher asks: how many centimetres is that ribbon? Zara isn't sure how to change metres into centimetres. Let's help Zara!"),
    say("Kabir shows her a trick: every 1 metre is exactly the same as 100 centimetres! That means 2 metres is just 2 groups of 100 centimetres. So Zara multiplies: 2 times 100 equals 200 centimetres. Same length, smaller units!"),
    say("The same trick works for mass and volume too, says Kabir. His bag of rice is labelled 3 kilograms — that's 3 times 1000 equals 3000 grams. His water bottle holds 2 litres — that's 2 times 1000 equals 2000 millilitres. Value times factor equals result! Crack the conversion secret!"),
  ],
};

// Aligned 1-to-1 with the 3 Simulation Stations (A, B, C)
const SIMULATION_NARRATIONS = [
  [say("Station A — Garden Length Lab! Pick real garden items, lay down metre strips, and convert between metres, centimetres, and millimetres.")],
  [say("Station B — Pantry Scale Lab! Place rice bags, apple baskets, and flour pouches on the kitchen scale to master kilograms and grams.")],
  [say("Station C — Juice and Water Lab! Pour juice boxes, lemonade pitchers, and watering cans into the graduated tank to master litres and millilitres.")],
];

export function simulationStationNarration(stationIndex) {
  return SIMULATION_NARRATIONS[stationIndex] ?? [];
}

export const CORRECT_NARRATIONS = [
  cheer("Excellent! You've got it!"),
  cheer('Brilliant! Keep going!'),
  cheer("That's exactly right! Well done!"),
];

export const WRONG_NARRATIONS = [
  think('Not quite, but good try! Remember to multiply the value by the factor.'),
  think('Almost! Check the units and numbers carefully and try again.'),
];

export function bossBattleNarration() {
  return [emphasize('The Boss Battle begins! Answer the questions correctly to defeat the boss and claim your Measurement Master trophy!')];
}

export function bossWinNarration() {
  return [celebrate('You defeated the boss! The Golden Measurement Trophy is yours!')];
}
