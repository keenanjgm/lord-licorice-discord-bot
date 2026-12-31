import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { findAnswer, Restraint } from '../src/chat.js';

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

test('stays out of ordinary book chat', () => {
  const chat = readFileSync(new URL('./ordinary-chat.txt', import.meta.url), 'utf8');
  const interrupted = chat.split('\n').filter((line) => findAnswer(line));
  assert.deepEqual(interrupted, []);
});

const minute = 60_000;

test('answers different questions but does not repeat himself', () => {
  const restraint = new Restraint();
  const food = findAnswer('what counts as food?');
  const snow = findAnswer('what counts as snow?');
  const tracker = findAnswer('how do I use the reading tracker?');

  assert.ok(restraint.allows('a', 'ann', snow, 0));
  assert.ok(restraint.allows('a', 'bob', food, 0), 'a different question right away');
  assert.ok(restraint.allows('a', 'cat', tracker, 0));
  assert.ok(restraint.allows('b', 'bob', snow, 0), 'other channels are separate');
  assert.ok(!restraint.allows('a', 'bob', tracker, 4 * minute), 'the tracker waits 5 minutes');
  assert.ok(restraint.allows('a', 'bob', tracker, 5 * minute));
  assert.ok(!restraint.allows('a', 'bob', snow, 29 * minute), 'the same prompt waits 30 minutes');
  assert.ok(restraint.allows('a', 'bob', snow, 30 * minute));
});

test('limits how many answers one person gets', () => {
  const restraint = new Restraint();
  let topics = 0;
  const ask = (userId, minutes) =>
    restraint.allows('a', userId, { topic: `${topics++}`, repeatAfter: 0 }, minutes * minute);

  assert.ok(ask('ann', 0) && ask('ann', 0.1) && ask('ann', 0.2));
  assert.ok(!ask('ann', 0.9), 'a 4th within a minute');
  assert.ok(ask('bob', 0.9), 'other people are not affected');
  assert.ok(ask('ann', 1.2) && ask('ann', 1.3));
  assert.ok(!ask('ann', 2.9), 'a 6th within 3 minutes');
  assert.ok(ask('ann', 3));
});
