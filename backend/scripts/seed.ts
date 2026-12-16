// Hangs dummy ornaments through the public API, exactly as phones would.
// Usage: npm run seed --prefix backend -- [count=40] [baseUrl=http://localhost:3001]
const count = Number(process.argv[2] ?? 40);
const base = (process.argv[3] ?? "http://localhost:3001").replace(/\/$/, "");

const SHAPES = ["ball", "drop", "gift", "star"];
const COLORS = ["#4896AC", "#FBB61B", "#202946", "#8CE7FF", "#C8323C", "#E86A9E", "#F2F7FC", "#7A5CC7"];
const ICONS = ["none", "star", "heart", "snow", "bell"];
const DEPARTMENTS = ["Technology", "HR", "Marcom", null];
const MESSAGES = [
  "Thank you for every late-night debug session. 2027: ship more, stress less!",
  "Best part of 2026 was meeting all of you.",
  "Wishing everyone a cozy break and a brave new year.",
  "Secret Santa, please be kind to me this year.",
  "More coffee chats in 2027, please!",
  "Proud of what this club built in 2026.",
  "Merry Christmas, NCT family.",
  "Grateful for the people who made this year lighter.",
];

let ok = 0;
for (let i = 0; i < count; i++) {
  const res = await fetch(`${base}/api/ornaments`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      name: `Test member ${i + 1}`,
      department: DEPARTMENTS[i % DEPARTMENTS.length],
      message: MESSAGES[i % MESSAGES.length],
      shape: SHAPES[i % SHAPES.length],
      color: COLORS[(i * 3) % COLORS.length],
      icon: ICONS[i % ICONS.length],
    }),
  });
  if (res.ok) ok++;
  else console.warn(`#${i + 1}:`, (await res.json()).error?.message);
}
console.log(`Hung ${ok}/${count} test ornaments on ${base}. Remove them before launch (see README).`);
export {};
