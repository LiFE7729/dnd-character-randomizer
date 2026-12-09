
/* ==================================================
   THE ADVENTURER'S TAVERN
   Version 2.0
   Skyrim Campaign Data
   ================================================== */


/* ==================================================
   01 — Playable Races
   ================================================== */

const SKYRIM_RACES = [

    {
        name: "Nord",

        bonuses: {
            STR: 1, DEX: 1, CON: 1,
            INT: 1, WIS: 1, CHA: 1
        },

        traits: [
            {
                name: "Resist Frost",
                description: "50% frost damage resistance."
            }
        ]
    },

    {
        name: "Imperial",

        bonuses: {
            STR: 1, DEX: 1, CON: 1,
            INT: 1, WIS: 1, CHA: 1
        },

        traits: [
            {
                name: "Imperial Luck",
                description: "Receive 10% extra coin."
            }
        ]
    },

    {
        name: "Breton",

        bonuses: {
            STR: 1, DEX: 1, CON: 1,
            INT: 1, WIS: 1, CHA: 1
        },

        traits: [
            {
                name: "Magic Resistance",
                description: "Receive half damage from spells and magical effects."
            }
        ]
    },

    {
        name: "Redguard",

        bonuses: {
            STR: 1, DEX: 1, CON: 1,
            INT: 1, WIS: 1, CHA: 1
        },

        traits: [
            {
                name: "Resist Poison",
                description: "50% poison damage resistance."
            }
        ]
    },

    {
        name: "High Elf",

        bonuses: {
            DEX: 2,
            INT: 1
        },

        traits: [
            {
                name: "Magic Resistance",
                description: "Receive half damage from spells and magical effects."
            }
        ]
    },

    {
        name: "Wood Elf",

        bonuses: {
            DEX: 2,
            WIS: 1
        },

        traits: [
            {
                name: "Resist Poison",
                description: "50% poison damage resistance."
            },
            {
                name: "Resist Disease",
                description: "50% chance to resist disease."
            }
        ]
    },

    {
        name: "Dark Elf",

        bonuses: {
            DEX: 2,
            CHA: 1
        },

        traits: [
            {
                name: "Resist Fire",
                description: "50% fire damage resistance."
            }
        ]
    },

    {
        name: "Orc",

        bonuses: {
            STR: 2,
            CON: 1
        },

        traits: [
            {
                name: "Natural Toughness",
                description: "Reduce bludgeoning, piercing and slashing damage by 10%. Round final damage down."
            }
        ]
    },

    {
        name: "Khajiit",

        bonuses: {
            DEX: 2,
            CHA: 1
        },

        traits: [
            {
                name: "Claws",
                description: "Deal an additional 1D6 unarmed damage."
            },
            {
                name: "Darkvision",
                description: "Ability to see in darkness."
            }
        ]
    },

    {
        name: "Argonian",

        bonuses: {
            CON: 2,
            WIS: 1
        },

        traits: [
            {
                name: "Resist Disease",
                description: "50% chance to resist disease."
            },
            {
                name: "Waterbreathing",
                description: "Ability to breathe underwater."
            }
        ]
    }

];


/* ==================================================
   02 — Guardian Stones
   ================================================== */

const SKYRIM_STONES = [

    {
        name: "Warrior",
        description: "Strength and martial combat."
    },

    {
        name: "Thief",
        description: "Agility, stealth and precision."
    },

    {
        name: "Mage",
        description: "Magic and arcane knowledge."
    }

];


/* ==================================================
   03 — Character Classes

   magic: Starting spell eligibility
   schools: Eligible schools of magic
   spellCount: Number of starting spells
   armor: Eligible armor categories
   ================================================== */

const SKYRIM_CLASSES = [

    /* Warrior Stone */

    {
        name: "Barbarian",
        stone: "Warrior",
        magic: false,
        schools: [],
        spellCount: 0,
        armor: ["Clothing", "Light"]
    },

    {
        name: "Monk",
        stone: "Warrior",
        magic: false,
        schools: [],
        spellCount: 0,
        armor: ["Clothing"]
    },

    {
        name: "Fighter",
        stone: "Warrior",
        magic: false,
        schools: [],
        spellCount: 0,
        armor: ["Clothing", "Light", "Heavy"]
    },

    {
        name: "Paladin",
        stone: "Warrior",
        magic: true,
        schools: ["Restoration", "Alteration"],
        spellCount: 2,
        armor: ["Light", "Heavy"]
    },


    /* Thief Stone */

    {
        name: "Rogue",
        stone: "Thief",
        magic: false,
        schools: [],
        spellCount: 0,
        armor: ["Clothing", "Light"]
    },

    {
        name: "Ranger",
        stone: "Thief",
        magic: true,
        schools: ["Restoration", "Conjuration"],
        spellCount: 2,
        armor: ["Clothing", "Light"]
    },

    {
        name: "Bard",
        stone: "Thief",
        magic: true,
        schools: ["Illusion", "Restoration"],
        spellCount: 2,
        armor: ["Clothing", "Light"]
    },

    {
        name: "Assassin",
        stone: "Thief",
        magic: false,
        schools: [],
        spellCount: 0,
        armor: ["Clothing", "Light"]
    },


    /* Mage Stone */

    {
        name: "Wizard",
        stone: "Mage",
        magic: true,

        schools: [
            "Alteration",
            "Conjuration",
            "Destruction",
            "Illusion",
            "Restoration"
        ],

        spellCount: 3,
        armor: ["Clothing"]
    },

    {
        name: "Cleric",
        stone: "Mage",
        magic: true,
        schools: ["Restoration", "Alteration"],
        spellCount: 3,
        armor: ["Clothing", "Light", "Heavy"]
    },

    {
        name: "Sorcerer",
        stone: "Mage",
        magic: true,
        schools: ["Destruction", "Alteration", "Illusion"],
        spellCount: 3,
        armor: ["Clothing"]
    },

    {
        name: "Warlock",
        stone: "Mage",
        magic: true,
        schools: ["Conjuration", "Destruction", "Illusion"],
        spellCount: 3,
        armor: ["Clothing", "Light"]
    }

];


/* ==================================================
   04 — Factions

   condition: Eligible supernatural condition.
   Null indicates no supernatural coin flip.
   ================================================== */

const SKYRIM_FACTIONS = [

    {
        name: "The Companions",
        description: "Warriors and mercenaries.",
        condition: "Werewolf"
    },

    {
        name: "College of Winterhold",
        description: "Practitioners of magic.",
        condition: null
    },

    {
        name: "Thieves Guild",
        description: "Thieves, smugglers and criminals.",
        condition: null
    },

    {
        name: "Dark Brotherhood",
        description: "An order of assassins.",
        condition: null
    },

    {
        name: "Imperial Legion",
        description: "Military forces of the Empire.",
        condition: null
    },

    {
        name: "Stormcloaks",
        description: "The Nordic rebellion.",
        condition: null
    },

    {
        name: "Dawnguard",
        description: "An order of vampire hunters.",
        condition: null
    },

    {
        name: "Volkihar Clan",
        description: "An ancient vampire clan.",
        condition: "Vampire"
    },

    {
        name: "The Blades",
        description: "Dragon hunters and warriors.",
        condition: null
    },

    {
        name: "Unaffiliated",
        description: "An independent adventurer.",
        condition: null
    }

];


/* ==================================================
   05 — Supernatural Conditions

   Detailed combat mechanics are handled
   separately by the Dungeon Master.
   ================================================== */

const SKYRIM_CONDITIONS = {

    Werewolf: {

        name: "Werewolf",
        title: "The Beast Blood",

        traits: [

            {
                name: "Beast Form",
                description: "Transform into a werewolf."
            },

            {
                name: "Enhanced Strength",
                description: "Increased physical strength while transformed."
            },

            {
                name: "Enhanced Movement",
                description: "Increased movement while transformed."
            },

            {
                name: "Disease Immunity",
                description: "Immune to disease."
            },

            {
                name: "Silver Weakness",
                description: "Vulnerable to silver weapons."
            },

            {
                name: "Transformation Restrictions",
                description: "Cannot use weapons, armor or spells while transformed."
            }

        ]

    },

    Vampire: {

        name: "Vampire",
        title: "The Gift of Molag Bal",

        traits: [

            {
                name: "Vampiric Drain",
                description: "Drain life from another creature."
            },

            {
                name: "Darkvision",
                description: "Ability to see in darkness."
            },

            {
                name: "Resist Frost",
                description: "50% frost damage resistance."
            },

            {
                name: "Disease Immunity",
                description: "Immune to disease."
            },

            {
                name: "Fire Weakness",
                description: "Vulnerable to fire damage."
            },

            {
                name: "Sunlight Weakness",
                description: "Suffers penalties in direct sunlight."
            }

        ]

    }

};


/* ==================================================
   06 — Starting Armor

   faction: null means standard equipment.

   Faction-exclusive equipment is available
   only when the matching faction is selected
   and the character's class permits it.
   ================================================== */

const SKYRIM_ARMOR = [

    /* Clothing */

    {
        name: "Fine Clothes",
        type: "Clothing",
        faction: null
    },

    {
        name: "Roughskin Tunic",
        type: "Clothing",
        faction: null
    },

    {
        name: "Belted Tunic",
        type: "Clothing",
        faction: null
    },

    {
        name: "Loin Cloth",
        type: "Clothing",
        faction: null
    },

    {
        name: "Magic Robes",
        type: "Clothing",
        faction: "College of Winterhold"
    },


    /* Light Armor */

    {
        name: "Hide",
        type: "Light",
        faction: null
    },

    {
        name: "Leather",
        type: "Light",
        faction: null
    },

    {
        name: "Scaled",
        type: "Light",
        faction: null
    },

    {
        name: "Imperial Armor",
        type: "Light",
        faction: "Imperial Legion"
    },

    {
        name: "Stormcloak Armor",
        type: "Light",
        faction: "Stormcloaks"
    },

    {
        name: "Thieves Guild Armor",
        type: "Light",
        faction: "Thieves Guild"
    },

    {
        name: "Shrouded Armor",
        type: "Light",
        faction: "Dark Brotherhood"
    },

    {
        name: "Dawnguard Armor",
        type: "Light",
        faction: "Dawnguard"
    },

    {
        name: "Vampire Armor",
        type: "Light",
        faction: "Volkihar Clan"
    },


    /* Heavy Armor */

    {
        name: "Iron",
        type: "Heavy",
        faction: null
    },

    {
        name: "Steel",
        type: "Heavy",
        faction: null
    },

    {
        name: "Steel Plate",
        type: "Heavy",
        faction: null
    },

    {
        name: "Dwarven",
        type: "Heavy",
        faction: null
    },

    {
        name: "Blades Armor",
        type: "Heavy",
        faction: "The Blades"
    }

];


/* ==================================================
   07 — Starting Weapons

   dual: Eligible for a secondary equipment roll.

   secondaryRule:
       none   = No secondary equipment
       shield = Steel Shield only
       any    = Standard secondary equipment pool

   magic:
       none   = Non-magical weapon
       always = Requires independent magic roll
   ================================================== */

const SKYRIM_WEAPONS = [

    {
        name: "Unarmed",
        type: "Unarmed",
        dual: true,
        secondaryRule: "shield",
        magic: "none"
    },

    {
        name: "Iron Sword",
        type: "One-handed",
        dual: true,
        secondaryRule: "any",
        magic: "none"
    },

    {
        name: "Steel Sword",
        type: "One-handed",
        dual: true,
        secondaryRule: "any",
        magic: "none"
    },

    {
        name: "Steel War Axe",
        type: "One-handed",
        dual: true,
        secondaryRule: "any",
        magic: "none"
    },

    {
        name: "Mace",
        type: "One-handed",
        dual: true,
        secondaryRule: "any",
        magic: "none"
    },

    {
        name: "Scimitar",
        type: "One-handed",
        dual: true,
        secondaryRule: "any",
        magic: "none"
    },

    {
        name: "Magic Staff",
        type: "One-handed",
        dual: true,
        secondaryRule: "any",
        magic: "always"
    },

    {
        name: "Steel Greatsword",
        type: "Two-handed",
        dual: false,
        secondaryRule: "none",
        magic: "none"
    },

    {
        name: "Steel Battleaxe",
        type: "Two-handed",
        dual: false,
        secondaryRule: "none",
        magic: "none"
    },

    {
        name: "Steel Warhammer",
        type: "Two-handed",
        dual: false,
        secondaryRule: "none",
        magic: "none"
    },

    {
        name: "Bow",
        type: "Ranged",
        dual: false,
        secondaryRule: "none",
        magic: "none"
    },

    {
        name: "Crossbow",
        type: "Ranged",
        dual: false,
        secondaryRule: "none",
        magic: "none"
    }

];


/* ==================================================
   08 — Secondary Equipment

   Steel Shield is never a primary weapon.
   ================================================== */

const SKYRIM_SHIELD = {

    name: "Steel Shield",
    type: "Shield",
    dual: false,
    secondaryRule: "none",
    magic: "none"

};


const SKYRIM_SECONDARY_WEAPONS = [

    ...SKYRIM_WEAPONS.filter(
        weapon => weapon.secondaryRule === "any"
    ),

    SKYRIM_SHIELD

];


/* ==================================================
   09 — Schools of Magic and Starting Spells

   Each school contains six possible spells.
   Starting characters receive two or three
   unique spells from their selected school.
   ================================================== */

const SKYRIM_MAGIC = {

    Alteration: [

        {
            name: "Oakflesh",
            description: "Increase armor class."
        },

        {
            name: "Stoneflesh",
            description: "Stronger magical protection."
        },

        {
            name: "Candlelight",
            description: "Create a floating light source."
        },

        {
            name: "Magelight",
            description: "Place a light source at a distance."
        },

        {
            name: "Waterbreathing",
            description: "Breathe underwater."
        },

        {
            name: "Detect Life",
            description: "Detect nearby living creatures."
        }

    ],

    Conjuration: [

        {
            name: "Bound Sword",
            description: "Summon a magical sword."
        },

        {
            name: "Bound Battleaxe",
            description: "Summon a magical battleaxe."
        },

        {
            name: "Bound Bow",
            description: "Summon a magical bow."
        },

        {
            name: "Conjure Familiar",
            description: "Summon a spectral wolf."
        },

        {
            name: "Raise Zombie",
            description: "Reanimate a weak corpse."
        },

        {
            name: "Soul Trap",
            description: "Capture a creature's soul."
        }

    ],

    Destruction: [

        {
            name: "Flames",
            description: "Deal fire damage."
        },

        {
            name: "Frostbite",
            description: "Deal frost damage."
        },

        {
            name: "Sparks",
            description: "Deal lightning damage."
        },

        {
            name: "Firebolt",
            description: "Perform a ranged fire attack."
        },

        {
            name: "Ice Spike",
            description: "Perform a ranged frost attack."
        },

        {
            name: "Lightning Bolt",
            description: "Perform a ranged lightning attack."
        }

    ],

    Illusion: [

        {
            name: "Clairvoyance",
            description: "Reveal the direction toward an objective."
        },

        {
            name: "Courage",
            description: "Protect against fear."
        },

        {
            name: "Fury",
            description: "Incite aggression."
        },

        {
            name: "Fear",
            description: "Frighten an enemy."
        },

        {
            name: "Calm",
            description: "Pacify an enemy."
        },

        {
            name: "Muffle",
            description: "Reduce movement noise."
        }

    ],

    Restoration: [

        {
            name: "Healing",
            description: "Restore personal HP."
        },

        {
            name: "Healing Hands",
            description: "Restore another character's HP."
        },

        {
            name: "Fast Healing",
            description: "Stronger personal healing."
        },

        {
            name: "Lesser Ward",
            description: "Provide magical protection."
        },

        {
            name: "Steadfast Ward",
            description: "Provide stronger magical protection."
        },

        {
            name: "Turn Lesser Undead",
            description: "Repel weaker undead creatures."
        }

    ]

};


const SKYRIM_MAGIC_SCHOOLS =
    Object.keys(SKYRIM_MAGIC);


/* ==================================================
   10 — Independent Staff Enchantments

   Staff magic is independent of character
   class, Guardian Stone and starting school.
   ================================================== */

const SKYRIM_STAFF_MAGIC = [

    {
        name: "Staff of Flames",
        school: "Destruction",
        description: "Deal fire damage."
    },

    {
        name: "Staff of Frostbite",
        school: "Destruction",
        description: "Deal frost damage."
    },

    {
        name: "Staff of Sparks",
        school: "Destruction",
        description: "Deal lightning damage."
    },

    {
        name: "Staff of Healing Hands",
        school: "Restoration",
        description: "Heal another character."
    },

    {
        name: "Staff of Fear",
        school: "Illusion",
        description: "Frighten an enemy."
    },

    {
        name: "Staff of Calm",
        school: "Illusion",
        description: "Pacify an enemy."
    },

    {
        name: "Staff of Fury",
        school: "Illusion",
        description: "Incite aggression."
    },

    {
        name: "Staff of the Familiar",
        school: "Conjuration",
        description: "Summon a spectral wolf."
    },

    {
        name: "Staff of Zombies",
        school: "Conjuration",
        description: "Reanimate a weak corpse."
    },

    {
        name: "Staff of Magelight",
        school: "Alteration",
        description: "Create a distant light source."
    }

];


/* ==================================================
   11 — Campaign Rules

   Reference rules for future randomization
   and character summary integration.
   ================================================== */

const SKYRIM_RULES = {

    factionChance: "equal",

    supernaturalChance: 0.5,

    secondaryEquipmentChance: 0.5,

    uniqueStartingSpells: true,

    resistanceStacking: false,

    damageRounding: "down",

    factionArmorGuaranteed: false,

    staffMagicIndependent: true,

    shoutsEnabled: false

};
