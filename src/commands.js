import { festChoices, festEmbed } from './candy-fest.js';
import {
  callDiscord,
  ChannelType,
  CommandType,
  ComponentType,
  EPHEMERAL,
  LICORICE_RED,
  OptionType,
  Permission,
  ResponseType,
  sealPopup,
  TextInputStyle,
} from './discord.js';
import { LIMITS, showLimits } from './limits.js';
import { pick, proclamations, replies } from './lines.js';
import { trackerReply } from './reading-tracker.js';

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

function isMod(permissions) {
  const { Administrator, ManageGuild, ManageMessages } = Permission;
  return Boolean(BigInt(permissions ?? 0) & (Administrator | ManageGuild | ManageMessages));
}

const channelOption = {
  name: 'channel',
  type: OptionType.Channel,
  description: 'Where he should say it (default: here)',
  channel_types: [ChannelType.Text, ChannelType.Announcement, ...THREADS],
};

const optionValue = (data, name) => data.options?.find((entry) => entry.name === name)?.value;

// The picked channel (or the current one), and whether the user may post there.
// Discord includes the user's permissions in whichever channel they picked.
function findTarget({ data, member, channel }) {
  const picked = data.resolved?.channels?.[optionValue(data, 'channel')];
  return picked
    ? { id: picked.id, allowed: canSend(picked.permissions, picked) }
    : { id: channel.id, allowed: canSend(member.permissions, channel) };
}

async function speak(env, event, user, channelId, message) {
  const mention = `<#${channelId}>`;
  const response = await callDiscord(env.DISCORD_TOKEN, 'POST', `/channels/${channelId}/messages`, {
    ...message,
    allowed_mentions: noPings,
  });
  if (response.status === 403 || response.status === 404) {
    return whisper(replies.botCannotSend(mention));
  }
  if (!response.ok) throw new Error(`Discord refused the ${event} with status ${response.status}`);

  console.log({ event, username: user.username, userId: user.id, channelId });
  return whisper(replies.echoed(mention));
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
      channelOption,
    ],
  },

  async execute(interaction, env) {
    const content = optionValue(interaction.data, 'message').replaceAll('\\n', '\n');
    if (!content.trim()) return whisper(replies.nothingToEcho);

    const target = findTarget(interaction);
    if (!target.allowed) return whisper(replies.userCannotSend(`<#${target.id}>`));
    return speak(env, 'echo', interaction.member.user, target.id, { content });
  },
};

const textInput = (label, input) => ({
  type: ComponentType.Label,
  label,
  component: { type: ComponentType.TextInput, ...input },
});

// /embed: opens a popup for a longer message, posted in a licorice-red box.
const embed = {
  definition: {
    ...inServersOnly,
    name: 'embed',
    type: CommandType.Slash,
    description: 'Write a longer message for Lord Licorice to post in a box',
    default_member_permissions: String(Permission.ManageGuild),
    options: [channelOption],
  },

  async execute(interaction, env) {
    const target = findTarget(interaction);
    if (!target.allowed) return whisper(replies.userCannotSend(`<#${target.id}>`));

    const seal = await sealPopup(env.DISCORD_TOKEN, interaction.member.user.id, target.id);
    return {
      type: ResponseType.Modal,
      data: {
        custom_id: `embed:${target.id}:${seal}`,
        title: 'A Royal Proclamation',
        components: [
          textInput('Title', {
            custom_id: 'title',
            style: TextInputStyle.Short,
            max_length: 256,
            required: false,
          }),
          textInput('Message', {
            custom_id: 'message',
            style: TextInputStyle.Paragraph,
            max_length: 4000,
            required: true,
          }),
        ],
      },
    };
  },

  async submit(interaction, env) {
    const { data, member } = interaction;
    const [, channelId, seal] = data.custom_id.split(':');
    if (seal !== (await sealPopup(env.DISCORD_TOKEN, member.user.id, channelId))) {
      return whisper(replies.error);
    }

    const value = (id) =>
      data.components.find(({ component }) => component.custom_id === id)?.component.value?.trim();
    const description = value('message');
    if (!description) return whisper(replies.nothingToEcho);

    return speak(env, 'embed', member.user, channelId, {
      embeds: [{ color: LICORICE_RED, title: value('title') || undefined, description }],
    });
  },
};

// Mods post an explanation for everyone. For anyone else, only they see it.
function explain({ member, channel }, message) {
  const isPublic = isMod(member.permissions) && canSend(member.permissions, channel);
  return reply({ ...message, flags: isPublic ? undefined : EPHEMERAL });
}

// /fest: explains one prompt from the Candy Fest reading challenge.
const fest = {
  definition: {
    ...inServersOnly,
    name: 'fest',
    type: CommandType.Slash,
    description: 'Have Lord Licorice explain a Candy Fest reading prompt',
    options: [
      {
        name: 'prompt',
        type: OptionType.String,
        description: 'Start typing, like "sport" or "snow"',
        choices: festChoices,
        required: true,
      },
    ],
  },

  async execute(interaction) {
    return explain(interaction, { embeds: [festEmbed(optionValue(interaction.data, 'prompt'))] });
  },
};

// /tracker: explains the reading tracker.
const tracker = {
  definition: {
    ...inServersOnly,
    name: 'tracker',
    type: CommandType.Slash,
    description: 'Have Lord Licorice explain the reading tracker',
  },

  async execute(interaction) {
    return explain(interaction, trackerReply());
  },
};

// /limits: lets server managers choose how much he talks in chat.
const limits = {
  definition: {
    ...inServersOnly,
    name: 'limits',
    type: CommandType.Slash,
    description: 'Choose how much Lord Licorice talks in chat',
    default_member_permissions: String(Permission.ManageGuild),
    options: [
      { name: 'show', type: OptionType.Subcommand, description: "Show this server's limits" },
      {
        name: 'set',
        type: OptionType.Subcommand,
        description: 'Change one or more limits',
        options: Object.entries(LIMITS).map(([name, { description, max }]) => ({
          name,
          description,
          ...(max
            ? { type: OptionType.Integer, min_value: 1, max_value: max }
            : { type: OptionType.Boolean }),
        })),
      },
      { name: 'reset', type: OptionType.Subcommand, description: 'Go back to the normal limits' },
    ],
  },

  async execute({ data, guild_id: guildId }, _env, ctx) {
    const [{ name: action, options = [] }] = data.options;
    const changes = Object.fromEntries(options.map(({ name, value }) => [name, value]));
    if (action === 'set' && !options.length) return whisper(replies.noLimitsPicked);

    const gateway = ctx.exports.Gateway.getByName('main');
    const current = await {
      show: () => gateway.getLimits(guildId),
      set: () => gateway.setLimits(guildId, changes),
      reset: () => gateway.resetLimits(guildId),
    }[action]();
    return whisper(`${replies.limits[action]}\n${showLimits(current)}`);
  },
};

function avatarUrl({ id, avatar }) {
  return avatar
    ? `https://cdn.discordapp.com/avatars/${id}/${avatar}.png`
    : `https://cdn.discordapp.com/embed/avatars/${(BigInt(id) >> 22n) % 6n}.png`;
}

// Right-click a message > Apps: echo it back as a stupid question.
// Posted as his own message, because a reply would show everyone who used which command.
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

    return speak(env, 'stupid question', member.user, channel.id, {
      content: `**${pick(proclamations)}**`,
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
    });
  },
};

export const commands = new Map(
  [echo, embed, fest, tracker, limits, echoStupidQuestion].map((command) => [command.definition.name, command]),
);
