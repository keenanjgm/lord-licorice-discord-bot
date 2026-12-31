import { commands, whisper } from './commands.js';
import { InteractionType, isFromDiscord, ResponseType } from './discord.js';
import { replies } from './lines.js';

export default {
  // Keeps the chat connection alive, and starts it after the first deploy.
  async scheduled(_event, _env, ctx) {
    await ctx.exports.Gateway.getByName('main').wake();
  },

  async fetch(request, env, ctx) {
    if (request.method !== 'POST') return new Response('Lord Licorice is listening.');

    const body = await request.text();
    if (!(await isFromDiscord(request, body, env.DISCORD_PUBLIC_KEY))) {
      return new Response('Begone, impostor!', { status: 401 });
    }

    const interaction = JSON.parse(body);
    if (interaction.type === InteractionType.Ping) {
      return Response.json({ type: ResponseType.Pong });
    }

    const isSubmit = interaction.type === InteractionType.ModalSubmit;
    const name = isSubmit ? interaction.data.custom_id.split(':')[0] : interaction.data?.name;
    const command = commands.get(name);
    const run = isSubmit ? command?.submit : command?.execute;
    if (!run) return new Response('Unknown interaction', { status: 400 });

    try {
      return Response.json(await run(interaction, env, ctx));
    } catch (error) {
      console.error({ event: 'failed', command: name, error: String(error) });
      return Response.json(whisper(replies.error));
    }
  },
};
