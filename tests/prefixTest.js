const assert = require('node:assert');

// Mocking client.prefixCommands logic
const mockPrefixCommands = new Map();
mockPrefixCommands.set('ping', { name: 'ping', execute: () => 'ping executed' });
mockPrefixCommands.set('p', { name: 'p', aliases: ['variables'], execute: () => 'variables executed' });
mockPrefixCommands.set('variables', { name: 'p', aliases: ['variables'], execute: () => 'variables executed' });

function simulateMessage(content) {
    const prefixes = ['?', '!'];
    let prefix = null;
    for (const p of prefixes) {
        if (content.startsWith(p)) {
            prefix = p;
            break;
        }
    }

    if (!prefix) return 'no prefix';

    const args = content.slice(prefix.length).trim().split(/ +/);
    const commandName = args.shift().toLowerCase();
    const command = mockPrefixCommands.get(commandName);

    if (!command) return 'no command';
    return command.execute();
}

// Tests
console.log('Testing prefix detection and command parsing...');

assert.strictEqual(simulateMessage('?ping'), 'ping executed');
assert.strictEqual(simulateMessage('!p variables'), 'variables executed');
assert.strictEqual(simulateMessage('!variables'), 'variables executed');
assert.strictEqual(simulateMessage('ping'), 'no prefix');
assert.strictEqual(simulateMessage('?unknown'), 'no command');

console.log('✅ Prefix parsing logic verified!');
