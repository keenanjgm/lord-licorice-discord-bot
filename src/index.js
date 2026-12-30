import { ActivityType, Client, Events, GatewayIntentBits, MessageFlags } from 'discord.js';
import { commands } from './commands.js';
import { replies } from './lines.js';

const token = process.env.DISCORD_TOKEN;
if (!token) {
  console.error('DISCORD_TOKEN is not set. Copy .env.example to .env and fill it in.');
  process.exit(1);
}

const client = new Client({
  intents: [GatewayIntentBits.Guilds],
  presence: { activities: [{ name: 'your foolish questions', type: ActivityType.Listening }] },
});

client.once(Events.ClientReady, async (ready) => {
  await ready.application.commands.set([...commands.values()].map(({ data }) => data.toJSON()));
  console.log(`${ready.user.tag} surveys Candy Land from ${ready.guilds.cache.size} server(s).`);
});

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isCommand() || !interaction.inCachedGuild()) return;
  const command = commands.get(interaction.commandName);
  if (!command) return;

  try {
    await command.execute(interaction);
  } catch (error) {
    console.error(`"${interaction.commandName}" failed:`, error);
    if (interaction.replied || interaction.deferred) return;
    await interaction
      .reply({ content: replies.error, flags: MessageFlags.Ephemeral })
      .catch(console.error);
  }
});

await client.login(token);
