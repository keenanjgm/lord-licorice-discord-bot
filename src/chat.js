// Decides whether a chat message is asking about the challenge, and what to answer.
// He would rather miss a question than interrupt a conversation about books.
import { festEmbed, festQuestion } from './candy-fest.js';
import { comeback, isInsult } from './insults.js';
import { asksAboutTracker, trackerReply } from './reading-tracker.js';

const MINUTE = 60_000;

// Lower case and only words, so patterns do not have to deal with punctuation or emoji.
// Titles such as "Are You There God?" and Dr. Jekyll do not end a sentence.
export const sentences = (text) =>
  text
    .toLowerCase()
    .replace(/<[^<>\s]*>/g, ' ') // Mentions and custom emoji
    .replace(/["“][^"“”\n]*["”]/g, (title) => title.replace(/[.!?]/g, ''))
    .replace(/\b(dr|mrs?|ms|st|jr|sr|vs|[a-z])\./g, '$1')
    .replace(/['’]/g, '')
    .replace(/[^\p{L}\p{N}\s.!?]/gu, ' ')
    .replace(/[^\S\n]+/g, ' ')
    .split(/[.!?\n]+/)
    .map((sentence) => sentence.trim());

export function findAnswer(text) {
  for (const sentence of sentences(text)) {
    if (asksAboutTracker(sentence)) {
      return { topic: 'reading tracker', repeatLimit: 'tracker', message: trackerReply() };
    }
    const prompt = festQuestion(sentence);
    if (prompt) {
      return {
        topic: `fest ${prompt}`,
        repeatLimit: 'same-prompt',
        message: { embeds: [festEmbed(prompt)] },
      };
    }
  }
  return null;
}

// Decides what to say to a Discord message, if anything. People replying to each other are having a
// conversation, so he leaves them alone. Insults only count when they are aimed at him.
export function respondTo(message, botId) {
  const { content, message_reference: reference, referenced_message: original, mentions } = message;
  const isReplyToHim = Boolean(botId) && original?.author?.id === botId;
  if (reference && !isReplyToHim) return null;

  const answer = findAnswer(content);
  if (answer) return answer;

  const isToHim = isReplyToHim || mentions?.some(({ id }) => id === botId);
  if (!isToHim || !sentences(content).some(isInsult)) return null;
  return { topic: 'comeback', message: comeback() };
}

// Remembers what was said where, so he does not repeat himself, and to whom, so that one person
// cannot set him off over and over. Different questions from different people are all answered.
export class Restraint {
  last = new Map();
  answered = new Map();

  // `limits` are the server's, from limits.js.
  allows({ guildId, channelId, userId }, { topic, repeatLimit }, limits, now = Date.now()) {
    if (!limits.chat) return false;

    const place = `${channelId}:${topic}`;
    const repeatAfter = repeatLimit ? limits[repeatLimit] * MINUTE : 0;
    if (now - (this.last.get(place) ?? -Infinity) < repeatAfter) return false;

    const person = `${guildId}:${userId}`;
    const recent = (this.answered.get(person) ?? []).filter((time) => now - time < 3 * MINUTE);
    const lastMinute = recent.filter((time) => now - time < MINUTE);
    if (lastMinute.length >= limits['per-minute'] || recent.length >= limits['per-3-minutes']) {
      return false;
    }

    this.last.set(place, now);
    this.answered.set(person, [...recent, now]);
    return true;
  }
}
