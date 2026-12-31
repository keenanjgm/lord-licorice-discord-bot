import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { findAnswer, respondTo, Restraint } from '../src/chat.js';
import { normalLimits } from '../src/limits.js';

const topic = (text) => findAnswer(text)?.topic ?? null;

test('answers questions about how the reading tracker works', () => {
  for (const text of [
    'how do I use the reading tracker?',
    'HOW DOES THE READING TRACKER WORK',
    "what's the reading tracker?",
    'Can someone explain the reading tracker?',
    'explain reading tracker',
    'pls explain how to use the reading tracker lol',
    'could you help me with the reading tracker',
    "I don't understand the reading tracker",
    'Hi all! What am I supposed to do with the reading tracker?',
    'does anyone understand the reading tracker?',
    'any instructions for the reading tracker?',
    'reading tracker help',
    "I'm so confused by the reading tracker",
  ]) {
    assert.equal(topic(text), 'reading tracker', text);
  }
});

test('answers direct questions about each prompt', () => {
  for (const [text, prompt] of [
    ['what counts as Queen Frostine?', 'frostine'],
    ['What counts for Mr. Mint?', 'mint'],
    ['what counts as fresh?', 'mint'],
    ['what is the Grandma Nutt prompt', 'nutt'],
    ['how does the villain prompt work', 'licorice'],
    ['What counts as "festive feeling"?', 'festive'],
    ['what counts as a short story collection', 'short'],
    ['what counts as translated?', 'translated'],
    ['does blank count for translated', 'translated'],
    ['would Babel count towards translated?', 'translated'],
    ['can I count Heartless for villain?', 'licorice'],
    ['what counts as food?', 'food'],
    ['would this work for the food prompt?', 'food'],
    ['what does "makes you nostalgic" mean', 'nostalgic'],
    ['Hey all! what counts as snow on the cover??', 'snow'],
    ['does frost count for the snow prompt', 'snow'],
    ['what counts as gifted to you', 'gifted'],
    ['what counts as a winter sport?', 'sport'],
    ['does curling count as a winter sport?', 'sport'],
    ['can I use Icebreaker for the winter sport prompt?', 'sport'],
    ['what counts as YA?', 'ya'],
    ['does ACOTAR count for the YA prompt?', 'ya'],
    ['does the dragon count as an animal companion?', 'animal'],
    ['what counts as “game”?', 'game'],
    ['what counts for features "game"', 'game'],
    ['what does judged by cover mean?', 'cover'],
  ]) {
    assert.equal(topic(text), `fest ${prompt}`, text);
  }
});

test('answers "does this book count for that prompt?" however it is put', () => {
  const prompts = [
    ['Queen Frostine', 'frostine'],
    ['Mr. Mint', 'mint'],
    ['grandma nutt', 'nutt'],
    ['villain', 'licorice'],
    ['festive', 'festive'],
    ['short stories', 'short'],
    ['translated', 'translated'],
    ['food', 'food'],
    ['nostalgic', 'nostalgic'],
    ['snow', 'snow'],
    ['gifted', 'gifted'],
    ['winter sport', 'sport'],
    ['YA', 'ya'],
    ['animal companion', 'animal'],
    ['"game"', 'game'],
    ['judged by cover', 'cover'],
  ];
  for (const [name, prompt] of prompts) {
    for (const text of [
      `does Happy Place count for ${name}`,
      `Would "Happy Place" by Emily Henry count for the ${name} category??`,
      `wouldn't Happy Place count for ${name}`,
      `does The Idea of You count for the ${name} one`,
      `does Dr. Jekyll and Mr. Hyde count for ${name} 😭😭`,
      `would "Are You There God? It's Me, Margaret." count towards ${name}?`,
      `does Happy Place count for ${name} if I read it last year`,
      `does anyone know if Happy Place counts for ${name}?`,
      `hey all!! would this count for like ${name} lol <:sob:123>`,
    ]) {
      assert.equal(topic(text), `fest ${prompt}`, text);
    }
  }
});

test('stays out of ordinary book chat', () => {
  const chat = readFileSync(new URL('./ordinary-chat.txt', import.meta.url), 'utf8');
  const interrupted = chat.split('\n').filter((line) => findAnswer(line));
  assert.deepEqual(interrupted, []);
});

const HIM = '99';
const replyTo = (id, content) => ({
  content,
  message_reference: { message_id: '1' },
  referenced_message: id && { author: { id } },
});

test('leaves people replying to each other alone', () => {
  const question = 'does Happy Place count for snow?';
  const topicOf = (message) => respondTo(message, HIM)?.topic;
  assert.equal(topicOf({ content: question }), 'fest snow', 'an ordinary message');
  assert.equal(topicOf(replyTo('5', question)), undefined, 'a reply to another person');
  assert.equal(topicOf(replyTo(null, question)), undefined, 'a reply to a deleted message');
  assert.equal(topicOf(replyTo(HIM, question)), 'fest snow', 'a reply to him');
});

test('takes offense when someone is rude to him', () => {
  for (const text of [
    'bad bot',
    'Bad robot!!',
    'BAD BOT 😡',
    'you stupid bot',
    "you're so mean",
    'wow rude',
    'rude.',
    "you're the worst",
    'ur useless',
    'I hate you',
    'shut up',
    'nobody asked',
    'you suck lol',
    'this bot is so dumb',
    'fuck you lord licorice',
    'are you stupid?',
    'ok loser',
    "someone unplug him",
    'boooo',
  ]) {
    assert.equal(respondTo(replyTo(HIM, text), HIM)?.topic, 'comeback', text);
  }
  assert.ok(respondTo({ content: '<@99> bad bot', mentions: [{ id: HIM }] }, HIM), 'a mention');
});

test('does not take offense at everything', () => {
  for (const text of [
    'good bot',
    'not a bad bot',
    'not bad',
    "you're not useless",
    'thank you!',
    'lmaooo',
    'oh I feel so dumb now',
    "I'm an idiot, thanks",
    'my bad',
    'that book was so stupid',
    'what do you mean?',
    'did you mean the tracker',
    "I don't hate you",
    'the villain is the worst part of that book',
    'too bad, I liked that one',
  ]) {
    assert.equal(respondTo(replyTo(HIM, text), HIM), null, text);
  }
  assert.equal(respondTo(replyTo('5', 'bad bot'), HIM), null, 'about another bot');
  assert.equal(respondTo({ content: 'bad bot', mentions: [] }, HIM), null, 'not aimed at him');
});

const minute = 60_000;

test('answers different questions but does not repeat himself', () => {
  const restraint = new Restraint();
  const ask = (channelId, userId, text, minutes, limits = normalLimits) =>
    restraint.allows({ guildId: 'g', channelId, userId }, findAnswer(text), limits, minutes * minute);
  const food = 'what counts as food?';
  const snow = 'what counts as snow?';
  const tracker = 'how do I use the reading tracker?';

  assert.ok(ask('a', 'ann', snow, 0));
  assert.ok(ask('a', 'bob', food, 0), 'a different question right away');
  assert.ok(ask('a', 'cat', tracker, 0));
  assert.ok(ask('b', 'bob', snow, 0), 'other channels are separate');
  assert.ok(!ask('a', 'bob', tracker, 4), 'the tracker waits 5 minutes');
  assert.ok(ask('a', 'bob', tracker, 5));
  assert.ok(!ask('a', 'bob', snow, 29), 'the same prompt waits 30 minutes');
  assert.ok(ask('a', 'bob', snow, 29, { ...normalLimits, 'same-prompt': 10 }), 'or less, if set');
  assert.ok(!ask('c', 'bob', snow, 60, { ...normalLimits, chat: false }), 'or never, if off');
});

test('limits how many answers one person gets', () => {
  const restraint = new Restraint();
  let topics = 0;
  const ask = (userId, minutes, guildId = 'g', limits = normalLimits) =>
    restraint.allows(
      { guildId, channelId: 'a', userId },
      { topic: `${topics++}` },
      limits,
      minutes * minute,
    );

  assert.ok(ask('ann', 0) && ask('ann', 0.1) && ask('ann', 0.2));
  assert.ok(!ask('ann', 0.9), 'a 4th within a minute');
  assert.ok(ask('ann', 0.9, 'other'), 'other servers are separate');
  assert.ok(ask('bob', 0.9), 'other people are not affected');
  assert.ok(ask('ann', 1.2) && ask('ann', 1.3));
  assert.ok(!ask('ann', 2.9), 'a 6th within 3 minutes');
  assert.ok(ask('ann', 2.9, 'g', { ...normalLimits, 'per-3-minutes': 6 }), 'unless the server allows it');
});
