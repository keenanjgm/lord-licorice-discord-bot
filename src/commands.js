import {
  callDiscord,
  ChannelType,
  CommandType,
  EPHEMERAL,
  OptionType,
  Permission,
  ResponseType,
} from './discord.js';
import { randomProclamation, replies } from './lines.js';

const LICORICE_RED = 0x8b0000;
// Embed descriptions allow 4096 characters; leave room for the quote marker.
const MAX_QUOTE_LENGTH = 4000;
const THREADS = [ChannelType.AnnouncementThread, ChannelType.PublicThread, ChannelType.PrivateThread];

const noPings = { parse: [] };
const inServersOnly = { contexts: [0], integration_types: [0] };

const reply = (data) => ({ type: ResponseType.Message, data });
export const whisper = (content) => reply({ content, flags: EPHEMERAL });

function canSend(permissions, channel) {
  const held = BigInt(permissions ?? 0);
  if (held & Permission.Administrator) return true;
  const send = THREADS.includes(channel.type)
    ? Permission.SendMessagesInThreads
    : Permission.SendMessages;
  const needed = Permission.ViewChannel | send;
  return (held & needed) === needed;
}

// /echo: speak any text as Lord Licorice, in any channel.
const echo = {
  definition: {
    ...inServersOnly,
    name: 'echo',
    type: CommandType.Slash,
    description: 'Make Lord Licorice say something',
    default_member_permissions: String(Permission.ManageGuild),
    options: [
      {
        name: 'message',
        type: OptionType.String,
        description: 'What he should say (use \\n for a new line)',
        max_length: 2000,
        required: true,
      },
      {
        name: 'channel',
        type: OptionType.Channel,
        description: 'Where he should say it (default: here)',
        channel_types: [ChannelType.Text, ChannelType.Announcement, ...THREADS],
      },
    ],
  },

  async execute(interaction, env) {
    const { data, member } = interaction;
    const option = (name) => data.options.find((entry) => entry.name === name)?.value;

    const content = option('message').replaceAll('\\n', '\n');
    if (!content.trim()) return whisper(replies.nothingToEcho);

    // Discord includes the user's permissions in whichever channel they picked.
    const picked = data.resolved?.channels?.[option('channel')];
    const channel = picked ?? interaction.channel;
    const mention = `<#${channel.id}>`;
    if (!canSend(picked ? picked.permissions : member.permissions, channel)) {
      return whisper(replies.userCannotSend(mention));
    }

    const response = await callDiscord(
      env.DISCORD_TOKEN,
      'POST',
      `/channels/${channel.id}/messages`,
      { content, allowed_mentions: noPings },
    );
    if (response.status === 403 || response.status === 404) {
      return whisper(replies.botCannotSend(mention));
    }
    if (!response.ok) throw new Error(`Discord refused the echo with status ${response.status}`);

    console.log({
      event: 'echo',
      username: member.user.username,
      userId: member.user.id,
      channelId: channel.id,
    });
    return whisper(replies.echoed(mention));
  },
};

function avatarUrl({ id, avatar }) {
  return avatar
    ? `https://cdn.discordapp.com/avatars/${id}/${avatar}.png`
    : `https://cdn.discordapp.com/embed/avatars/${(BigInt(id) >> 22n) % 6n}.png`;
}

// Right-click a message > Apps: echo it back as a stupid question.
const echoStupidQuestion = {
  definition: {
    ...inServersOnly,
    name: 'Echo Stupid Question',
    type: CommandType.Message,
  },

  async execute(interaction, env) {
    const { data, member, channel, guild_id: guildId } = interaction;
    const { id, content, author } = data.resolved.messages[data.target_id];

    if (author.id === interaction.application_id) return whisper(replies.ownMessage);
    if (!content.trim()) return whisper(replies.nothingToEcho);
    if (!canSend(member.permissions, channel)) return whisper(replies.cannotSpeakHere);

    const { success } = await env.COOLDOWN.limit({ key: `${guildId}:${member.user.id}` });
    if (!success) return whisper(replies.cooldown);

    const question =
      content.length > MAX_QUOTE_LENGTH ? `${content.slice(0, MAX_QUOTE_LENGTH)}…` : content;

    return reply({
      content: `**${randomProclamation()}**`,
      embeds: [
        {
          color: LICORICE_RED,
          author: {
            name: `${author.global_name ?? author.username} asks...`,
            icon_url: avatarUrl(author),
            url: `https://discord.com/channels/${guildId}/${channel.id}/${id}`,
          },
          description: `>>> ${question}`,
        },
      ],
      allowed_mentions: noPings,
    });
  },
};

export const commands = new Map(
  [echo, echoStupidQuestion].map((command) => [command.definition.name, command]),
);
