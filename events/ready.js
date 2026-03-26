const { Events } = require('discord.js');
const presenceManager = require('../utils/presenceManager');

module.exports = {
	name: Events.ClientReady,
	once: true,
	execute(client) {
		console.log(`Ready! Logged in as ${client.user.tag}`);
        console.log('✨ Paimon is online and ready for adventure!');

        // --- Modular Status System ---
        presenceManager(client);
	},
};
