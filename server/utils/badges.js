// The five profile badges. A user must buy them in order, from level 1 up to level 5.
const TIERS = [
  { level: 1, name: "Rookie", cost: 50, description: "Your first step on NoteHub." },
  { level: 2, name: "Contributor", cost: 150, description: "You share notes that help others." },
  { level: 3, name: "Scholar", cost: 300, description: "A trusted name in the community." },
  { level: 4, name: "Mentor", cost: 600, description: "Students learn from your notes." },
  { level: 5, name: "Maestro", cost: 1000, description: "The highest honour on NoteHub." },
];

function tierOf(level) {
  return TIERS.find((tier) => tier.level === Number(level)) || null;
}

module.exports = { TIERS, tierOf };
