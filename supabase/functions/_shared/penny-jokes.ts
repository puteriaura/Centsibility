// Kid-only meme jokes. Each one is wrong on purpose, then corrected at once with "Just kidding!".
// Never about balances, amounts, requests, loans, rewards or faith, and never anything a child could act on.
// The parent's Penny never imports this file.

export interface PennyJoke {
  text: string;
  /** Short and plain enough for children under 10. */
  simple: boolean;
}

export const PENNY_JOKES: readonly PennyJoke[] = [
  { text: "2 + 2 = 5… Just kidding! 2 + 2 = 4.", simple: true },
  { text: "5 + 5 = 55… Just kidding! 5 + 5 = 10.", simple: true },
  { text: "A cat says woof… Just kidding! A cat says meow.", simple: true },
  { text: "Fish can ride bicycles… Just kidding! Fish swim and we ride bicycles.", simple: true },
  { text: "Ice is hot… Just kidding! Ice is cold, so it melts in the sun.", simple: true },
  { text: "A week has ten days… Just kidding! A week has seven days.", simple: true },
  { text: "Penny can fly to the moon… Just kidding! Penny stays right here to chat with you.", simple: true },
  { text: "9 + 10 = 21… Just kidding! 9 + 10 = 19.", simple: false },
  { text: "10 × 10 = 1000… Just kidding! 10 × 10 = 100.", simple: false },
  { text: "A triangle has four sides… Just kidding! A triangle has three sides.", simple: false },
  { text: "No cap, 7 × 8 = 54… Just kidding! 7 × 8 = 56.", simple: false },
  { text: "1 + 1 = 11… Just kidding! 1 + 1 = 2. Sticking two ones together only looks like eleven.", simple: false },
  { text: "The moon is made of cheese… Just kidding! The moon is made of rock.", simple: false },
];

/** Words a joke must never touch: money in the app, requests, and faith. */
export const JOKE_FORBIDDEN = /\b(rm|ringgit|balance|points?|coins?|allowance|tabung|request|loan|reward|goal|sadaqah|zakat|allah|prophet|hadith|quran|qur.?an|pray|prayer|halal|haram|ramadan|raya|invest|spend|save|money)\b/i;

const JOKE_ASK = /\b(jokes?|lawak|make me laugh|something funny|tell me a meme|meme)\b/i;

/** A short, plain ask for a joke. Anything with an amount or a money word goes to the normal path. */
export function isJokeRequest(message: string): boolean {
  const text = message.trim();
  if (text.length === 0 || text.length > 60) return false;
  if (/\d/.test(text) || JOKE_FORBIDDEN.test(text)) return false;
  return JOKE_ASK.test(text);
}

export function pickJoke(ageGroup: string | null | undefined, random: () => number = Math.random): PennyJoke {
  const pool = ageGroup === "6-9" ? PENNY_JOKES.filter((joke) => joke.simple) : PENNY_JOKES;
  return pool[Math.min(pool.length - 1, Math.floor(random() * pool.length))];
}

export function jokeReply(ageGroup: string | null | undefined, random: () => number = Math.random): string {
  return `${pickJoke(ageGroup, random).text} Want another one?`;
}
