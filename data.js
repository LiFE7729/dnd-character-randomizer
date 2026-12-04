
/* ==============================
   Races and racial ability bonuses
   ============================== */

const RACES = [
    { name: "Elf", bonuses: { DEX: 2 } },
    { name: "Orc", bonuses: { STR: 2, CON: 1 } },
    { name: "Human", bonuses: {
        STR: 1, DEX: 1, CON: 1,
        INT: 1, WIS: 1, CHA: 1
    }},
    { name: "Gnome", bonuses: { INT: 2 } },
    { name: "Dragonborn", bonuses: { STR: 2, CHA: 1 } },
    { name: "Tiefling", bonuses: { CHA: 2, INT: 1 } },
    { name: "Minotaur", bonuses: { STR: 2, CON: 1 } },
    { name: "Goliath", bonuses: { STR: 2, CON: 1 } },
    { name: "Halfling", bonuses: { DEX: 2 } },
    { name: "Goblin", bonuses: { DEX: 2, CON: 1 } },
    { name: "Kobold", bonuses: { DEX: 2, STR: -2 } },
    { name: "Centaur", bonuses: { STR: 2, WIS: 1 } },
    { name: "Bugbear", bonuses: { STR: 2, DEX: 1 } },
    { name: "Fairy", bonuses: { DEX: 2, CHA: 1 } },
    { name: "Kenku", bonuses: { DEX: 2, WIS: 1 } },
    { name: "Harengon", bonuses: { DEX: 2, WIS: 1 } },
    { name: "Hobgoblin", bonuses: { CON: 2, INT: 1 } },
    { name: "Troll", bonuses: { STR: 2, CON: 1 } },
    { name: "Duergar", bonuses: { CON: 2, STR: 1 } },
    { name: "Dwarf", bonuses: { CON: 2 } }
];


/* ==============================
   Classes and magic eligibility
   ============================== */

const CLASSES = [
    { name: "Wizard", magic: true },
    { name: "Barbarian", magic: false },
    { name: "Bard", magic: true },
    { name: "Cleric", magic: true },
    { name: "Monk", magic: false },
    { name: "Rogue", magic: false },
    { name: "Sorcerer", magic: true },
    { name: "Fighter", magic: false },
    { name: "Druid", magic: true },
    { name: "Ranger", magic: true },
    { name: "Warlock", magic: true },
    { name: "Paladin", magic: true }
];


/* ==============================
   Magic types
   ============================== */

const MAGIC = [
    "Fire",
    "Ice",
    "Lightning",
    "Air",
    "Water",
    "Necrotic",
    "Earth",
    "Psychic"
];


/* ==============================
   Armor types
   ============================== */

const ARMOR = [
    "Loincloth",
    "Robes",
    "Leather",
    "Studded Leather",
    "Hide",
    "Scale",
    "Spiked",
    "Half Plate",
    "Ring Mail",
    "Chain Mail",
    "Splint",
    "Full Plate"
];


/* ==============================
   Weapons

   dual: Eligible for dual wielding

   magic:
     none   = No inherent magic
     always = Always magical
     chance = 50% chance of magic
   ============================== */

const WEAPONS = [
    { name: "Unarmed", dual: false, magic: "none" },
    { name: "Shortsword", dual: true, magic: "none" },
    { name: "Spear", dual: true, magic: "none" },
    { name: "Bow", dual: false, magic: "none" },
    { name: "Club", dual: true, magic: "none" },
    { name: "Mace/Flail", dual: true, magic: "none" },
    { name: "Staff", dual: true, magic: "chance" },
    { name: "Crossbow", dual: false, magic: "none" },
    { name: "Longsword", dual: true, magic: "none" },
    { name: "Curved Sword", dual: true, magic: "none" },
    { name: "Rapier", dual: true, magic: "none" },
    { name: "Handaxe", dual: true, magic: "none" },
    { name: "Battleaxe", dual: true, magic: "none" },
    { name: "Lance", dual: false, magic: "none" },
    { name: "Wand", dual: true, magic: "always" },
    { name: "Greatclub", dual: false, magic: "none" },
    { name: "Halberd", dual: false, magic: "none" },
    { name: "Sling", dual: false, magic: "none" },
    { name: "Scythe", dual: false, magic: "none" },
    { name: "Greatsword", dual: false, magic: "none" }
];
