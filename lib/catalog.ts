// DATA DEMO. Field akun & daftar nominal ditulis dari pengetahuan umum (bukan API publisher) dan PERLU diverifikasi
// sebelum dipakai sungguhan. Semua harga (Rp) adalah dummy. Game tanpa data terverifikasi ditandai ready=false.
export type Field = { key: string; label: string; pattern?: string; options?: string[]; placeholder?: string };
export type Item = { id: string; label: string; price: number; bonus: number; stock: number; group: string };
export type Game = { slug: string; name: string; publisher: string; category: string; unit: string; fields: Field[]; items: Item[]; ready: boolean };
type Spec = { label: string; price: number; bonus?: number; group: string };

const raw: Record<string, string[]> = {
  MOBA: ["Mobile Legends: Bang Bang|Moonton|Diamond", "League of Legends: Wild Rift|Riot Games|Wild Cores", "Honor of Kings|TiMi Studio (Tencent)|Token", "Arena of Valor|Garena|Voucher", "Pokémon UNITE|The Pokémon Company|Aeos Gems"],
  "Battle Royale": ["PUBG Mobile|Krafton|UC", "Free Fire|Garena|Diamond", "Call of Duty: Mobile|Activision|CP", "Fortnite|Epic Games|V-Bucks", "Stumble Guys|Scopely|Gems"],
  "RPG & Gacha": ["Genshin Impact|HoYoverse|Genesis Crystal", "Honkai: Star Rail|HoYoverse|Oneiric Shard", "Zenless Zone Zero|HoYoverse|Monochrome", "Wuthering Waves|Kuro Games|Lunite", "Blue Archive|NEXON Games|Pyroxene", "Arknights|Hypergryph|Orundum", "Fate/Grand Order|Aniplex|Saint Quartz", "Goddess of Victory: Nikke|Shift Up|Gems"],
  FPS: ["Valorant|Riot Games|VP", "Counter-Strike 2|Valve|Steam Wallet", "Point Blank|Zepetto|Cash", "CrossFire|Smilegate|ZP", "Overwatch 2|Blizzard|Coins"],
  Sports: ["EA SPORTS FC Mobile|EA|FC Points", "eFootball|Konami|Coins", "NBA 2K Mobile|2K|VC", "Rocket League|Psyonix|Credits"],
  "Sandbox & Casual": ["Minecraft|Mojang Studios|Minecoins", "Roblox|Roblox Corporation|Robux", "Clash of Clans|Supercell|Gems", "Clash Royale|Supercell|Gems", "Brawl Stars|Supercell|Gems", "Among Us|Innersloth|Stars"],
};

const HOYO_SV = ["Asia", "America", "Europe", "TW, HK, MO"];
const hoyo = (): Field[] => [
  { key: "uid", label: "UID", pattern: "^[0-9]{9,10}$", placeholder: "Contoh: 800123456" },
  { key: "server", label: "Server", options: HOYO_SV },
];
const tag = (): Field[] => [{ key: "tag", label: "Player Tag", pattern: "^#?[0289PYLQGRJCUV]{3,12}$", placeholder: "#2PP0Y8L" }];
const unitItems = (unit: string, list: string, ppu: number, group: string): Spec[] =>
  list.split(",").map((s) => { const [q, b = "0"] = s.split("+"); return { label: `${q} ${unit}`, price: Math.round((Number(q) * ppu) / 100) * 100, bonus: Number(b), group }; });
const pass = (label: string, price: number): Spec => ({ label, price, group: "Pass & Membership" });
const fixed = (label: string, price: number): Spec => ({ label, price, group: "Voucher" });
const HOYO_LIST = "60,300+30,980+110,1980+260,3280+600,6480+1600";

const specs: Record<string, { fields: Field[]; items: Spec[] }> = {
  "mobile-legends-bang-bang": {
    fields: [{ key: "uid", label: "User ID", pattern: "^[0-9]{6,12}$", placeholder: "Contoh: 123456789" }, { key: "zone", label: "Zone ID", pattern: "^[0-9]{3,6}$", placeholder: "Contoh: 2001" }],
    items: [...unitItems("Diamond", "5,12,19,28,44,59,86,172,257,344,429,514,706,878,1412,2195,3688,5532,9288", 270, "Diamond"), pass("Weekly Diamond Pass", 28000), pass("Twilight Pass", 140000)],
  },
  "free-fire": {
    fields: [{ key: "uid", label: "Player ID", pattern: "^[0-9]{7,13}$", placeholder: "Contoh: 123456789" }],
    items: [...unitItems("Diamond", "5,12,50,70,140,355,720,1450,2180,3640,7290,36500", 145, "Diamond"), pass("Membership Mingguan", 30000), pass("Membership Bulanan", 150000)],
  },
  "pubg-mobile": {
    fields: [{ key: "uid", label: "Player ID", pattern: "^[0-9]{8,13}$", placeholder: "Contoh: 5123456789" }],
    items: unitItems("UC", "60,325,660,1800,3850,8100", 250, "UC"),
  },
  "genshin-impact": { fields: hoyo(), items: [...unitItems("Genesis Crystal", HOYO_LIST, 250, "Crystal"), pass("Blessing of the Welkin Moon", 79000)] },
  "honkai-star-rail": { fields: hoyo(), items: [...unitItems("Oneiric Shard", HOYO_LIST, 250, "Shard"), pass("Express Supply Pass", 79000)] },
  "zenless-zone-zero": { fields: hoyo(), items: [...unitItems("Monochrome", HOYO_LIST, 250, "Monochrome"), pass("Inter-Knot Membership", 79000)] },
  "wuthering-waves": {
    fields: [{ key: "uid", label: "UID", pattern: "^[0-9]{9}$", placeholder: "Contoh: 100123456" }, { key: "server", label: "Server", options: ["Asia", "Europe", "America", "HMT", "SEA"] }],
    items: [...unitItems("Lunite", HOYO_LIST, 250, "Lunite"), pass("Lunite Subscription", 79000)],
  },
  valorant: {
    fields: [{ key: "riot", label: "Riot ID", pattern: "^.{3,16}#[A-Za-z0-9]{3,5}$", placeholder: "NamaKamu#TAG" }],
    items: unitItems("VP", "475,1000,2050,3650,5350,11000", 150, "Valorant Points"),
  },
  roblox: {
    fields: [{ key: "user", label: "Username Roblox", pattern: "^[A-Za-z0-9_]{3,20}$", placeholder: "username" }],
    items: unitItems("Robux", "400,800,1700,4500,10000,22500", 220, "Robux"),
  },
  minecraft: {
    fields: [{ key: "gt", label: "Gamertag Microsoft", pattern: "^.{3,32}$", placeholder: "Gamertag" }],
    items: unitItems("Minecoins", "320,800,1720,3500,8800", 120, "Minecoins"),
  },
  "clash-of-clans": { fields: tag(), items: unitItems("Gems", "80,500,1200,2500,6500,14000", 190, "Gems") },
  "clash-royale": { fields: tag(), items: unitItems("Gems", "80,500,1200,2500,6500,14000", 190, "Gems") },
  "brawl-stars": { fields: tag(), items: unitItems("Gems", "30,80,170,360,950,2000", 220, "Gems") },
  fortnite: {
    fields: [{ key: "epic", label: "Epic Display Name", pattern: "^.{3,16}$", placeholder: "Nama Epic" }],
    items: unitItems("V-Bucks", "1000,2800,5000,13500", 140, "V-Bucks"),
  },
  "counter-strike-2": {
    fields: [{ key: "email", label: "Email penerima kode", pattern: "^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$", placeholder: "nama@email.com" }],
    items: [12000, 45000, 60000, 90000, 120000, 250000, 400000, 600000].map((p) => fixed(`Steam Wallet Rp${p.toLocaleString("id-ID")}`, p)),
  },
};

const slugify = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const hash = (s: string) => { let n = 0; for (const c of s) n = (n * 31 + c.charCodeAt(0)) >>> 0; return n; };

export const categories = Object.keys(raw);

export const games: Game[] = Object.entries(raw).flatMap(([category, list]) =>
  list.map((r) => {
    const [name, publisher, unit] = r.split("|");
    const slug = slugify(name);
    const s = specs[slug];
    return {
      slug, name, publisher, category, unit, ready: !!s, fields: s?.fields ?? [],
      items: (s?.items ?? []).map((i, n) => ({ id: `${slug}-${n}`, label: i.label, price: i.price, bonus: i.bonus ?? 0, group: i.group, stock: 100 + (hash(`${slug}${n}`) % 900) })),
    };
  }),
);

export const getGame = (slug: string) => games.find((g) => g.slug === slug);
