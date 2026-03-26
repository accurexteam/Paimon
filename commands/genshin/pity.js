const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const fs = require('node:fs');
const path = require('node:path');

const dataPath = path.join(__dirname, '../../pityData.json');

module.exports = {
	category: '🎮 Fun / Engagement',
	usage: '/pity action:view',
	examples: ['/pity action:view', '/pity action:add value:10'],
	data: new SlashCommandBuilder()
		.setName('pity')
		.setDescription('Track and view your Genshin pity')
		.addStringOption(option =>
			option.setName('action')
				.setDescription('The action to perform (set, add, view)')
				.setRequired(true)
				.addChoices(
					{ name: 'set', value: 'set' },
					{ name: 'add', value: 'add' },
					{ name: 'view', value: 'view' }
				))
		.addIntegerOption(option =>
			option.setName('value')
				.setDescription('The pity value (optional for view)')
				.setRequired(false)
				.setMinValue(0)),
	async execute(interaction) {
		const action = interaction.options.getString('action');
		let value = interaction.options.getInteger('value');
		const userId = interaction.user.id;

		// Initialize data
		let pityData = {};
		if (fs.existsSync(dataPath)) {
			try {
				const rawData = fs.readFileSync(dataPath, 'utf8');
				pityData = JSON.parse(rawData);
			} catch (error) {
				console.error('Error reading pityData.json:', error);
			}
		}

		let currentPity = pityData[userId] || 0;
		let updatedPity = currentPity;

		if (action === 'set') {
			if (value === null) {
				return interaction.reply({ content: 'Please provide a `value` to set your pity.', ephemeral: true });
			}
			updatedPity = value;
		} else if (action === 'add') {
			if (value === null) {
				return interaction.reply({ content: 'Please provide a `value` to add to your pity.', ephemeral: true });
			}
			updatedPity = currentPity + value;
			if (updatedPity < 0) updatedPity = 0; // Prevent negative
		} else if (action === 'view') {
			// updatedPity is already currentPity
		}

		// Save data if it was modified
		if (action !== 'view') {
			pityData[userId] = updatedPity;
			try {
				fs.writeFileSync(dataPath, JSON.stringify(pityData, null, 2), 'utf8');
			} catch (error) {
				console.error('Error writing pityData.json:', error);
				return interaction.reply({ content: 'There was an error saving your data!', ephemeral: true });
			}
		}

		const embed = new EmbedBuilder()
			.setColor(0x0099FF)
			.setTitle('🎯 Pity Tracker')
			.setDescription(`Your current pity count is: **${updatedPity}**`)
			.setFooter({ text: 'Paimon • Pity System' })
			.setTimestamp();

		await interaction.reply({ embeds: [embed] });
	},
};
