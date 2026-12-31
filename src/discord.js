// The small part of the Discord API this bot needs.
// Reference: https://discord.com/developers/docs/interactions/receiving-and-responding

export const InteractionType = { Ping: 1, Command: 2, ModalSubmit: 5 };
export const ResponseType = { Pong: 1, Message: 4, Modal: 9 };
export const CommandType = { Slash: 1, Message: 3 };
export const OptionType = { Subcommand: 1, String: 3, Integer: 4, Boolean: 5, Channel: 7 };
export const ComponentType = { TextInput: 4, Label: 18 };
export const TextInputStyle = { Short: 1, Paragraph: 2 };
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
  ManageMessages: 1n << 13n,
  SendMessagesInThreads: 1n << 38n,
};
export const EPHEMERAL = 1 << 6;
export const LICORICE_RED = 0x8b0000;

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

const encode = (text) => new TextEncoder().encode(text);

// Ties a popup to the person and channel it was opened for, so neither can be swapped.
export async function sealPopup(token, userId, channelId) {
  const key = await crypto.subtle.importKey(
    'raw',
    encode(token),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const seal = await crypto.subtle.sign('HMAC', key, encode(`${userId}:${channelId}`));
  return Array.from(new Uint8Array(seal), (byte) => byte.toString(16).padStart(2, '0')).join('');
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
  return crypto.subtle.verify({ name: 'Ed25519' }, key, signature, encode(timestamp + body));
}
