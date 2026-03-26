const { ActivityType } = require('discord.js');

/**
 * Presence Manager for Paimon
 * Handles rotating statuses, dynamic data, and rare triggers.
 */

class PresenceManager {
    constructor(client) {
        this.client = client;
        this.interval = null;
        this.currentIndex = 0;
        
        // Configuration
        this.updateInterval = 20000; // 20 seconds
        this.rareChance = 0.1; // 10% chance for a rare status
        
        this.statuses = [
            { name: "Watching {servers} servers 👀", type: ActivityType.Watching },
            { name: "Listening to {users} travelers", type: ActivityType.Listening },
            { name: "Exploring Teyvat with Travelers 🌸", type: ActivityType.Playing },
            { name: "/paimon | Assistance", type: ActivityType.Playing },
            { name: "Paimon's Emergency Food Guide 🍲", type: ActivityType.Watching },
            { name: "Helping {users} adventurers ✨", type: ActivityType.Watching }
        ];

        this.rareStatuses = [
            { name: "Being Emergency Food... wait, what? 🍲", type: ActivityType.Playing },
            { name: "Counting stars in Teyvat 🌌", type: ActivityType.Watching },
            { name: "Eating Sweet Madame 🍗", type: ActivityType.Playing },
            { name: "Dodging Paimon's questions 🏃‍♂️", type: ActivityType.Playing }
        ];
    }

    /**
     * Replaces placeholders in the status name with real-time data.
     * @param {string} text 
     * @returns {string}
     */
    parseStatus(text) {
        const serverCount = this.client.guilds.cache.size;
        const userCount = this.client.guilds.cache.reduce((acc, guild) => acc + guild.memberCount, 0);

        return text
            .replace(/{servers}/g, serverCount.toLocaleString())
            .replace(/{users}/g, userCount.toLocaleString());
    }

    /**
     * Sets a random or next status based on rotation.
     */
    updatePresence() {
        const isRare = Math.random() < this.rareChance;
        let selectedStatus;

        if (isRare) {
            selectedStatus = this.rareStatuses[Math.floor(Math.random() * this.rareStatuses.length)];
            console.log(`✨ Rare status triggered: ${selectedStatus.name}`);
        } else {
            selectedStatus = this.statuses[this.currentIndex];
            this.currentIndex = (this.currentIndex + 1) % this.statuses.length;
        }

        const finalName = this.parseStatus(selectedStatus.name);

        this.client.user.setPresence({
            activities: [{
                name: finalName,
                type: selectedStatus.type
            }],
            status: 'online'
        });
    }

    /**
     * Initializes the status rotation.
     * Ensures only one instance is running.
     */
    init() {
        if (this.interval) {
            clearInterval(this.interval);
        }

        // Initial update
        this.updatePresence();

        // Start interval
        this.interval = setInterval(() => {
            this.updatePresence();
        }, this.updateInterval);

        console.log('✅ Presence Manager initialized successfully.');
    }
}

module.exports = (client) => {
    const manager = new PresenceManager(client);
    manager.init();
};
