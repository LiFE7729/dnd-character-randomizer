
/* ==============================
   Character summary utilities
   ============================== */

// Determine the character's race and class title.
function getCharacterTitle() {

    const race = character.race?.name;
    const characterClass = character.class?.name;

    return [race, characterClass]
        .filter(Boolean)
        .join(" ") || "Your Character";
}


// Determine the character's class magic.
function getSummaryClassMagic() {

    if (!character.class) {
        return "Not Rolled";
    }

    if (!character.class.magic) {
        return isSkyrimCampaign() ? "Basic Magic" : "Not Applicable";
    }
    return character.classMagic || "Not Rolled";
}


// Determine dual-wield status.
function getSummaryDualWield() {

    if (!character.primaryWeapon) {
        return "Not Rolled";
    }

    if (!character.primaryWeapon.dual) {
        return "Not Applicable";
    }

    if (character.dualWield === null) {
        return "Not Rolled";
    }

    return character.dualWield ? "Yes" : "No";
}


// Combine a weapon with its independent magic type.

function formatSummaryWeapon(weapon, magic) {

    if (!weapon) {
        return "Not Rolled";
    }


    // Skyrim equipment formatting.

    if (isSkyrimCampaign()) {

        if (weapon.type === "Spell") {

            return `${weapon.name} (Spell)`;

        }


        if (weapon.name === "Magic Staff") {

            return magic ||
                "Magic Staff (Enchantment Not Rolled)";

        }


        return weapon.name;

    }


    // Original D&D formatting.

    if (weapon.magic === "none") {
        return weapon.name;
    }


    if (magic === null) {

        return `${weapon.name} (Magic Not Rolled)`;

    }


    if (magic === "Non-magical") {

        return `Non-magical ${weapon.name}`;

    }


    return `${magic} ${weapon.name}`;

}

// Determine the primary weapon's display name.
function getSummaryPrimaryWeapon() {

    return formatSummaryWeapon(
        character.primaryWeapon,
        character.primaryMagic
    );
}


// Determine the secondary weapon's display name.
function getSummarySecondaryWeapon() {

    if (!character.primaryWeapon) {
        return "Not Rolled";
    }

    if (
        !character.primaryWeapon.dual ||
        character.dualWield === false
    ) {
        return "Not Applicable";
    }

    if (character.dualWield === null) {
return isSkyrimCampaign()
    ? "Awaiting Coin Flip"
    : "Awaiting Dual Wield";    }

    return formatSummaryWeapon(
        character.secondaryWeapon,
        character.secondaryMagic
    );
}


/* ==============================
   Summary Racial Traits
   ============================== */

function renderSummaryRacialTraits() {

    const raceResult = document.getElementById(
        "summary-race"
    );

    let container = document.getElementById(
        "summary-racial-traits"
    );


    // Create the summary trait container once.

    if (!container) {

        container = document.createElement("div");

        container.id = "summary-racial-traits";
        container.className = "summary-racial-traits";

        raceResult.parentElement.insertAdjacentElement(
            "afterend",
            container
        );

    }


    // Remove previous racial traits.

    container.replaceChildren();

    const traits = character.race?.traits || [];

    const isSkyrim =
        typeof TavernMode !== "undefined" &&
        TavernMode.isSkyrim();

    container.hidden =
        !isSkyrim || traits.length === 0;

    if (container.hidden) {
        return;
    }


    // Add a section heading.

    const heading = document.createElement("div");

    heading.className = "summary-traits-heading";
    heading.textContent = "Racial Traits";

    container.appendChild(heading);


    // Display each racial trait.

    traits.forEach(trait => {

        const item = document.createElement("div");

        item.className = "summary-racial-trait";


        const name = document.createElement("strong");

        name.textContent = trait.name;


        const description = document.createElement("span");

        description.textContent = trait.description;


        item.append(name, description);

        container.appendChild(item);

    });

}


/* ==============================
   Summary Guardian Stone
   ============================== */

function renderSummaryGuardianStone() {

    const classResult = document.getElementById(
        "summary-class"
    );

    let row = document.getElementById(
        "summary-guardian-stone-row"
    );


    // Create the summary row only once.

    if (!row) {

        const classRow = classResult.parentElement;

        row = document.createElement(
            classRow.tagName.toLowerCase()
        );

        row.id = "summary-guardian-stone-row";
        row.className = classRow.className;

        row.classList.add("summary-guardian-stone");


        row.innerHTML = `
            <span>Guardian Stone</span>

            <strong id="summary-guardian-stone">
                Not Rolled
            </strong>
        `;


        // Position immediately before the class.

        classRow.before(row);

    }


    // Guardian Stones are exclusive to Skyrim.

    row.hidden = !isSkyrimCampaign();

    display(
        "summary-guardian-stone",
        character.guardianStone?.name || "Not Rolled"
    );

}


/* ==============================
   Summary Faction Information
   ============================== */

function renderSummaryFaction() {

    const armorResult = document.getElementById(
        "summary-armor"
    );

    let row = document.getElementById(
        "summary-faction-row"
    );

    let traits = document.getElementById(
        "summary-supernatural-traits"
    );


    // Create the faction summary row once.

    if (!row) {

        const armorRow = armorResult.parentElement;

        row = document.createElement(
            armorRow.tagName.toLowerCase()
        );

        row.id = "summary-faction-row";
        row.className = armorRow.className;

        row.classList.add("summary-faction");

        row.innerHTML = `

            <span>Faction</span>

            <strong id="summary-faction">
                Not Rolled
            </strong>

        `;

        armorRow.before(row);

    }


    // Create the supernatural summary container.

    if (!traits) {

        traits = document.createElement("div");

        traits.id = "summary-supernatural-traits";

        traits.className =
            "summary-racial-traits summary-supernatural-traits";

        row.after(traits);

    }


    // Clear previously displayed information.

    traits.replaceChildren();

    row.hidden = !isSkyrimCampaign();

    traits.hidden = true;

    if (row.hidden) {
        return;
    }


    // Display faction affiliation.

    display(
        "summary-faction",
        character.faction?.name || "Not Rolled"
    );


    // Only eligible factions display
    // supernatural information.

    if (!character.faction?.condition) {
        return;
    }


    traits.hidden = false;


    // Create the supernatural heading.

    const heading = document.createElement("div");

    heading.className = "summary-traits-heading";

    heading.textContent = "Supernatural Status";

    traits.appendChild(heading);


    // Display the current supernatural status.

    const status = document.createElement("strong");

    status.className = "summary-supernatural-status";

    status.textContent =
        character.supernaturalFlip === null
            ? "Awaiting Coin Flip"
            : character.supernaturalCondition ||
              "No Affliction";

    traits.appendChild(status);


    // No additional traits without an affliction.

    if (!character.supernaturalCondition) {
        return;
    }


    const condition = SKYRIM_CONDITIONS[
        character.supernaturalCondition
    ];


    // Display all acquired supernatural traits.

    condition.traits.forEach(trait => {

        const item = document.createElement("div");

        item.className = "summary-racial-trait";


        const name = document.createElement("strong");

        name.textContent = trait.name;


        const description = document.createElement("span");

        description.textContent = trait.description;


        item.append(name, description);

        traits.appendChild(item);

    });

}


/* ==============================
   Summary Known Spells
   ============================== */


function renderSummaryKnownSpells() {

    let container = document.getElementById(
        "summary-known-spells"
    );


    // Create the summary container once.

    if (!container) {

        const magicResult = document.getElementById(
            "summary-magic"
        );

        container = document.createElement("div");

        container.id = "summary-known-spells";

        container.className =
            "summary-racial-traits summary-known-spells";

        magicResult.parentElement.after(container);

    }


    container.replaceChildren();


    const universal = getUniversalSpells();

    const classSpells = character.knownSpells || [];


    container.hidden =
        !isSkyrimCampaign() ||
        !character.class;


    if (container.hidden) {
        return;
    }


    // Render a group of known spells.

    function appendSpellGroup(title, spells) {

        if (spells.length === 0) {
            return;
        }


        const heading = document.createElement("div");

        heading.className = "summary-traits-heading";
        heading.textContent = title;

        container.appendChild(heading);


        spells.forEach(spell => {

            const item = document.createElement("div");

            item.className = "summary-racial-trait";


            const name = document.createElement("strong");

            name.textContent = spell.name;


            const description = document.createElement("span");

            description.textContent = spell.description;


            item.append(name, description);

            container.appendChild(item);

        });

    }


    appendSpellGroup(
        "Universal Spells",
        universal
    );


    appendSpellGroup(
        "Class Spells",
        classSpells
    );

}


/* ==============================
   Summary Equipment Terminology
   ============================== */

function renderSummaryEquipmentLabels() {

    const skyrim = isSkyrimCampaign();

    const labels = [

        [
            "summary-primary-weapon",
            skyrim ? "Primary Hand" : "Primary Weapon"
        ],

        [
            "summary-secondary-weapon",
            skyrim ? "Secondary Hand" : "Secondary Weapon"
        ],

        [
            "summary-dual-wield",
            skyrim ? "Secondary Equipment" : "Dual Wield"
        ]

    ];


    labels.forEach(([id, label]) => {

        const result = document.getElementById(id);

        const row = result?.parentElement;

        if (!row) {
            return;
        }


        const labelElement = Array.from(
            row.children
        ).find(element => element !== result);


        if (labelElement) {

            labelElement.textContent = label;

        }

    });

}

/* ==============================
   Ability score information
   ============================== */

// Collect the base score, racial bonus,
// final score, and modifier for an attribute.
function getSummaryAbility(ability) {

    const index = abilityState.assignments[ability];

    const bonus = getRacialBonus(ability);

    const assigned = index !== null;

    const base = assigned
        ? abilityState.scores[index]
        : null;

    const total = assigned
        ? base + bonus
        : null;

    const modifier = assigned
        ? calculateModifier(total)
        : null;

    return {
        ability,
        assigned,
        base,
        bonus,
        total,
        modifier
    };
}


/* ==============================
   Render summary ability cards
   ============================== */

function renderSummaryAbilities() {

    const grid = document.getElementById(
        "summary-abilities"
    );

    grid.innerHTML = "";

    ABILITIES.forEach(ability => {

        const score = getSummaryAbility(ability);

        const card = document.createElement("div");

        card.className = "summary-ability";

        const breakdown = score.assigned
            ? `Base ${score.base} | Race ${signedNumber(score.bonus)}`
            : `Race ${signedNumber(score.bonus)}`;

        card.innerHTML = `
            <span class="summary-ability-name">
                ${ability}
            </span>

            <span class="summary-ability-total">
                ${score.total ?? "—"}
            </span>

            <span class="summary-ability-modifier">
                ${score.assigned
                    ? "MOD " + signedNumber(score.modifier)
                    : "Unassigned"}
            </span>

            <span class="summary-ability-breakdown">
                ${breakdown}
            </span>
        `;

        grid.appendChild(card);

    });
}


/* ==============================
   Update character summary
   ============================== */

function renderCharacterSummary() {

    display(
        "summary-title",
        getCharacterTitle()
    );

// Only display the magic subtitle when magic is assigned
display(
    "summary-class-magic",
    character.classMagic
        ? `${character.classMagic} Magic`
        : ""
);
    display(
        "summary-race",
        character.race?.name || "Not Rolled"
    );

renderSummaryRacialTraits();
renderSummaryGuardianStone();

    display(
        "summary-class",
        character.class?.name || "Not Rolled"
    );

    display(
        "summary-magic",
        getSummaryClassMagic()
    );

renderSummaryKnownSpells();

renderSummaryFaction();

    display(
        "summary-armor",
        character.armor || "Not Rolled"
    );

    display(
        "summary-dual-wield",
        getSummaryDualWield()
    );

    display(
        "summary-primary-weapon",
        getSummaryPrimaryWeapon()
    );

    display(
        "summary-secondary-weapon",
        getSummarySecondaryWeapon()
    );

    renderSummaryEquipmentLabels();

    // Restore the original group heading when returning to D&D.
    const equipmentHeading = document.getElementById("summary-primary-weapon")
        ?.closest(".summary-group")?.querySelector("h3");
    if (equipmentHeading) {
        equipmentHeading.textContent = isSkyrimCampaign() ? "Hand Equipment" : "Weapons";
    }

    renderSummaryAbilities();

    // Clear previous export notifications
    // when character information changes.
    display("summary-status", "");
}


/* ==============================
   Generate plain-text summary
   ============================== */

// Skyrim export uses the same state and formatters as the live summary.
function generateSkyrimCharacterText() {
    const lines = ["SKYRIM CHARACTER SUMMARY", "============================", "", getCharacterTitle()];
    const section = title => lines.push("", title, "----------------------------");
    const entries = items => items.forEach(item => lines.push(`${item.name}: ${item.description}`));

    section("CHARACTER INFORMATION");
    lines.push(
        `Race: ${character.race?.name || "Not Rolled"}`,
        `Guardian Stone: ${character.guardianStone?.name || "Not Rolled"}`,
        `Class: ${character.class?.name || "Not Rolled"}`,
        `Class Magic: ${getSummaryClassMagic()}`,
        `Faction: ${character.faction?.name || "Not Rolled"}`
    );
    const armor = SKYRIM_ARMOR.find(item => item.name === character.armor);
    lines.push(`Armor: ${character.armor || "Not Rolled"}`);
    if (armor) {
        lines.push(`Armor Category: ${armor.type === "Clothing" ? "Clothing" : armor.type + " Armor"}`);
        if (armor.faction) lines.push(`Faction Exclusive: ${armor.faction}`);
    }
    if (character.race) {
        section("RACIAL BONUSES AND TRAITS");
        Object.entries(character.race.bonuses || {}).forEach(([ability, value]) => lines.push(`${ability}: ${signedNumber(value)}`));
        entries(character.race.traits || []);
    }
    if (character.faction?.condition) {
        section("SUPERNATURAL STATUS");
        const condition = SKYRIM_CONDITIONS[character.supernaturalCondition];
        lines.push(character.supernaturalFlip === null ? "Awaiting Coin Flip" : condition?.name || "No Affliction");
        if (condition) entries(condition.traits);
    }
    if (character.class) {
        section("UNIVERSAL SPELLS");
        entries(getUniversalSpells());
        const fixed = new Set(getUniversalSpells().map(spell => spell.name));
        const extra = (character.knownSpells || []).filter(spell => !fixed.has(spell.name));
        if (extra.length) {
            section("CLASS SPELLS");
            entries(extra);
        }
    }
    section("HAND EQUIPMENT");
    lines.push(
        `Secondary Equipment: ${getSummaryDualWield()}`,
        `Primary Hand: ${getSummaryPrimaryWeapon()}`,
        `Secondary Hand: ${getSummarySecondaryWeapon()}`
    );
    section("ABILITY SCORES");
    ABILITIES.forEach(ability => {
        const score = getSummaryAbility(ability);
        lines.push(score.assigned ? `${ability}: ${score.total} (${signedNumber(score.modifier)})` : `${ability}: Unassigned`);
    });
    section("ABILITY SCORE BREAKDOWN");
    ABILITIES.forEach(ability => {
        const score = getSummaryAbility(ability);
        lines.push(`${ability}: Base ${score.assigned ? score.base : "Unassigned"} | Race ${signedNumber(score.bonus)}`);
    });
    lines.push("", "============================", "Generated by The Adventurer's Tavern - Skyrim Mode", "");
    return lines.join("\r\n");
}

function generateCharacterText() {

    if (isSkyrimCampaign()) {
        return generateSkyrimCharacterText();
    }

    const lines = [

        "D&D CHARACTER SUMMARY",
        "============================",

        "",
        getCharacterTitle(),
        "",

        "CHARACTER INFORMATION",
        "----------------------------",

        `Race: ${character.race?.name || "Not Rolled"}`,
        `Class: ${character.class?.name || "Not Rolled"}`,
        `Class Magic: ${getSummaryClassMagic()}`,
        `Armor: ${character.armor || "Not Rolled"}`,

        "",
        "WEAPONS",
        "----------------------------",

        `Dual Wield: ${getSummaryDualWield()}`,
        `Primary Weapon: ${getSummaryPrimaryWeapon()}`,
        `Secondary Weapon: ${getSummarySecondaryWeapon()}`,

        "",
        "ABILITY SCORES",
        "----------------------------"

    ];

    // Add each final ability score and modifier.
    ABILITIES.forEach(ability => {

        const score = getSummaryAbility(ability);

        if (!score.assigned) {

            lines.push(`${ability}: Unassigned`);

            return;
        }

        const total = String(score.total).padStart(2);

        const modifier = signedNumber(score.modifier);

        lines.push(
            `${ability}: ${total} (${modifier})`
        );

    });

    // Include original scores and racial bonuses.
    lines.push(
        "",
        "ABILITY SCORE BREAKDOWN",
        "----------------------------"
    );

    ABILITIES.forEach(ability => {

        const score = getSummaryAbility(ability);

        const base = score.assigned
            ? score.base
            : "Unassigned";

        lines.push(
            `${ability}: Base ${base} | Race ${signedNumber(score.bonus)}`
        );

    });

    lines.push(
        "",
        "============================",
        "Generated by D&D Character Randomizer",
        ""
    );

    // Windows-compatible line endings.
    return lines.join("\r\n");
}


/* ==============================
   Copy character to clipboard
   ============================== */

async function copyCharacterSummary() {

    const text = generateCharacterText();

    try {

        // Modern clipboard API.
        await navigator.clipboard.writeText(text);

        display(
            "summary-status",
            "Character summary copied to clipboard."
        );

    } catch (error) {

        // Fallback for restricted browsers.
        const textarea = document.createElement(
            "textarea"
        );

        textarea.value = text;
        textarea.style.position = "fixed";
        textarea.style.left = "-9999px";

        document.body.appendChild(textarea);

        textarea.select();

        let copied = false;

        try {

            copied = document.execCommand("copy");

        } catch (fallbackError) {

            copied = false;

        } finally {

            textarea.remove();

        }

        display(
            "summary-status",
            copied
                ? "Character summary copied to clipboard."
                : "Unable to copy. Please use Download Character."
        );

    }
}


/* ==============================
   Download character as TXT
   ============================== */

function downloadCharacterSummary() {

    const text = generateCharacterText();

    // Create a plain-text file in browser memory.
    const file = new Blob(
        [text],
        { type: "text/plain;charset=utf-8" }
    );

    const url = URL.createObjectURL(file);

    // Generate a filename using race and class.
    const filename = getCharacterTitle()
        .replace(/[^a-zA-Z0-9_-]+/g, "_")
        + ".txt";

    // Create a temporary download link.
    const link = document.createElement("a");

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);

    link.click();

    link.remove();

    // Release the temporary file from memory.
    setTimeout(() => {
        URL.revokeObjectURL(url);
    }, 1000);

    display(
        "summary-status",
        `Download requested: ${filename}`
    );
}


/* ==============================
   Automatic summary updates
   ============================== */

// Observe the existing randomizer sections.
//
// Whenever character results or ability scores
// change, automatically refresh the summary.
//
// The summary itself is not observed, preventing
// an infinite update loop.

const summaryObserver = new MutationObserver(() => {

    renderCharacterSummary();

});

const summaryObservedSections = [
    document.querySelector(".character-grid"),
    document.querySelector(".ability-section")
];

summaryObservedSections.forEach(section => {

    if (section) {

        summaryObserver.observe(section, {
            childList: true,
            subtree: true,
            characterData: true
        });

    }

});


/* ==============================
   Export button event listeners
   ============================== */

document.getElementById("copy-character")
    .addEventListener(
        "click",
        copyCharacterSummary
    );

document.getElementById("download-character")
    .addEventListener(
        "click",
        downloadCharacterSummary
    );


// Initialize the character summary.
renderCharacterSummary();
