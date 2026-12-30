import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MessageFlags, PermissionsBitField } from 'discord.js';
import { commands } from '../src/commands.js';
import { replies } from '../src/lines.js';

const echo = commands.get('echo');
const stupid = commands.get('Echo Stupid Question');
const all = new PermissionsBitField(PermissionsBitField.All);
const none = new PermissionsBitField();
let nextUser = 1;

function setup({ text = 'hi', user = all, bot = all, content = 'is water wet?', authorId = 'a' } = {}) {
  const sent = [];
  const said = [];
  const member = {};
  const me = {};
  const channel = {
    id: 'c',
    isThread: () => false,
    permissionsFor: (who) => (who === me ? bot : user),
    send: async (payload) => sent.push(payload),
    toString: () => '<#c>',
  };
  const interaction = {
    channel,
    member,
    guild: { members: { me } },
    guildId: 'g',
    user: { id: `u${nextUser++}`, tag: 'tester' },
    client: { user: { id: 'bot' } },
    memberPermissions: user,
    options: { getChannel: () => null, getString: () => text },
    targetMessage: {
      content,
      url: 'https://discord.com/channels/1/2/3',
      member: { displayName: 'Gloppy' },
      author: { id: authorId, displayAvatarURL: () => 'https://example.com/a.png' },
    },
    reply: async (payload) => said.push(payload),
  };
  return { interaction, sent, said };
}

test('command definitions serialize', () => {
  for (const { data } of commands.values()) assert.ok(data.toJSON().name);
});

test('/echo sends the text without pinging and confirms privately', async () => {
  const { interaction, sent, said } = setup({ text: '@everyone one\\ntwo' });
  await echo.execute(interaction);
  assert.equal(sent[0].content, '@everyone one\ntwo');
  assert.deepEqual(sent[0].allowedMentions.parse, []);
  assert.equal(said[0].flags, MessageFlags.Ephemeral);
});

test('/echo refuses when the user or the bot cannot send there', async () => {
  for (const [options, line] of [
    [{ user: none }, replies.userCannotSend('<#c>')],
    [{ bot: none }, replies.botCannotSend('<#c>')],
    [{ text: '\\n' }, replies.nothingToEcho],
  ]) {
    const { interaction, sent, said } = setup(options);
    await echo.execute(interaction);
    assert.equal(sent.length, 0);
    assert.equal(said[0].content, line);
  }
});

test('stupid question is quoted publicly, then the cooldown applies', async () => {
  const { interaction, said } = setup();
  await stupid.execute(interaction);
  const embed = said[0].embeds[0].toJSON();
  assert.equal(said[0].flags, undefined);
  assert.equal(embed.description, '>>> is water wet?');
  assert.equal(embed.author.name, 'Gloppy asks...');
  await stupid.execute(interaction);
  assert.equal(said[1].flags, MessageFlags.Ephemeral);
});

test('very long questions still fit in an embed', async () => {
  const { interaction, said } = setup({ content: 'x'.repeat(5000) });
  await stupid.execute(interaction);
  assert.ok(said[0].embeds[0].toJSON().description.length <= 4096);
});

test('stupid question refuses empty, own, and no-permission messages', async () => {
  for (const [options, line] of [
    [{ content: '' }, replies.nothingToEcho],
    [{ authorId: 'bot' }, replies.ownMessage],
    [{ user: none }, replies.cannotSpeakHere],
  ]) {
    const { interaction, said } = setup(options);
    await stupid.execute(interaction);
    assert.equal(said[0].content, line);
    assert.equal(said[0].flags, MessageFlags.Ephemeral);
  }
});
