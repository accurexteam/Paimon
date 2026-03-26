const path = require('node:path');
const fs = require('node:fs');

const imgDir = path.join(__dirname, '..', '..', 'external', 'img');

/**
 * Resolves a character or weapon name to its image file.
 *
 * Naming conventions in external/img/:
 *   Characters → Character_{Name}_Thumb.png   (spaces → underscores)
 *   Weapons   → Weapon_{Name}.png             (spaces → underscores)
 */
const resolveImage = (name, type = 'character') => {
    if (!name) return null;

    // Replace spaces with underscores, preserve other chars
    const normalized = name.replace(/\s+/g, '_');

    let candidates = [];

    if (type === 'character') {
        candidates = [
            `Character_${normalized}_Thumb.png`,
            `Character_${normalized}_Card.png`
        ];
    } else {
        candidates = [
            `Weapon_${normalized}.png`
        ];
    }

    for (const filename of candidates) {
        const filepath = path.join(imgDir, filename);
        if (fs.existsSync(filepath)) {
            return { name: filename, path: filepath, attachment: filepath };
        }
    }

    // Fallback: try case-insensitive search (slower, last resort)
    try {
        const allFiles = fs.readdirSync(imgDir);
        const prefix = type === 'character' ? 'character_' : 'weapon_';
        const search = `${prefix}${normalized}`.toLowerCase();

        for (const file of allFiles) {
            if (file.toLowerCase().startsWith(search)) {
                const filepath = path.join(imgDir, file);
                return { name: file, path: filepath, attachment: filepath };
            }
        }
    } catch {
        // ignore
    }

    return null;
};

module.exports = {
    resolveImage
};
