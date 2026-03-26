const { SlashCommandBuilder } = require('discord.js');

module.exports = {
	category: '🎮 Fun / Engagement',
	usage: '/paimon',
	examples: ['/paimon'],
	data: new SlashCommandBuilder()
		.setName('paimon')
		.setDescription('Paimon introduces herself!'),
	async execute(interaction) {
		await interaction.reply('Hi there! Paimon is the best travel companion ever! 🌟 What do you want to explore today?');
	},
};
