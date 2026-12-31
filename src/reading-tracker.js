// Answers questions about the reading tracker in chat.
import { LICORICE_RED } from './discord.js';
import { pick, trackerGreetings } from './lines.js';

// Only questions about how it works. "What reading tracker do you use?" is just conversation.
const IT = '(?:(?:the|this|that|our|my) )?reading tracker\\b';
const QUESTION = new RegExp(
  [
    `\\bhow (?:do|does|can|should|would|are|am) (?:i|we|you|u|people|someone|anyone|one) (?:supposed to |meant to )?(?:use|using|do|fill out|fill in|filling out|work|start|play) ${IT}`,
    `\\bhow to (?:use|do|fill out|fill in|work|start) ${IT}`,
    `\\bhow (?:does|do|is) ${IT} (?:work|supposed to work|meant to work)`,
    `\\bhow ${IT} works`,
    `\\b(?:whats|what is) (?:the|this|that) reading tracker(?: for| about)?(?: (?:again|exactly|thing|please|pls|lol))*$`,
    `\\bwhat (?:do|am|are|should) (?:i|we) (?:supposed to )?do with ${IT}`,
    `\\bexplain (?:to me |me |how to use |how )?${IT}`,
    `\\b(?:dont|do not|didnt) (?:really |quite |fully )?(?:understand|get) ${IT}(?: at all| thing)?$`,
    `\\b(?:does|do|can|could) (?:anyone|anybody|someone|somebody|you) (?:understand|get) (?:the|this|that) reading tracker$`,
    `\\bconfused (?:by|about|on|with) ${IT}`,
    `\\bhelp (?:me |us )?(?:with|using|understand|understanding) ${IT}`,
    `\\b(?:instructions|directions|steps|rules) (?:for|to|on) (?:use |using )?${IT}`,
    `\\breading tracker (?:help|instructions|directions|steps|rules|explanation)$`,
  ].join('|'),
);

const PORTRAIT =
  'https://raw.githubusercontent.com/keenanjgm/lord-licorice-discord-bot/main/assets/lord-licorice.jpg';

const STEPS = `*Written by yours truly, **Lord Licorice.***
🖤🍬🍦🥜🍭

📖 __**Step 1:**__ Read any book for any prompt.

🍬 __**Step 2:**__ Place that book in the **"1"** spot, since it was your first book. Replace **"PROMPT"** with the prompt you read the book for. Yes, you can change the prompt later on.

📚 __**Step 3:**__ Read another book.

🍭 __**Step 4:**__ Place that book and prompt in the **"2"** spot.

🔁 __**Step 5:**__ Repeat steps 1-4 until you have read **16 books**.

🖤 Personally, I prefer you don't read at all. The more you read, the closer you get to stopping me. So just... *don't read.*`;

// Takes one sentence, as prepared by `sentences` in chat.js.
export const asksAboutTracker = (sentence) => QUESTION.test(sentence);

export const trackerReply = () => ({
  content: `**${pick(trackerGreetings)}**`,
  embeds: [
    {
      color: LICORICE_RED,
      title: 'How to Use the Reading Tracker',
      description: STEPS,
      image: { url: PORTRAIT },
      footer: { text: 'Hope this helps! xx' },
    },
  ],
});
