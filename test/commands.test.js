import assert from 'node:assert/strict';
import { afterEach, mock, test } from 'node:test';
import { commands } from '../src/commands.js';
import { EPHEMERAL, Permission } from '../src/discord.js';
import worker from '../src/handler.js';
import { normalLimits, showLimits } from '../src/limits.js';
import { replies } from '../src/lines.js';

const keys = await crypto.subtle.generateKey({ name: 'Ed25519' }, true, ['sign', 'verify']);
const publicKey = Buffer.from(await crypto.subtle.exportKey('raw', keys.publicKey)).toString('hex');
const canPost = String(Permission.ViewChannel | Permission.SendMessages);

afterEach(() => mock.restoreAll());

// Stands in for the Durable Object in src/gateway.js.
const saved = {};
const gateway = {
  getLimits: async (guildId) => ({ ...normalLimits, ...saved[guildId] }),
  setLimits: async (guildId, changes) => {
    saved[guildId] = { ...saved[guildId], ...changes };
    return gateway.getLimits(guildId);
  },
  resetLimits: async (guildId) => {
    delete saved[guildId];
    return gateway.getLimits(guildId);
  },
};

async function send(interaction, { cooldown = true, tamper = false } = {}) {
  const body = JSON.stringify(interaction);
  const timestamp = '1700000000';
  const signature = await crypto.subtle.sign(
    { name: 'Ed25519' },
    keys.privateKey,
    new TextEncoder().encode(timestamp + body),
  );
  const request = new Request('https://worker.example/', {
    method: 'POST',
    body: tamper ? `${body} ` : body,
    headers: {
      'X-Signature-Ed25519': Buffer.from(signature).toString('hex'),
      'X-Signature-Timestamp': timestamp,
    },
  });
  return worker.fetch(request, {
    DISCORD_TOKEN: 'token',
    DISCORD_PUBLIC_KEY: publicKey,
    COOLDOWN: { limit: async () => ({ success: cooldown }) },
  }, { exports: { Gateway: { getByName: () => gateway } } });
}

const command = (data, permissions = canPost) => ({
  type: 2,
  application_id: '99',
  guild_id: '1',
  channel: { id: '2', type: 0 },
  member: { permissions, user: { id: '5', username: 'tester' } },
  data,
});

const echo = (message, picked) => ({
  name: 'echo',
  options: [
    { name: 'message', value: message },
    ...(picked ? [{ name: 'channel', value: picked.id }] : []),
  ],
  ...(picked && { resolved: { channels: { [picked.id]: picked } } }),
});

const stupid = (content = 'is water wet?', authorId = '7') => ({
  name: 'Echo Stupid Question',
  target_id: '3',
  resolved: {
    messages: {
      3: { id: '3', content, author: { id: authorId, username: 'gloppy', global_name: 'Gloppy' } },
    },
  },
});

const stubDiscord = (status) =>
  mock.method(globalThis, 'fetch', async () => new Response('{}', { status }));

async function assertWhisper(response, line) {
  const { data } = await response.json();
  assert.equal(data.content, line);
  assert.equal(data.flags, EPHEMERAL);
}

test('answers a signed ping and rejects unsigned or altered requests', async () => {
  assert.deepEqual(await (await send({ type: 1 })).json(), { type: 1 });
  assert.equal((await send({ type: 1 }, { tamper: true })).status, 401);
  const unsigned = new Request('https://worker.example/', { method: 'POST', body: '{"type":1}' });
  assert.equal((await worker.fetch(unsigned, { DISCORD_PUBLIC_KEY: publicKey })).status, 401);
});

test('command definitions are valid', () => {
  assert.equal(commands.size, 6);
  for (const { definition } of commands.values()) {
    assert.ok(definition.name.length <= 32);
    assert.doesNotThrow(() => JSON.stringify(definition));
  }
});

test('/echo posts the text without pinging and confirms privately', async () => {
  const discord = stubDiscord(200);
  mock.method(console, 'log', () => {});
  const response = await send(command(echo('@everyone one\\ntwo')));
  const [url, init] = discord.mock.calls[0].arguments;
  assert.equal(url, 'https://discord.com/api/v10/channels/2/messages');
  assert.deepEqual(JSON.parse(init.body), {
    content: '@everyone one\ntwo',
    allowed_mentions: { parse: [] },
  });
  await assertWhisper(response, replies.echoed('<#2>'));
});

test('/echo checks permissions in the picked channel', async () => {
  const discord = stubDiscord(200);
  mock.method(console, 'log', () => {});
  const thread = { id: '8', type: 11, permissions: canPost };
  await assertWhisper(await send(command(echo('hi', thread))), replies.userCannotSend('<#8>'));
  assert.equal(discord.mock.callCount(), 0);

  const admin = { id: '8', type: 11, permissions: '8' };
  await assertWhisper(await send(command(echo('hi', admin), '0')), replies.echoed('<#8>'));
});

test('/echo explains empty text, a barred channel, and Discord errors', async () => {
  await assertWhisper(await send(command(echo('\\n'))), replies.nothingToEcho);
  stubDiscord(403);
  await assertWhisper(await send(command(echo('hi'))), replies.botCannotSend('<#2>'));
  mock.restoreAll();
  stubDiscord(500);
  mock.method(console, 'error', () => {});
  await assertWhisper(await send(command(echo('hi'))), replies.error);
});

test('a stupid question is posted as his own message, with a link', async () => {
  const discord = stubDiscord(200);
  const log = mock.method(console, 'log', () => {});
  const response = await send(command(stupid()));
  const [url, init] = discord.mock.calls[0].arguments;
  const message = JSON.parse(init.body);
  const [embed] = message.embeds;
  assert.equal(url, 'https://discord.com/api/v10/channels/2/messages');
  assert.equal(embed.description, '>>> is water wet?');
  assert.equal(embed.author.name, 'Gloppy asks...');
  assert.equal(embed.author.url, 'https://discord.com/channels/1/2/3');
  assert.deepEqual(message.allowed_mentions, { parse: [] });
  assert.equal(log.mock.calls[0].arguments[0].username, 'tester');
  await assertWhisper(response, replies.echoed('<#2>'));
});

test('a stupid question explains when he cannot post there', async () => {
  stubDiscord(403);
  await assertWhisper(await send(command(stupid())), replies.botCannotSend('<#2>'));
});

test('very long questions still fit in an embed', async () => {
  const discord = stubDiscord(200);
  mock.method(console, 'log', () => {});
  await send(command(stupid('x'.repeat(5000))));
  const { embeds } = JSON.parse(discord.mock.calls[0].arguments[1].body);
  assert.ok(embeds[0].description.length <= 4096);
});

test('a stupid question is refused privately when it should be', async () => {
  await assertWhisper(await send(command(stupid(''))), replies.nothingToEcho);
  await assertWhisper(await send(command(stupid('hi', '99'))), replies.ownMessage);
  await assertWhisper(await send(command(stupid(), '0')), replies.cannotSpeakHere);
  await assertWhisper(await send(command(stupid()), { cooldown: false }), replies.cooldown);
});

const submit = (customId, message, title = '') => ({
  ...command(),
  type: 5,
  data: {
    custom_id: customId,
    components: [
      { type: 18, component: { type: 4, custom_id: 'title', value: title } },
      { type: 18, component: { type: 4, custom_id: 'message', value: message } },
    ],
  },
});

test('/embed opens a popup and posts what was written', async () => {
  const picked = { id: '8', type: 0, permissions: canPost };
  const popup = await (
    await send(
      command({
        name: 'embed',
        options: [{ name: 'channel', value: '8' }],
        resolved: { channels: { 8: picked } },
      }),
    )
  ).json();
  assert.equal(popup.type, 9);
  assert.ok(popup.data.custom_id.length <= 100);

  const discord = stubDiscord(200);
  mock.method(console, 'log', () => {});
  const text = `line one\n${'x'.repeat(3900)}`;
  const response = await send(submit(popup.data.custom_id, text, 'Hear ye'));
  const [url, init] = discord.mock.calls[0].arguments;
  assert.equal(url, 'https://discord.com/api/v10/channels/8/messages');
  const [posted] = JSON.parse(init.body).embeds;
  assert.equal(posted.title, 'Hear ye');
  assert.equal(posted.description, text);
  await assertWhisper(response, replies.echoed('<#8>'));

  // The same popup cannot be pointed at another channel.
  const swapped = popup.data.custom_id.replace('embed:8:', 'embed:9:');
  await assertWhisper(await send(submit(swapped, 'hi')), replies.error);
  await assertWhisper(await send(submit(popup.data.custom_id, '  ')), replies.nothingToEcho);
  assert.equal(discord.mock.callCount(), 1);
});

test('/embed refuses before opening the popup when the user cannot post', async () => {
  const response = await send(command({ name: 'embed' }, '0'));
  await assertWhisper(response, replies.userCannotSend('<#2>'));
});

const fest = (value) => ({ name: 'fest', options: [{ name: 'prompt', value }] });

test('/fest explains every prompt', async () => {
  const { choices } = commands.get('fest').definition.options[0];
  assert.equal(choices.length, 16);
  for (const { name, value } of choices) {
    assert.ok(name.length <= 100);
    const { data } = await (await send(command(fest(value)))).json();
    assert.ok(data.embeds[0].title && data.embeds[0].description);
  }
  const { data } = await (await send(command(fest('sport')))).json();
  assert.equal(data.embeds[0].description, 'Any sport in the Winter Olympic games. Use Google.');
});

test('/fest is public for mods and private for everyone else', async () => {
  const flags = async (permissions) =>
    (await (await send(command(fest('sport'), String(permissions)))).json()).data.flags;
  const post = BigInt(canPost);
  assert.equal(await flags(post), EPHEMERAL);
  assert.equal(await flags(0n), EPHEMERAL);
  assert.equal(await flags(post | Permission.ManageMessages), undefined);
  assert.equal(await flags(post | Permission.ManageGuild), undefined);
  assert.equal(await flags(Permission.Administrator), undefined);
  assert.equal(await flags(Permission.ManageMessages), EPHEMERAL, 'a mod who cannot post here');
});

test('/tracker is public for mods and private for everyone else', async () => {
  const use = async (permissions) =>
    (await (await send(command({ name: 'tracker' }, String(permissions)))).json()).data;
  const member = await use(canPost);
  assert.match(member.embeds[0].description, /Step 5:/);
  assert.equal(member.flags, EPHEMERAL);
  assert.equal((await use(BigInt(canPost) | Permission.ManageMessages)).flags, undefined);
});

test('/limits shows, changes and resets the limits', async () => {
  const limits = (action, options = []) =>
    send(command({ name: 'limits', options: [{ name: action, type: 1, options }] }));
  const { show, set, reset } = replies.limits;
  const normal = showLimits(normalLimits);

  await assertWhisper(await limits('show'), `${show}\n${normal}`);
  await assertWhisper(await limits('set'), replies.noLimitsPicked);
  const changed = showLimits({ ...normalLimits, 'same-prompt': 10, chat: false });
  assert.match(changed, /in chat: \*\*off\*\*\n- Same Candy Fest prompt: every \*\*10 min/);
  const picked = [
    { name: 'same-prompt', value: 10 },
    { name: 'chat', value: false },
  ];
  await assertWhisper(await limits('set', picked), `${set}\n${changed}`);
  await assertWhisper(await limits('show'), `${show}\n${changed}`);
  await assertWhisper(await limits('reset'), `${reset}\n${normal}`);
});
