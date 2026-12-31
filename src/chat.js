// Decides whether a chat message is asking about the challenge, and what to answer.
// He would rather miss a question than interrupt a conversation about books.
import { festEmbed, festQuestion } from './candy-fest.js';
import { comeback, isInsult } from './insults.js';
import { asksAboutTracker, trackerReply } from './reading-tracker.js';

const MINUTE = 60_000;
const TRACKER_GAP = 5 * MINUTE; // Before explaining the reading tracker again in a channel
const FEST_GAP = 30 * MINUTE; // Before giving the same Candy Fest answer again in a channel
const PERSON_LIMITS = [
  { answers: 3, period: MINUTE },
  { answers: 5, period: 3 * MINUTE },
];
const LONGEST_PERIOD = Math.max(...PERSON_LIMITS.map(({ period }) => period));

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
      return { topic: 'reading tracker', repeatAfter: TRACKER_GAP, message: trackerReply() };
    }
    const prompt = festQuestion(sentence);
    if (prompt) {
      return {
        topic: `fest ${prompt}`,
        repeatAfter: FEST_GAP,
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
  return { topic: 'comeback', repeatAfter: 0, message: comeback() };
}

// Remembers what was said where, so he does not repeat himself, and to whom, so that one person
// cannot set him off over and over. Different questions from different people are all answered.
export class Restraint {
  last = new Map();
  answered = new Map();

  allows(channelId, userId, { topic, repeatAfter }, now = Date.now()) {
    const key = `${channelId}:${topic}`;
    if (now - (this.last.get(key) ?? -Infinity) < repeatAfter) return false;

    const times = this.answered.get(userId) ?? [];
    const recent = (period) => times.filter((time) => now - time < period);
    if (PERSON_LIMITS.some(({ answers, period }) => recent(period).length >= answers)) return false;

    this.last.set(key, now);
    this.answered.set(userId, [...recent(LONGEST_PERIOD), now]);
    return true;
  }
}
