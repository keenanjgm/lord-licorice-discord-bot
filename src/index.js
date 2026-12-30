import { commands, whisper } from './commands.js';
import { InteractionType, isFromDiscord, ResponseType } from './discord.js';
import { replies } from './lines.js';

export default {
  async fetch(request, env) {
    if (request.method !== 'POST') return new Response('Lord Licorice is listening.');

    const body = await request.text();
    if (!(await isFromDiscord(request, body, env.DISCORD_PUBLIC_KEY))) {
      return new Response('Begone, impostor!', { status: 401 });
    }

    const interaction = JSON.parse(body);
    if (interaction.type === InteractionType.Ping) {
      return Response.json({ type: ResponseType.Pong });
    }

    const command = commands.get(interaction.data?.name);
    if (interaction.type !== InteractionType.Command || !command) {
      return new Response('Unknown interaction', { status: 400 });
    }

    try {
      return Response.json(await command.execute(interaction, env));
    } catch (error) {
      console.error({ event: 'failed', command: interaction.data.name, error: String(error) });
      return Response.json(whisper(replies.error));
    }
  },
};
