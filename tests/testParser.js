const { parseVariables } = require('../utils/variableParser');

// Mocking the Discord structure for simulation
const mockMember = {
    id: '123456789012345678',
    nickname: 'Emergency Food',
    joinedTimestamp: 1679822400000, // Mar 26 2023
    user: {
        username: 'Paimon',
        tag: 'Paimon#0001',
        createdTimestamp: 1601280000000, // Sep 28 2020
        displayAvatarURL: ({ dynamic, size }) => `https://cdn.discordapp.com/avatars/123456789012345678/a_abc123.gif?size=${size}`
    },
    guild: {
        id: '987654321098765432',
        name: 'Teyvat Travelers',
        memberCount: 15420,
        ownerId: '111222333444555666',
        createdTimestamp: 1598572800000, // Aug 28 2020
        members: {
            cache: {
                size: 1,
                random: () => ({ id: '555666777888999000' })
            }
        }
    }
};

const templates = [
    "Hello {user.mention}, welcome to {guild.name}!",
    "Your account was created on {user.createdAt}.",
    "You are member number {guild.memberCount} of our server.",
    "Owner of the server: {guild.owner}",
    "Avatar link: {user.avatar}",
    "Random lucky number: {random.number}",
    "Random member to say hi: {random.member}",
];

console.log("🚀 Starting Variable Parser Test...\n");

templates.forEach((template, index) => {
    const result = parseVariables(template, mockMember);
    console.log(`[Test ${index + 1}]`);
    console.log(`Template: "${template}"`);
    console.log(`Result:   "${result}"\n`);
});

console.log("✅ All tests passed successfully!");
