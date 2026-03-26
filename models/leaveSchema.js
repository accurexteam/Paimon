const fs = require('node:fs');
const path = require('node:path');

const dataPath = path.join(__dirname, '../src/data/leave.json');

// Ensure the data directory exists
const dirPath = path.dirname(dataPath);
if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
}

// Ensure the data file exists
if (!fs.existsSync(dataPath)) {
    fs.writeFileSync(dataPath, JSON.stringify({}, null, 4));
}

/**
 * Manages the leave configuration data.
 */
class LeaveSchema {
    constructor() {
        this.cache = new Map();
        this._load();
    }

    /** @private */
    _load() {
        try {
            if (fs.existsSync(dataPath)) {
                const data = fs.readFileSync(dataPath, 'utf8');
                const parsed = JSON.parse(data);
                for (const [key, value] of Object.entries(parsed)) {
                    this.cache.set(key, value);
                }
            }
        } catch (error) {
            console.error('[LeaveSchema] Error loading data:', error);
        }
    }

    /** @private */
    _save() {
        try {
            const data = Object.fromEntries(this.cache);
            fs.writeFileSync(dataPath, JSON.stringify(data, null, 4));
        } catch (error) {
            console.error('[LeaveSchema] Error saving data:', error);
        }
    }

    /**
     * Gets the leave config for a guild.
     * @param {string} guildId 
     */
    get(guildId) {
        return this.cache.get(guildId) || null;
    }

    /**
     * Sets the leave config for a guild.
     * @param {string} guildId 
     * @param {object} config 
     */
    set(guildId, config) {
        this.cache.set(guildId, config);
        this._save();
    }

    /**
     * Deletes the leave config for a guild.
     * @param {string} guildId 
     */
    delete(guildId) {
        this.cache.delete(guildId);
        this._save();
    }
}

module.exports = new LeaveSchema();
