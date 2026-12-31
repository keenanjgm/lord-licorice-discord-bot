// Decides whether a chat message is asking about the challenge, and what to answer.
// He would rather miss a question than interrupt a conversation about books.
import { festEmbed, festQuestion } from './candy-fest.js';
import { asksAboutTracker, trackerReply } from './reading-tracker.js';

const MINUTE = 60_000;
const CHANNEL_GAP = 5 * MINUTE; // Between any two answers in a channel
const REPEAT_GAP = 30 * MINUTE; // Before giving the same Candy Fest answer again there

// Lower case, without quotes, commas or formatting, so patterns only deal with words.
export const sentences = (text) =>
  text
    .toLowerCase()
    .replace(/['’"“”*_`~,()]/g, '')
    .replace(/\bmr\./g, 'mr')
    .replace(/[^\S\n]+/g, ' ')
    .split(/[.!?\n]+/)
    .map((sentence) => sentence.trim());

export function findAnswer(text) {
  for (const sentence of sentences(text)) {
    if (asksAboutTracker(sentence)) {
      return { topic: 'reading tracker', repeatAfter: CHANNEL_GAP, message: trackerReply() };
    }
    const prompt = festQuestion(sentence);
    if (prompt) {
      return {
        topic: `fest ${prompt}`,
        repeatAfter: REPEAT_GAP,
        message: { embeds: [festEmbed(prompt)] },
      };
    }
  }
  return null;
}

// Remembers what was said where, so he does not go on and on.
export class Restraint {
  last = new Map();

  allows(channelId, { topic, repeatAfter }, now = Date.now()) {
    const repeat = `${channelId}:${topic}`;
    const since = (key) => now - (this.last.get(key) ?? -Infinity);
    if (since(channelId) < CHANNEL_GAP || since(repeat) < repeatAfter) return false;
    this.last.set(channelId, now).set(repeat, now);
    return true;
  }
}
