const fs = require('node:fs');
const path = require('node:path');

const dataDir = path.join(__dirname, '..', '..', 'external', 'data');

const loadJson = (filename) => {
    try {
        const filePath = path.join(dataDir, filename);
        if (!fs.existsSync(filePath)) {
            console.warn(`[DataLoader] File not found: ${filePath}`);
            return null;
        }
        const raw = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
        // All JSON files use { version, data } wrapper — unwrap automatically
        return raw.data !== undefined ? raw.data : raw;
    } catch (error) {
        console.error(`[DataLoader] Failed to load ${filename}:`, error.message);
        return null;
    }
};

const characters        = loadJson('characters.json');          // Array of character objects
const characterAscension = loadJson('character-ascension.json'); // Array of ascension-phase / ascension-materials
const characterLevel    = loadJson('character-level.json');      // Array of { level, to_next, ... }
const characterTalentLevelUp = loadJson('character-talent-level-up.json');

const weapons           = loadJson('weapons.json');             // Array of weapon objects
const weaponAscension   = loadJson('weapon-ascension.json');    // Array of ascension data
const weaponLevel       = loadJson('weapon-level.json');        // Array of { rarity, levels: [...] }

const resources         = loadJson('resources.json');           // Array of item objects
const elements          = loadJson('elements.json');
const achievements      = loadJson('achievements.json');

module.exports = {
    characters,
    characterAscension,
    characterLevel,
    characterTalentLevelUp,
    weapons,
    weaponAscension,
    weaponLevel,
    resources,
    elements,
    achievements
};
