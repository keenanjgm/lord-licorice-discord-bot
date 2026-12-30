import assert from 'node:assert/strict';
import { afterEach, mock, test } from 'node:test';
import { commands } from '../src/commands.js';
import { EPHEMERAL, Permission } from '../src/discord.js';
import worker from '../src/index.js';
import { replies } from '../src/lines.js';

const keys = await crypto.subtle.generateKey({ name: 'Ed25519' }, true, ['sign', 'verify']);
const publicKey = Buffer.from(await crypto.subtle.exportKey('raw', keys.publicKey)).toString('hex');
const canPost = String(Permission.ViewChannel | Permission.SendMessages);

afterEach(() => mock.restoreAll());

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
  });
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
  assert.equal(commands.size, 2);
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

test('a stupid question is quoted publicly with a link', async () => {
  const { data } = await (await send(command(stupid()))).json();
  const [embed] = data.embeds;
  assert.equal(data.flags, undefined);
  assert.equal(embed.description, '>>> is water wet?');
  assert.equal(embed.author.name, 'Gloppy asks...');
  assert.equal(embed.author.url, 'https://discord.com/channels/1/2/3');
  assert.deepEqual(data.allowed_mentions, { parse: [] });
});

test('very long questions still fit in an embed', async () => {
  const { data } = await (await send(command(stupid('x'.repeat(5000))))).json();
  assert.ok(data.embeds[0].description.length <= 4096);
});

test('a stupid question is refused privately when it should be', async () => {
  await assertWhisper(await send(command(stupid(''))), replies.nothingToEcho);
  await assertWhisper(await send(command(stupid('hi', '99'))), replies.ownMessage);
  await assertWhisper(await send(command(stupid(), '0')), replies.cannotSpeakHere);
  await assertWhisper(await send(command(stupid()), { cooldown: false }), replies.cooldown);
});
