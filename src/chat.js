// Decides whether a chat message is asking about the challenge, and what to answer.
// He would rather miss a question than interrupt a conversation about books.
import { festEmbed, festQuestion } from './candy-fest.js';
import { asksAboutTracker, trackerReply } from './reading-tracker.js';

const MINUTE = 60_000;
const TRACKER_GAP = 5 * MINUTE; // Before explaining the reading tracker again in a channel
const FEST_GAP = 30 * MINUTE; // Before giving the same Candy Fest answer again in a channel
const PERSON_LIMITS = [
  { answers: 3, period: MINUTE },
  { answers: 5, period: 3 * MINUTE },
];
const LONGEST_PERIOD = Math.max(...PERSON_LIMITS.map(({ period }) => period));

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
