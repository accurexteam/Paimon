const data = require('./loader');

/**
 * Helper to find an object by a property value or function
 */
const getBy = (array, prop, value) => {
    if (!array) return null;
    if (typeof prop === 'function') {
        return array.find(prop);
    }
    return array.find(item => item[prop] === value);
};

const getCharacterByName = (name) => {
    if (!data.characters) return null;
    return getBy(data.characters, 'name', name);
};

const getWeaponByName = (name) => {
    if (!data.weapons) return null;
    return getBy(data.weapons, 'name', name);
};

const getResourceByName = (name) => {
    if (!data.resources) return null;
    return getBy(data.resources, 'name', name);
};

// Create a sorting order for resources based on their type
const sortOrder = data.resources ? data.resources.reduce((a, r, i) => {
    if (['Common Currency',
            'Character EXP Material',
            'Character Ascension Materials',
            'Boss Material',
            'Local Specialties',
            'Talent Level-Up Material',
            'Common Ascension Materials',
            'Elite Boss Material',
            'Limited-duration Event Materials',
            'Weapon Enhancement Materials', // added for weapons
            'Elite Common Ascension Materials',
            'Weapon Ascension Materials'
        ].indexOf(r.type) !== -1) {
        a[r.name] = i;
    }
    return a;
}, {}) : {};

/**
 * Sum duplicate materials from multiple arrays into a single array, sorted by sortOrder
 */
const sumCountByName = (...arrays) => {
    const summary = {};
    arrays.forEach(array => {
        if (!array) return;
        array.forEach(item => {
            if (!summary[item.name]) summary[item.name] = { name: item.name, count: 0 };
            summary[item.name].count += item.count;
        });
    });
    return Object.values(summary).sort((a, b) => {
        const aIdx = sortOrder[a.name] || 0;
        const bIdx = sortOrder[b.name] || 0;
        return aIdx - bIdx;
    });
};

const getCharacterAscension = (name) => {
    if (!name) return null;
    let ascension = getBy(data.characterAscension, (a) => a.object_type === 'ascension-phases');
    let materials = getBy(data.characterAscension, (a) => a.object_type === 'ascension-materials' && a.name === name);
    
    if (ascension && materials) {
        ascension = JSON.parse(JSON.stringify(ascension)); // clone to avoid modifying original caching
        ascension.phases.forEach((p) => {
            p.materials.forEach((m) => {
                const mat = getBy(materials.materials, (x) => x.type === m.type && x.rarity === m.rarity);
                if (mat) {
                    m.name = mat.name; // resolves generic material type/rarity to specific item name
                }
            });
        });
    }
    return ascension;
};

const getWeaponAscension = (weapon) => {
    if (typeof weapon === 'string') {
        weapon = getWeaponByName(weapon);
    }
    if (!weapon) return null;

    let ascension = getBy(data.weaponAscension, (a) => a.object_type === 'ascension-phases' && a.rarity === weapon.rarity);
    let materials = getBy(data.weaponAscension, (a) => a.object_type === 'ascension-materials' && a.name === weapon.name);
    if (ascension && materials) {
        ascension = JSON.parse(JSON.stringify(ascension)); // clone
        ascension.phases.forEach((p) => {
            p.materials.forEach((m) => {
                const mat = getBy(materials.materials, (x) => x.type === m.type && x.rarity === m.rarity);
                if(mat) {
                    m.name = mat.name;
                }
            });
        });
    }
    return ascension;
};

module.exports = {
    data,
    getBy,
    getCharacterByName,
    getWeaponByName,
    getResourceByName,
    sumCountByName,
    getCharacterAscension,
    getWeaponAscension,
    sortOrder
};
