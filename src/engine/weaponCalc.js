const { data, getBy, sumCountByName, getWeaponAscension } = require('../data/mapper');

const calculateWeapon = (weaponId, currentLevel, targetLevel) => {
    const weapon = getBy(data.weapons, 'name', weaponId) || getBy(data.weapons, 'id', weaponId);
    if (!weapon) return null;

    let ascensionNeeds = [];
    const ascension = getWeaponAscension(weapon);
    if (ascension) {
        ascensionNeeds = ascension.phases.filter((phase) => {
            return phase.min_level >= currentLevel && phase.min_level < targetLevel;
        });
    }

    const needs = [...ascensionNeeds];

    let weaponLevels = data.weaponLevel ? getBy(data.weaponLevel, 'rarity', weapon.rarity) : null;
    if (weaponLevels) {
        const totalExpNeeded = weaponLevels.levels
            .filter((level) => level.level >= Math.floor(currentLevel) && level.level < Math.floor(targetLevel))
            .reduce((acc, level) => {
                acc.experience += level.to_next;
                acc.mora += level.mora_to_next;
                return acc;
            }, { experience: 0, mora: 0 });

        needs.push({
            object_type: 'weapon-experience-material',
            materials: [{
                name: 'Experience Materials',
                count: totalExpNeeded.experience
            }, {
                name: 'Mora',
                count: totalExpNeeded.mora
            }]
        });
    }

    const materialsRaw = sumCountByName(...needs.map((need) => need.materials));

    const mats = materialsRaw.slice(0);
    const expRowIndex = mats.findIndex(m => m.name === 'Experience Materials');
    
    if (expRowIndex !== -1) {
        let expNeeded = mats[expRowIndex].count;
        mats.splice(expRowIndex, 1);
        
        const mystic = getBy(data.resources, 'name', "Mystic Enhancement Ore");
        const fine = getBy(data.resources, 'name', "Fine Enhancement Ore");
        const basic = getBy(data.resources, 'name', "Enhancement Ore");

        [mystic, fine, basic].forEach((exp, idx) => {
            if (!exp) return;
            let itemCount = Math.floor(expNeeded / exp.points);
            expNeeded = expNeeded % exp.points;

            if (idx === 2 && expNeeded > 0) itemCount++;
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

    let currentAtk = 0, targetAtk = 0;
    if (weapon.base_stat && weapon.base_stat.attack) {
        currentAtk = Math.round(weapon.base_stat.attack + (weapon.base_stat.attack * 0.15 * currentLevel));
        targetAtk = Math.round(weapon.base_stat.attack + (weapon.base_stat.attack * 0.15 * targetLevel));
    } else {
        currentAtk = Math.round(40 + (5 * currentLevel));
        targetAtk = Math.round(40 + (5 * targetLevel));
    }

    return {
        name: weapon.name,
        type: weapon.type,
        rarity: weapon.rarity,
        image: weapon.name.toLowerCase().replace(/[\s"']/g, '_') + '.png',
        currentLevel,
        targetLevel,
        materials: finalMaterials, // Contains Exp Ores + Ascension materials + Mora combined
        ascensionMaterials: ascMaterials,
        stats: {
            atk: { current: currentAtk, target: targetAtk, diff: targetAtk - currentAtk }
        }
    };
};

module.exports = {
    calculateWeapon
};
