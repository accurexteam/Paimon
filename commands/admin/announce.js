const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
	category: '⚙️ Setup',
	usage: '/announce title:Hello description:World',
	examples: ['/announce title:Hello description:World'],
	data: new SlashCommandBuilder()
		.setName('announce')
		.setDescription('Send a styled announcement message')
		.addStringOption(option =>
			option.setName('title')
				.setDescription('Title of the announcement')
				.setRequired(true))
		.addStringOption(option =>
			option.setName('description')
				.setDescription('Description of the announcement')
				.setRequired(true))
		.addRoleOption(option =>
			option.setName('ping')
				.setDescription('Role to ping with the announcement')
				.setRequired(false))
		.setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
	async execute(interaction) {
		try {
			const title = interaction.options.getString('title');
			const description = interaction.options.getString('description');
			const pingRole = interaction.options.getRole('ping');

			const announceEmbed = new EmbedBuilder()
				.setColor(0xFFD700) // Gold color
				.setTitle(title)
				.setDescription(description)
				.setFooter({ text: 'Paimon • Your Genshin Guide' })
				.setTimestamp();

			const replyOptions = { embeds: [announceEmbed] };

			// If a ping role is provided, add it to the message content outside the embed
			if (pingRole) {
				replyOptions.content = `${pingRole}`;
			}

			await interaction.reply(replyOptions);
		} catch (error) {
			console.error('Error executing /announce command:', error);
			// Only reply/followUp if the interaction hasn't been handled yet
			if (interaction.replied || interaction.deferred) {
				await interaction.followUp({ content: 'There was an error while executing this command!', ephemeral: true });
			} else {
				await interaction.reply({ content: 'There was an error while executing this command!', ephemeral: true });
			}
		}
	},
};
