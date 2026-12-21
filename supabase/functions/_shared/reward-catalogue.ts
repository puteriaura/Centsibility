// Quests pay 300 to 500 points, so the cheapest reward costs the smallest quest payout:
// one quest always unlocks something. The server reads these prices, never the browser.
export const SUGGESTED_REWARDS = [
  { name: "Pick the family movie", cost: 300, icon: "movie" },
  { name: "Special treat or snack", cost: 430, icon: "treat" },
  { name: "Stay up 30 min late", cost: 855, icon: "moon" },
  { name: "Toy of my choice", cost: 645, icon: "game" },
  { name: "Day at the park", cost: 345, icon: "park" },
  { name: "New book of my choice", cost: 430, icon: "book" },
  { name: "Cook favourite meal", cost: 320, icon: "meal" },
  { name: "Fun outing with parent", cost: 430, icon: "outing" },
];
