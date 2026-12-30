// Everything Lord Licorice says lives here.

export const proclamations = [
  'Hear ye! A question so foolish it soured my licorice!',
  'Silence in Licorice Castle! Someone has asked... THIS.',
  'Even the gumdrops are smarter than this.',
  'My licorice bats flew in circles upon hearing it.',
  'Lose a turn. Lose several, in fact.',
  'Go back to the start of the board, and think about what you have asked.',
  'I have been stuck in the Molasses Swamp with sharper minds.',
  'King Kandy himself would banish you for this one.',
  'Deliciously, bitterly, magnificently stupid.',
  'Not even Princess Frostine could put a sweet coating on this.',
  'I shall have this carved into the castle walls, as a warning.',
  'Mwah-ha-ha! And they call ME the villain of Candy Land!',
];

export const replies = {
  echoed: (channel) => `It is done. My voice thunders through ${channel}.`,
  nothingToEcho: 'There are no words here to mock! Bring me a message with text.',
  ownMessage: 'You dare suggest that LORD LICORICE asks stupid questions?!',
  cannotSpeakHere: 'You have no voice in this channel, so you shall not borrow mine.',
  userCannotSend: (channel) => `You have no voice in ${channel}, so you shall not borrow mine.`,
  botCannotSend: (channel) =>
    `The gates of ${channel} are barred to me! Grant me View Channel and Send Messages there.`,
  cooldown: (seconds) => `Patience, peasant! My next proclamation awaits you in ${seconds}s.`,
  error: 'Curses! Something has gumdropped up the works. Try again.',
};

export function randomProclamation() {
  return proclamations[Math.floor(Math.random() * proclamations.length)];
}
