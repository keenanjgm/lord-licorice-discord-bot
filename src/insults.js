// Notices when someone is rude to him, so that he can be offended.
// Only used for messages addressed to him, but still careful: "that book was stupid" and
// "I feel so dumb" are not about him.
import { comebacks, pick } from './lines.js';

const RUDE =
  '(?:bad|dumb|dumbass|stupid|useless|worthless|terrible|horrible|awful|trash|garbage|rubbish|lame|annoying|rude|ugly|idiot|idiotic|moron|pathetic|worst|evil|broken|boring|cringe|gross|loser|clown|jerk|asshole|ass|dick|bitch|liar|fraud|joke|silly|weak|weird|wrong|crazy|trippin|tripping|dense|clueless|insufferable|unhelpful|unfunny|ridiculous|obnoxious)';
const HIM = '(?:bot|robot|clanker|machine|licorice|candy|villain|man|dude|sir|boy|guy)';
const YOU =
  '(?:you|u|ur|youre|your|hes|he|this (?:bot|robot|guy|dude|man|thing)|the bot|bot|lord licorice|licorice)';
const FILLER =
  '(?:(?:are|r|is|so|such|a|an|the|really|just|kinda|very|being|literally|actually|absolute|absolutely|total|totally|freaking|fucking|fuckin|damn|little|big|old) )*';
const NOT = '(?<!\\b(?:not|isnt|arent|aint|never|no) (?:a |an |the |such |that |so )*)';

const INSULTS = new RegExp(
  [
    `${NOT}\\b(?:${RUDE}|mean)(?: ass)?(?: little| old)? ${HIM}\\b`, // bad bot
    `\\b${YOU} ${FILLER}${RUDE}\\b`, // you are so useless
    `\\b(?:youre|ur|hes|are you|you are|he is|being) (?:so |such |really |very |kinda |just )*mean$`,
    `^(?:(?:wow|omg|ok|okay|lol|ew|ugh|um|excuse me|so|thats|that was|how|very|kinda|really|just|a|bit|little) )*(?:${RUDE}|mean)(?: (?:lol|lmao|omg|wow|smh|af|much))*$`, // wow, rude
    `(?<!\\b(?:dont|didnt|not|never) )\\b(?:hate|despise|loathe|dislike|cant stand|sick of) (?:you|u|him|this (?:bot|guy|thing)|lord licorice)\\b`,
    `\\b(?:you|u|he|this bot) (?:really |kinda |just )?(?:sucks?|stinks?)\\b`,
    `\\b(?:shut (?:up|it)|stfu|gtfo|(?:fuck|screw|damn) (?:you|u|off|this bot)|piss off|buzz off|get lost|go away|go to hell|bite me|(?:nobody|no one|who) asked)\\b`,
    `\\b(?:unplug|delete|kick|ban|fire|uninstall) (?:you|him|this (?:bot|guy|thing)|the bot)\\b`,
    `^bo{2,}\\b`,
  ].join('|'),
);

// Takes one sentence, as prepared by `sentences` in chat.js.
export const isInsult = (sentence) => INSULTS.test(sentence);

export const comeback = () => ({ content: `**${pick(comebacks)}**` });
