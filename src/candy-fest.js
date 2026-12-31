// The Candy Fest reading challenge: what each prompt on the board means.
// `label` is what people see and search in the /fest menu.
// `name` and `nickname` are how people refer to it in chat (as patterns). Nicknames are everyday
// words like "food", so they only count when it is clear the prompt is meant.
import { LICORICE_RED } from './discord.js';

const PROMPTS = {
  frostine: {
    name: '(?:queen |princess )?frostine',
    nickname: 'royal(?:ty)?(?: main character| mc)?',
    label: 'Queen Frostine (royalty)',
    title: '🍦 Queen Frostine',
    text: 'Read a book with a **royal main character**!',
  },
  mint: {
    name: 'mr mint',
    nickname: 'mint|fresh',
    label: 'Mr. Mint (fresh)',
    title: '🍭 Mr. Mint',
    text: "Read a book that's **FRESH**! Fresh off the press (new release), fresh author (debut), or fresh genre (a genre you've never read before).",
  },
  nutt: {
    name: '(?:gramma|grandma|granny) nutt?',
    nickname: 'nutt|elderly(?: protagonist| mc)?',
    label: 'Gramma Nutt (elderly protagonist)',
    title: '🥜 Gramma Nutt',
    text: 'Read a book with **an elderly protagonist**!',
  },
  licorice: {
    name: 'villains? (?:perspective|pov|mc)',
    nickname: 'lord licorice|licorice|villain',
    label: 'Lord Licorice (villain)',
    title: '🖤🍬 Me, the Great and Powerful',
    text: "Read a book **from the villain's perspective**!",
  },
  festive: {
    name: 'festive feeling',
    nickname: 'festive',
    label: 'Festive Feeling',
    title: '🎄 Festive Feeling',
    text: "Does this make you feel festive? Amazing, it counts!\n\n*Subject to one's individual definition of festive. I don't judge.*",
  },
  short: {
    name: 'short story collections?',
    nickname: 'short stor(?:y|ies)',
    label: 'Short Story Collection',
    title: '📚 Short Story Collection',
    text: 'A collection of stories that are short. A collection means more than one.',
  },
  translated: {
    name: 'translated books?',
    nickname: 'translated|translation',
    label: 'Translated',
    title: '🌍 Translated',
    text: "Any book that ISN'T in the original language it was first published in.",
  },
  food: {
    name: 'theme of food|food theme',
    nickname: 'food',
    label: 'Theme of Food',
    title: '🍰 Theme of Food',
    text: "Maybe the MC runs a cafe, maybe they just like food. Idk, I'm not an author.",
  },
  nostalgic: {
    name: 'makes you nostalgic',
    nickname: 'nostalgic|nostalgia',
    label: 'Makes You Nostalgic',
    title: '🧸 Makes You Nostalgic',
    text: 'Did you read it as a kid? It counts! Did it remind you of your childhood? It counts! Did it make you feel nostalgic? **IT COUNTS!**',
  },
  snow: {
    name: 'snow on (?:the |a )?cover|snowy? cover',
    nickname: 'snow',
    label: 'Snow on the Cover',
    title: '❄️ Snow on the Cover',
    text: 'Not rain, not hail, not sleet, not white, not red, not blue, but SNOW! Real snow.',
  },
  gifted: {
    name: 'gifted to you',
    nickname: 'gifted|gift',
    label: 'Gifted to You',
    title: '🎁 Gifted to You',
    text: 'Did you get the book as a gift? Amazing. It counts.',
  },
  sport: {
    name: 'winter sports?',
    nickname: 'sports?',
    label: 'Winter Sport',
    title: '⛷️ Winter Sport',
    text: 'Any sport in the Winter Olympic games. Use Google.',
  },
  ya: {
    name: 'young adult',
    nickname: 'ya',
    label: 'Young Adult (YA)',
    title: '📖 Young Adult',
    text: "That weird in-between of middle-grade and adult that no publisher actually knows how to define anymore. Check Goodreads. No, ACOTAR is not YA. IDC what it says, if they do the hanky panky it's not YA. Real teens read their smut on AO3.",
  },
  animal: {
    name: 'animal companions?',
    nickname: 'animals?|pets?',
    label: 'Animal Companion',
    title: '🐾 Animal Companion',
    text: 'The MC has an animal companion! Think of any Barbie movie MC ever.',
  },
  game: {
    name: 'features game',
    nickname: 'games?',
    label: 'Features "Game"',
    title: '🎲 Features "Game"',
    text: 'Do they play board games? D&D? Maybe they are a game theory professor (*Crazy Rich Asians*). ANYTHING THAT MEANS GAME!',
  },
  cover: {
    name: 'judg(?:ed?|ing) (?:a book )?by (?:the |its |a )?cover',
    nickname: 'judged|judge',
    label: 'Judged by Cover',
    title: '👀 Judged by Cover',
    text: "You judged the cover, just like I'm judging you for not understanding this.",
  },
};

export const festChoices = Object.entries(PROMPTS).map(([value, { label }]) => ({
  name: label,
  value,
}));

export const festEmbed = (value) => ({
  color: LICORICE_RED,
  title: PROMPTS[value].title,
  description: PROMPTS[value].text,
  footer: { text: 'Candy Fest, explained by yours truly, Lord Licorice' },
});

// Direct chat questions about what a prompt means or allows. Each one spells out how people ask,
// because "does this work as a gift?" or "what did you read for snow?" should not set him off.
const THE = '(?:(?:a|an|the|this|that) )?';
const PROMPT = '(?:prompts?|squares?|category)';
const AS = '(?:as|for|under|towards?)';
const TRAILING = '(?: (?:again|exactly|though|tho|please|pls|lol|here|then|anyway))*$';

// The most common question: "does/would <book> count for <prompt>?" Skips statements, such as
// "that would count for snow" and "I do think it counts for snow".
const COUNT = '(?:counts?|counted|qualif(?:y|ies))';
const ADVERB =
  '(?:not|also|still|even|only|just|maybe|definitely|def|totally|probably|prob|absolutely|technically)';
const ASKING_IF = `(?:${[
  `(?<!\\b(?:i|you|we|it|that|this|these|those|they|he|she|which|who|if) )\\b(?:does|do|did|would|will|can|could|should)\\b(?! (?:${ADVERB} )*(?:${COUNT}|fits?|works?)\\b)`,
  '^(?:(?:so|but|and|wait|ok|okay|hey|um) )*(?:doesnt|dont|wouldnt|wont|couldnt|shouldnt)\\b',
  '\\b(?:know|wonder|wondering|sure|asking) (?:if|whether)\\b',
].join('|')})`;
const FILLER = `(?:(?:the|a|an|this|that|my|our|like|being|${PROMPT}) )*`;
const END = `(?= *$| (?:${PROMPT}|ones?|books?|if|because|bc|cuz|cause|since|or|and|when|even|though|tho|too|also|still|please|pls|plz|lol|lmao|lmfao|haha|here|then|anyway|again|exactly|right|guys|yall|do you|you think)\\b)`;

const questions = Object.entries(PROMPTS).map(([value, { name, nickname }]) => {
  const any = `(?:${name}|${nickname})`;
  const clear = `(?:${name}|${any} ${PROMPT})\\b`;
  const patterns = [
    // what counts as food?
    `\\bwhat(?: all| would| books?| kinds? of books?)? (?:counts?|qualif(?:y|ies)) ${AS} ${THE}${any}(?: ${PROMPT})?${TRAILING}`,
    `\\bwhat (?:fits?|works?)(?: ${AS})? ${THE}${any} ${PROMPT}${TRAILING}`,
    // does curling count as a winter sport?
    `${ASKING_IF}.* ${COUNT} as ${THE}${clear}`,
    // does Happy Place count for snow? ("count as" needs the full name: "does he count as a villain?")
    `${ASKING_IF}.* ${COUNT} (?:for|under|towards?) ${FILLER}(?:${name}|${any}${END})`,
    `${ASKING_IF}.* (?:fits?|works?)(?: ${AS})? ${THE}${any} ${PROMPT}\\b`,
    // can I use this for the snow prompt?
    `\\b(?:can|could) (?:i|we) count .+ for ${FILLER}${any}${END}`,
    `\\b(?:can|could) (?:i|we|you) (?:count|use) .+ ${AS} ${THE}${clear}`,
    // what is the snow prompt? how does it work?
    `\\b(?:whats|what is|explain) ${THE}(?:${name}(?: ${PROMPT})?|${any} ${PROMPT})(?: mean| about)?${TRAILING}`,
    `\\bwhat (?:does|do) ${THE}${clear} mean\\b`,
    `\\bhow (?:does|do) ${THE}${any} ${PROMPT} work\\b`,
  ];
  return [value, new RegExp(patterns.join('|'))];
});

// Asking for books, not for an explanation.
const WANTS_BOOKS = /\b(?:recs?|recommend\w*|suggest\w*|ideas)\b/;

// Takes one sentence, as prepared by `sentences` in chat.js.
export const festQuestion = (sentence) =>
  WANTS_BOOKS.test(sentence)
    ? null
    : (questions.find(([, pattern]) => pattern.test(sentence))?.[0] ?? null);
