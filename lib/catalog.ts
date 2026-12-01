// Sumber kebenaran harga (server). Nanti dipindah ke database via Prisma.
export type Item = { id: string; label: string; price: number };
export type Game = { slug: string; name: string; category: string; idLabel: string; items: Item[] };

export const games: Game[] = [
  { slug: "mobile-legends", name: "Mobile Legends", category: "MOBA", idLabel: "User ID", items: [
    { id: "ml-86", label: "86 Diamonds", price: 20000 },
    { id: "ml-172", label: "172 Diamonds", price: 39000 },
    { id: "ml-344", label: "344 Diamonds", price: 77000 } ] },
  { slug: "free-fire", name: "Free Fire", category: "Battle Royale", idLabel: "Player ID", items: [
    { id: "ff-70", label: "70 Diamonds", price: 10000 },
    { id: "ff-140", label: "140 Diamonds", price: 20000 },
    { id: "ff-355", label: "355 Diamonds", price: 50000 } ] },
  { slug: "pubg-mobile", name: "PUBG Mobile", category: "Battle Royale", idLabel: "Player ID", items: [
    { id: "pubg-60", label: "60 UC", price: 15000 },
    { id: "pubg-325", label: "325 UC", price: 75000 } ] },
];

export const getGame = (slug: string) => games.find((g) => g.slug === slug);
