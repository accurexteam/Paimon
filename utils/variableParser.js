/**
 * Dynamic Variable Parser for Discord Bot
 * Replaces placeholders in text with real-time member and guild data.
 * 
 * Supports:
 * - {user.id}, {user.name}, {user.tag}, {user.mention}, {user.avatar}, {user.nickname}, {user.createdAt}, {user.joinedAt}
 * - {guild.id}, {guild.name}, {guild.memberCount}, {guild.owner}, {guild.createdAt}
 * - {random.number}, {random.member}
 */

/**
 * Parses variables in a string and replaces them with member-specific data.
 * @param {string} text The text containing placeholders.
 * @param {import('discord.js').GuildMember} member The Discord guild member object.
 * @returns {string} The parsed text with real values.
 */
function parseVariables(text, member) {
    if (!text || typeof text !== 'string') return text || '';
    if (!member) return text;

    const { user, guild } = member;

    // Mapping of placeholders to their real-time values
    const replacements = {
        // User Variables
        '{user.id}': member.id,
        '{user.name}': user.username,
        '{user.tag}': user.tag,
        '{user.mention}': `<@${member.id}>`,
        '{user.avatar}': user.displayAvatarURL({ dynamic: true, size: 4096 }),
        '{user.nickname}': member.nickname || user.username,
        '{user.createdAt}': `<t:${Math.floor(user.createdTimestamp / 1000)}:F>`,
        '{user.joinedAt}': `<t:${Math.floor(member.joinedTimestamp / 1000)}:F>`,

        // Guild Variables
        '{guild.id}': guild.id,
        '{guild.name}': guild.name,
        '{guild.memberCount}': guild.memberCount.toLocaleString(),
        '{guild.owner}': `<@${guild.ownerId}>`,
        '{guild.createdAt}': `<t:${Math.floor(guild.createdTimestamp / 1000)}:F>`,

        // Random Variables
        '{random.number}': Math.floor(Math.random() * 100) + 1,
        '{random.member}': guild.members.cache.size > 0 
            ? `<@${guild.members.cache.random().id}>` 
            : `<@${member.id}>`
    };

    // Replace all placeholders using a global regex
    return text.replace(/{[a-zA-Z0-9.]+}/g, (match) => {
        return replacements[match] !== undefined ? replacements[match] : match;
    });
}

/**
 * Advanced Conditional Parsing (Optional Upgrade)
 * Example: {if:nickname?{user.nickname}:{user.name}}
 * Note: This is a placeholder for future scalability.
 */

module.exports = { parseVariables };
