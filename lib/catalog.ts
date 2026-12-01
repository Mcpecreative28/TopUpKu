// Data demo (dummy). Sumber kebenaran harga ada di server; nanti dipindah ke database via Prisma.
export type Item = { id: string; label: string; price: number; bonus: number; stock: number };
export type Game = { slug: string; name: string; publisher: string; category: string; unit: string; idLabel: string; items: Item[] };

const raw: Record<string, string[]> = {
  MOBA: ["Mobile Legends: Bang Bang|Moonton|Diamond", "League of Legends: Wild Rift|Riot Games|Wild Cores", "Honor of Kings|TiMi Studio (Tencent)|Token", "Arena of Valor|Garena|Voucher", "Pokémon UNITE|The Pokémon Company|Aeos Gems"],
  "Battle Royale": ["PUBG Mobile|Krafton|UC", "Free Fire|Garena|Diamond", "Call of Duty: Mobile|Activision|CP", "Fortnite|Epic Games|V-Bucks", "Stumble Guys|Scopely|Gems"],
  "RPG & Gacha": ["Genshin Impact|HoYoverse|Genesis Crystal", "Honkai: Star Rail|HoYoverse|Oneiric Shard", "Zenless Zone Zero|HoYoverse|Monochrome", "Wuthering Waves|Kuro Games|Lunite", "Blue Archive|NEXON Games|Pyroxene", "Arknights|Hypergryph|Orundum", "Fate/Grand Order|Aniplex|Saint Quartz", "Goddess of Victory: Nikke|Shift Up|Gems"],
  FPS: ["Valorant|Riot Games|VP", "Counter-Strike 2|Valve|Steam Credit", "Point Blank|Zepetto|Cash", "CrossFire|Smilegate|ZP", "Overwatch 2|Blizzard|Coins"],
  Sports: ["EA SPORTS FC Mobile|EA|FC Points", "eFootball|Konami|Coins", "NBA 2K Mobile|2K|VC", "Rocket League|Psyonix|Credits"],
  "Sandbox & Casual": ["Minecraft|Mojang Studios|Minecoins", "Roblox|Roblox Corporation|Robux", "Clash of Clans|Supercell|Gems", "Clash Royale|Supercell|Gems", "Brawl Stars|Supercell|Gems", "Among Us|Innersloth|Stars"],
};

const slugify = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const hash = (s: string) => { let n = 0; for (const c of s) n = (n * 31 + c.charCodeAt(0)) >>> 0; return n; };
const tiers = [60, 300, 980];

export const categories = Object.keys(raw);

export const games: Game[] = Object.entries(raw).flatMap(([category, list]) =>
  list.map((r) => {
    const [name, publisher, unit] = r.split("|");
    const slug = slugify(name);
    const h = hash(slug);
    const ppu = 230 + (h % 6) * 20;
    return {
      slug, name, publisher, category, unit, idLabel: "User ID",
      items: tiers.map((q, i) => ({
        id: `${slug}-${q}`,
        label: `${q} ${unit}`,
        price: Math.round((q * ppu) / 1000) * 1000,
        bonus: Math.round(q * [0, 0.05, 0.1][i]),
        stock: 50 + ((h >>> i) % 950),
      })),
    };
  }),
);

export const getGame = (slug: string) => games.find((g) => g.slug === slug);
