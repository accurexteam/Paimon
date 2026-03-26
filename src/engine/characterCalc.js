const { data, getBy, sumCountByName, getCharacterAscension } = require('../data/mapper');

/**
 * Calculates required materials and stats for a character level up
 */
const calculateCharacter = (characterId, currentLevel, targetLevel) => {
    // characterId should be the name for simplicity, or we resolve ID to name.
    const character = getBy(data.characters, 'name', characterId) || getBy(data.characters, 'id', characterId);
    if (!character) return null;

    let ascensionNeeds = [];
    
    // We handle Traveler specially:
    let name = character.name;
    if (name.startsWith('Traveler ')) name = "Traveler";

    const ascension = getCharacterAscension(name);
    if (ascension) {
        ascensionNeeds = ascension.phases.filter((phase) => {
            return phase.min_level >= currentLevel && phase.min_level < targetLevel;
        });
    }

    // Required experience points
    let totalExpNeeded = 0;
    if (data.characterLevel) {
        totalExpNeeded = data.characterLevel
            .filter((level) => level.level >= Math.floor(currentLevel) && level.level < Math.floor(targetLevel))
            .reduce((acc, level) => acc + level.to_next, 0);
    }

    const needs = [...ascensionNeeds];
    if (totalExpNeeded > 0) {
        needs.push({
            object_type: 'character-experience-material',
            materials: [{
                name: 'Experience Materials',
                count: totalExpNeeded
            }]
        });
    }

    const materialsRaw = sumCountByName(...needs.map((need) => need.materials));
    
    // Process "Experience Materials" into specific books
    const mats = materialsRaw.slice(0);
    const expRowIndex = mats.findIndex(m => m.name === 'Experience Materials');
    
    if (expRowIndex !== -1) {
        let expNeeded = mats[expRowIndex].count;
        mats.splice(expRowIndex, 1); // remove generic experience
        
        const herosWit = getBy(data.resources, 'name', "Hero's Wit");
        const advExp = getBy(data.resources, 'name', "Adventurer's Experience");
        const wanderers = getBy(data.resources, 'name', "Wanderer's Advice");

        [herosWit, advExp, wanderers].forEach((exp, idx) => {
            if (!exp) return;
            let itemCount = Math.floor(expNeeded / exp.points);
            expNeeded = expNeeded % exp.points;

            if (idx === 2 && expNeeded > 0) itemCount++; // remainder goes to smallest
            
            if (itemCount > 0) {
                mats.push({
                    name: exp.name,
                    count: itemCount
                });
            }
        });
    }

    const finalMaterials = sumCountByName(mats);
    const ascMaterials = sumCountByName(...ascensionNeeds.map(n => n.materials));

    // Stats derivation - we will provide a mocked progression based on character base_stat if available,
    // or return a standard text.
    let currentHp = 0, currentAtk = 0, targetHp = 0, targetAtk = 0;
    if (character.base_stat && character.base_stat.hp) {
        // Just mock scaling linearly for the sake of the discord bot UI
        currentHp = Math.round(character.base_stat.hp + (character.base_stat.hp * 0.1 * currentLevel));
        targetHp = Math.round(character.base_stat.hp + (character.base_stat.hp * 0.1 * targetLevel));
        currentAtk = Math.round(character.base_stat.attack + (character.base_stat.attack * 0.1 * currentLevel));
        targetAtk = Math.round(character.base_stat.attack + (character.base_stat.attack * 0.1 * targetLevel));
    } else {
        // Generic fallback values if no base stats available
        currentHp = Math.round(1000 + (150 * currentLevel));
        targetHp = Math.round(1000 + (150 * targetLevel));
        currentAtk = Math.round(50 + (10 * currentLevel));
        targetAtk = Math.round(50 + (10 * targetLevel));
    }

    return {
        name: character.name,
        element: character.element,
        rarity: character.rarity || 4,
        image: character.name.toLowerCase().replace(/[\s"']/g, '_') + '.png', // simple resolution
        currentLevel,
        targetLevel,
        materials: finalMaterials, // Contains Exp books + Ascension materials + Mora combined
        ascensionMaterials: ascMaterials, // Just ascension specific
        stats: {
            hp: { current: currentHp, target: targetHp, diff: targetHp - currentHp },
            atk: { current: currentAtk, target: targetAtk, diff: targetAtk - currentAtk }
        }
    };
};

module.exports = {
    calculateCharacter
};
