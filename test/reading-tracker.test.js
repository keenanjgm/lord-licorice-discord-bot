import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { trackerReply } from '../src/reading-tracker.js';

test('the reply fits within Discord limits and has every step', () => {
  const { content, embeds } = trackerReply();
  const [embed] = embeds;
  assert.ok(content.length <= 2000 && embed.title.length <= 256 && embed.description.length <= 4096);
  const file = embed.image.url.split('/').pop();
  assert.ok(existsSync(new URL(`../assets/${file}`, import.meta.url)), file);
  for (const step of [1, 2, 3, 4, 5]) assert.match(embed.description, new RegExp(`Step ${step}:`));
});
