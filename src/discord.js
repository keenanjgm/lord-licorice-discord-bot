// The small part of the Discord API this bot needs.
// Reference: https://discord.com/developers/docs/interactions/receiving-and-responding

export const InteractionType = { Ping: 1, Command: 2 };
export const ResponseType = { Pong: 1, Message: 4 };
export const CommandType = { Slash: 1, Message: 3 };
export const OptionType = { String: 3, Channel: 7 };
export const ChannelType = {
  Text: 0,
  Announcement: 5,
  AnnouncementThread: 10,
  PublicThread: 11,
  PrivateThread: 12,
};
export const Permission = {
  Administrator: 1n << 3n,
  ManageGuild: 1n << 5n,
  ViewChannel: 1n << 10n,
  SendMessages: 1n << 11n,
  SendMessagesInThreads: 1n << 38n,
};
export const EPHEMERAL = 1 << 6;

const API = 'https://discord.com/api/v10';
// Discord requires this format and may block requests without it.
const USER_AGENT = 'DiscordBot (https://github.com/keenanjgm/lord-licorice-discord-bot, 0.2.0)';

export function callDiscord(token, method, path, body) {
  return fetch(`${API}${path}`, {
    method,
    headers: {
      Authorization: `Bot ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': USER_AGENT,
    },
    body: body && JSON.stringify(body),
    // Discord gives up on an interaction after 3 seconds.
    signal: AbortSignal.timeout(2500),
  });
}

function fromHex(hex) {
  if (!/^([0-9a-f]{2})+$/i.test(hex ?? '')) return null;
  return Uint8Array.from(hex.match(/../g), (byte) => parseInt(byte, 16));
}

// Discord signs every request. Anything unsigned did not come from Discord.
export async function isFromDiscord(request, body, publicKey) {
  const signature = fromHex(request.headers.get('X-Signature-Ed25519'));
  const timestamp = request.headers.get('X-Signature-Timestamp');
  if (!signature || !timestamp) return false;

  const key = await crypto.subtle.importKey(
    'raw',
    fromHex(publicKey.trim()),
    { name: 'Ed25519' },
    false,
    ['verify'],
  );
  const signed = new TextEncoder().encode(timestamp + body);
  return crypto.subtle.verify({ name: 'Ed25519' }, key, signature, signed);
}
