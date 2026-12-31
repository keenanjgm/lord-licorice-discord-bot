// How much he talks in chat. Each server can change these with /limits.
// Commands are not affected.
export const LIMITS = {
  chat: {
    description: 'Whether he answers in chat at all',
    normal: true,
    show: (on) => `Answers in chat: **${on ? 'on' : 'off'}**`,
  },
  'same-prompt': {
    description: 'Minutes before he explains the same prompt again in a channel',
    normal: 30,
    max: 1440,
    show: (minutes) => `Same Candy Fest prompt: every **${minutes} min** in each channel`,
  },
  tracker: {
    description: 'Minutes before he explains the reading tracker again in a channel',
    normal: 5,
    max: 1440,
    show: (minutes) => `Reading tracker: every **${minutes} min** in each channel`,
  },
  'per-minute': {
    description: 'Most answers and comebacks one person gets in 1 minute',
    normal: 3,
    max: 10,
    show: (answers) => `One person: at most **${answers}** in 1 minute`,
  },
  'per-3-minutes': {
    description: 'Most answers and comebacks one person gets in 3 minutes',
    normal: 5,
    max: 30,
    show: (answers) => `One person: at most **${answers}** in 3 minutes`,
  },
};

export const normalLimits = Object.fromEntries(
  Object.entries(LIMITS).map(([name, { normal }]) => [name, normal]),
);

export const showLimits = (limits) =>
  Object.entries(LIMITS)
    .map(([name, { show }]) => `- ${show(limits[name])}`)
    .join('\n');
