const fs = require('node:fs');
const path = require('node:path');

const dataPath = path.join(__dirname, '../src/data/guilds.json');

// Ensure the data directory exists
const dirPath = path.dirname(dataPath);
if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
}

// Ensure the data file exists
if (!fs.existsSync(dataPath)) {
    fs.writeFileSync(dataPath, JSON.stringify({ guilds: {} }, null, 4));
}

/**
 * Unified Guild Configuration System for Veltrix
 * Manages all per-server settings in a single JSON structure.
 */
class GuildSchema {
    constructor() {
        this.cache = new Map();
        this._load();
    }

    /** @private */
    _load() {
        try {
            const data = fs.readFileSync(dataPath, 'utf8');
            const parsed = JSON.parse(data);
            const guilds = parsed.guilds || {};
            for (const [key, value] of Object.entries(guilds)) {
                this.cache.set(key, value);
            }
        } catch (error) {
            console.error('[GuildSchema] Error loading data:', error);
        }
    }

    /** @private */
    _save() {
        try {
            const data = { guilds: Object.fromEntries(this.cache) };
            fs.writeFileSync(dataPath, JSON.stringify(data, null, 4));
        } catch (error) {
            console.error('[GuildSchema] Error saving data:', error);
        }
    }

    /**
     * Gets the full configuration for a guild.
     * @param {string} guildId 
     */
    get(guildId) {
        return this.cache.get(guildId) || null;
    }

    /**
     * Sets a specific feature configuration for a guild.
     * @param {string} guildId 
     * @param {string} feature - e.g., 'welcome', 'leave', 'booster'
     * @param {object} config 
     */
    setFeature(guildId, feature, config) {
        const guildConfig = this.get(guildId) || {};
        guildConfig[feature] = config;
        this.cache.set(guildId, guildConfig);
        this._save();
    }

    /**
     * Gets a specific feature configuration for a guild.
     * @param {string} guildId 
     * @param {string} feature 
     */
    getFeature(guildId, feature) {
        const guildConfig = this.get(guildId);
        return guildConfig ? guildConfig[feature] : null;
    }

    /**
     * Deletes a guild's entire configuration.
     * @param {string} guildId 
     */
    deleteGuild(guildId) {
        this.cache.delete(guildId);
        this._save();
    }
}

module.exports = new GuildSchema();
