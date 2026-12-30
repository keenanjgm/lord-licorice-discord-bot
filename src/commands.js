import {
  ApplicationCommandType,
  ApplicationIntegrationType,
  ChannelType,
  ContextMenuCommandBuilder,
  EmbedBuilder,
  InteractionContextType,
  MessageFlags,
  PermissionFlagsBits,
  SlashCommandBuilder,
} from 'discord.js';
import { randomProclamation, replies } from './lines.js';

const LICORICE_RED = 0x8b0000;
const COOLDOWN_MS = 15_000;
// Embed descriptions allow 4096 characters; leave room for the quote marker.
const MAX_QUOTE_LENGTH = 4000;

const noPings = { parse: [], repliedUser: false };
const lastProclaimed = new Map();

const whisper = (interaction, content) =>
  interaction.reply({ content, flags: MessageFlags.Ephemeral });

const canSend = (permissions, channel) =>
  Boolean(
    permissions?.has([
      PermissionFlagsBits.ViewChannel,
      channel.isThread()
        ? PermissionFlagsBits.SendMessagesInThreads
        : PermissionFlagsBits.SendMessages,
    ]),
  );

// /echo: speak any text as Lord Licorice, in any channel.
const echo = {
  data: new SlashCommandBuilder()
    .setName('echo')
    .setDescription('Make Lord Licorice say something')
    .addStringOption((option) =>
      option
        .setName('message')
        .setDescription('What he should say (use \\n for a new line)')
        .setMaxLength(2000)
        .setRequired(true),
    )
    .addChannelOption((option) =>
      option
        .setName('channel')
        .setDescription('Where he should say it (default: here)')
        .addChannelTypes(
          ChannelType.GuildText,
          ChannelType.GuildAnnouncement,
          ChannelType.PublicThread,
          ChannelType.PrivateThread,
          ChannelType.AnnouncementThread,
        ),
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .setContexts(InteractionContextType.Guild)
    .setIntegrationTypes(ApplicationIntegrationType.GuildInstall),

  async execute(interaction) {
    const channel = interaction.options.getChannel('channel') ?? interaction.channel;
    const content = interaction.options.getString('message', true).replaceAll('\\n', '\n');

    if (!content.trim()) return whisper(interaction, replies.nothingToEcho);
    if (!canSend(channel.permissionsFor(interaction.member), channel)) {
      return whisper(interaction, replies.userCannotSend(channel));
    }
    if (!canSend(channel.permissionsFor(interaction.guild.members.me), channel)) {
      return whisper(interaction, replies.botCannotSend(channel));
    }

    await channel.send({ content, allowedMentions: noPings });
    console.log(`/echo by ${interaction.user.tag} (${interaction.user.id}) in ${channel.id}`);
    return whisper(interaction, replies.echoed(channel));
  },
};

// Right-click a message > Apps: echo it back as a stupid question.
const echoStupidQuestion = {
  data: new ContextMenuCommandBuilder()
    .setName('Echo Stupid Question')
    .setType(ApplicationCommandType.Message)
    .setContexts(InteractionContextType.Guild)
    .setIntegrationTypes(ApplicationIntegrationType.GuildInstall),

  async execute(interaction) {
    const message = interaction.targetMessage;

    if (message.author.id === interaction.client.user.id) {
      return whisper(interaction, replies.ownMessage);
    }
    if (!message.content.trim()) return whisper(interaction, replies.nothingToEcho);
    if (!canSend(interaction.memberPermissions, interaction.channel)) {
      return whisper(interaction, replies.cannotSpeakHere);
    }

    const now = Date.now();
    const key = `${interaction.guildId}:${interaction.user.id}`;
    const remaining = (lastProclaimed.get(key) ?? 0) + COOLDOWN_MS - now;
    if (remaining > 0) {
      return whisper(interaction, replies.cooldown(Math.ceil(remaining / 1000)));
    }
    lastProclaimed.set(key, now);

    const question =
      message.content.length > MAX_QUOTE_LENGTH
        ? `${message.content.slice(0, MAX_QUOTE_LENGTH)}…`
        : message.content;

    const embed = new EmbedBuilder()
      .setColor(LICORICE_RED)
      .setAuthor({
        name: `${message.member?.displayName ?? message.author.displayName} asks...`,
        iconURL: message.author.displayAvatarURL(),
        url: message.url,
      })
      .setDescription(`>>> ${question}`);

    return interaction.reply({
      content: `**${randomProclamation()}**`,
      embeds: [embed],
      allowedMentions: noPings,
    });
  },
};

export const commands = new Map(
  [echo, echoStupidQuestion].map((command) => [command.data.name, command]),
);
