// Keeps one live connection to Discord so Lord Licorice can hear chat messages.
// Commands do not use this: Discord sends those to the Worker directly.
// Reference: https://discord.com/developers/docs/events/gateway
import { DurableObject } from 'cloudflare:workers';
import { respondTo, Restraint } from './chat.js';
import { callDiscord } from './discord.js';

const GATEWAY_URL = 'https://gateway.discord.gg/?v=10&encoding=json';
const Op = { Dispatch: 0, Heartbeat: 1, Identify: 2, Reconnect: 7, InvalidSession: 9, Hello: 10, Ack: 11 };
const INTENTS = (1 << 0) | (1 << 9) | (1 << 15); // Servers, server messages, message content

const HEARTBEAT_MS = 40_000; // Discord asks for one about every 41 seconds.
const CONNECT_GAP_MS = 90_000; // Discord allows 1000 logins a day, and this caps it at 960.

export class Gateway extends DurableObject {
  socket = null;
  sequence = null;
  acknowledged = true;
  botId = null;
  restraint = new Restraint();

  // Called on a schedule. Starts the heartbeat loop if it is not already running.
  async wake() {
    if ((await this.ctx.storage.getAlarm()) === null) await this.ctx.storage.setAlarm(Date.now());
  }

  async alarm() {
    await this.ctx.storage.setAlarm(Date.now() + HEARTBEAT_MS);
    try {
      if (this.socket && !this.acknowledged) this.disconnect('missed heartbeat');
      if (this.socket) this.heartbeat();
      else await this.connect();
    } catch (error) {
      console.error({ event: 'gateway error', error: String(error) });
      this.disconnect('error');
    }
  }

  async connect() {
    const lastConnect = (await this.ctx.storage.get('lastConnect')) ?? 0;
    if (Date.now() - lastConnect < CONNECT_GAP_MS) return;
    await this.ctx.storage.put('lastConnect', Date.now());

    const { webSocket, status } = await fetch(GATEWAY_URL, { headers: { Upgrade: 'websocket' } });
    if (!webSocket) throw new Error(`Discord refused the connection with status ${status}`);

    this.socket = webSocket;
    this.sequence = null;
    this.acknowledged = true;
    webSocket.addEventListener('message', ({ data }) => {
      if (webSocket === this.socket) this.receive(JSON.parse(data));
    });
    webSocket.addEventListener('close', ({ code, reason }) => {
      console.log({ event: 'gateway closed', code, reason });
      if (webSocket === this.socket) this.socket = null;
    });
    webSocket.accept();
  }

  disconnect(reason) {
    if (!this.socket) return;
    console.log({ event: 'gateway disconnect', reason });
    const { socket } = this;
    this.socket = null;
    socket.close(4000, reason);
  }

  send(op, d) {
    this.socket.send(JSON.stringify({ op, d }));
  }

  heartbeat() {
    this.acknowledged = false;
    this.send(Op.Heartbeat, this.sequence);
  }

  receive({ op, d, s, t }) {
    if (s) this.sequence = s;
    if (op === Op.Ack) this.acknowledged = true;
    else if (op === Op.Heartbeat) this.heartbeat();
    else if (op === Op.Reconnect || op === Op.InvalidSession) this.disconnect('asked to reconnect');
    else if (op === Op.Hello) this.identify();
    else if (op === Op.Dispatch && t === 'READY') {
      this.botId = d.user.id;
      console.log({ event: 'gateway ready' });
    } else if (op === Op.Dispatch && t === 'MESSAGE_CREATE') this.ctx.waitUntil(this.answer(d));
  }

  identify() {
    this.send(Op.Identify, {
      token: this.env.DISCORD_TOKEN,
      intents: INTENTS,
      properties: { os: 'cloudflare', browser: 'lord-licorice', device: 'lord-licorice' },
      presence: {
        status: 'online',
        afk: false,
        since: null,
        activities: [{ name: 'your foolish questions', type: 2 }], // Listening to
      },
    });
  }

  async answer(message) {
    const { id, channel_id: channelId, author } = message;
    if (author.bot) return;
    const answer = respondTo(message, this.botId);
    if (!answer || !this.restraint.allows(channelId, author.id, answer)) return;

    try {
      const response = await callDiscord(
        this.env.DISCORD_TOKEN,
        'POST',
        `/channels/${channelId}/messages`,
        {
          ...answer.message,
          message_reference: { message_id: id, fail_if_not_exists: false },
          allowed_mentions: { parse: [], replied_user: false },
        },
      );
      console.log({ event: 'answered', topic: answer.topic, channelId, status: response.status });
    } catch (error) {
      console.error({ event: 'answer failed', topic: answer.topic, channelId, error: String(error) });
    }
  }
}
