const { Events } = require('discord.js');

module.exports = {
	name: Events.InteractionCreate,
	async execute(interaction) {
		// Only handle slash commands
		if (!interaction.isChatInputCommand()) return;

		// Retrieve command from the custom collection
		const command = interaction.client.commands.get(interaction.commandName);

		if (!command) {
			console.error(`No command matching ${interaction.commandName} was found.`);
			return;
		}

		try {
			// Execute the specific command implementation
			await command.execute(interaction);
		} catch (error) {
			console.error(`Error executing ${interaction.commandName}`);
			console.error(error);
			
			// Gracefully handle errors and feedback to the user
			if (interaction.replied || interaction.deferred) {
				await interaction.followUp({ content: 'Ah, Paimon messed up! There was an error while executing this command!', flags: ['Ephemeral'] });
			} else {
				await interaction.reply({ content: 'Ah, Paimon messed up! There was an error while executing this command!', flags: ['Ephemeral'] });
			}
		}
	},
};
