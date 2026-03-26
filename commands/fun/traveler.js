const { SlashCommandBuilder } = require('discord.js');

module.exports = {
	category: '🎮 Fun / Engagement',
	usage: '/traveler',
	examples: ['/traveler'],
	data: new SlashCommandBuilder()
		.setName('traveler')
		.setDescription('A special greeting for the Traveler!'),
	async execute(interaction) {
		await interaction.reply('Traveler! Did you bring Paimon any sticky honey roast? 🍖');
	},
};
