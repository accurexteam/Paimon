const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
	category: '⚙️ Setup',
	usage: '/redeem code:GENSHINGIFT rewards:50 Primogems',
	examples: ['/redeem code:GENSHINGIFT rewards:50 Primogems'],
	data: new SlashCommandBuilder()
		.setName('redeem')
		.setDescription('Post a Genshin redeem code')
		.addStringOption(option =>
			option.setName('code')
				.setDescription('The redeem code')
				.setRequired(true))
		.addStringOption(option =>
			option.setName('rewards')
				.setDescription('Rewards given by the code')
				.setRequired(false))
		.addStringOption(option =>
			option.setName('expiry')
				.setDescription('When the code expires')
				.setRequired(false))
		.setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
	async execute(interaction) {
		if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
			return interaction.reply({ content: 'You don’t have permission to use this command!', ephemeral: true });
		}

		try {
			const code = interaction.options.getString('code');
			const rewards = interaction.options.getString('rewards');
			const expiry = interaction.options.getString('expiry');

			const embed = new EmbedBuilder()
				.setTitle('🎁 Redeem Code')
				.setDescription(`Code: ${code}`)
				.setColor('#57F287') // Clean Discord Green
				.setFooter({ text: 'Paimon • Redeem System' })
				.setTimestamp();

			if (rewards) {
				embed.addFields({ name: 'Rewards', value: rewards, inline: false });
			}

			if (expiry) {
				embed.addFields({ name: 'Expiry', value: expiry, inline: false });
			}

			await interaction.reply({ embeds: [embed] });
		} catch (error) {
			console.error('Error executing /redeem command:', error);
			if (interaction.replied || interaction.deferred) {
				await interaction.followUp({ content: 'There was an error while executing this command!', ephemeral: true });
			} else {
				await interaction.reply({ content: 'There was an error while executing this command!', ephemeral: true });
			}
		}
	},
};
