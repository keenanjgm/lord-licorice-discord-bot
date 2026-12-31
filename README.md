# Lord Licorice 🖤🍬

<img src="assets/lord-licorice.jpg" alt="Lord Licorice" width="420">

The villain of Candy Land has moved into your Discord server. He mocks foolish questions, explains
the Candy Fest reading challenge, and would honestly prefer that you didn't read at all.

- [What he does](#what-he-does)
- [Add him to your server](#add-him-to-your-server)
- [Choose who can use him](#choose-who-can-use-him)
- [His limits](#his-limits)
- [If something goes wrong](#if-something-goes-wrong)

## What he does

| | What he does | Quick command | Who can use it at first | How to use it |
| --- | --- | --- | --- | --- |
| 💬 | Answers questions in chat | "What counts as...?" | Everyone | [See below](#-ask-him-a-question) |
| 🎄 | Explains a Candy Fest prompt | `/fest` | Everyone | [See below](#-fest-explain-a-prompt) |
| 📖 | Explains the reading tracker | `/tracker` | Everyone | [See below](#-tracker-explain-the-reading-tracker) |
| 🍭 | Mocks a silly question | **Apps > Echo Stupid Question** | Everyone | [See below](#-mock-a-silly-question) |
| 😡 | Claps back when insulted | Reply "bad bot" | Everyone | [See below](#-insult-him-if-you-dare) |
| 📢 | Says what you tell him to | `/echo` | Server managers | [See below](#-echo-put-words-in-his-mouth) |
| 📜 | Posts a longer announcement | `/embed` | Server managers | [See below](#-embed-post-an-announcement) |
| 🤐 | Talks more or less | `/limits` | Server managers | [See below](#-limits-choose-how-much-he-talks) |

He never sends anyone a notification, even if his message has an @ in it.

### 💬 Ask him a question

Type your question in the chat like you normally would. No command needed. He can explain:

- **The reading tracker:** "How do I use the reading tracker?"
- **Any Candy Fest prompt:** "What counts as a winter sport?" or "Does Happy Place count for snow?"

He explains what the prompt means. Whether your book counts is up to you.

He leaves normal book talk alone, and stays out of it when people reply to each other. If he misses
your question, use `/fest` or `/tracker`.

### 🎄 `/fest`: explain a prompt

```
/fest prompt: Winter Sport
```

1. Type `/fest` and choose it from the list that pops up.
2. Pick one of the 16 prompts, and press Enter.

Only you will see his answer. If a mod does it, everyone in the channel will. (A mod is anyone
allowed to **Manage Messages** or **Manage Server**.)

### 📖 `/tracker`: explain the reading tracker

Type `/tracker` and press Enter, and he explains it step by step. Just like `/fest`, only you will
see it, unless you're a mod.

### 🍭 Mock a silly question

1. Right-click the message. On a phone, press and hold it.
2. Choose **Apps**, then **Echo Stupid Question**.

He repeats the message for everyone to see, with one of his 53 insults. Nobody in the channel can
see that it was you.

### 😡 Insult him, if you dare

Reply to one of his messages with "bad bot", or @ him and say it. He will have something to say back.

### 📢 `/echo`: put words in his mouth

```
/echo message: I am watching you. channel: #general
```

Type `/echo` and your message, and he says it word for word. To start a new line, type `\n`. Nobody
in the channel can see that it was you.

### 📜 `/embed`: post an announcement

```
/embed channel: #announcements
```

Type `/embed` and press Enter. A box opens where you can write a longer message, with a title if you
like. He posts it in a red frame. Nobody in the channel can see that it was you.

**Posting somewhere else:** the **channel** part is optional for both `/echo` and `/embed`. Leave it
out, and he posts in the channel you're in.

### 🤐 `/limits`: choose how much he talks

Each server can choose how often he answers in chat.

| Type this | What it does |
| --- | --- |
| `/limits show` | Shows your server's limits |
| `/limits set` | Changes one or more of them |
| `/limits reset` | Goes back to the normal limits |

For example, this lets him explain the same prompt again after 10 minutes:

```
/limits set same-prompt: 10
```

And this stops him answering in chat, so people can only use his commands:

```
/limits set chat: False
```

Only you will see his reply. The [table below](#his-limits) lists everything you can change.

## Add him to your server

You need to own the server, or be allowed to **Manage Server**.

1. **[Add Lord Licorice to your server](https://discord.com/oauth2/authorize?client_id=1587931732194103488&scope=bot+applications.commands&permissions=274877991936)**,
   then choose the server and click **Authorize**.
2. Discord lists what he is asking to do. Leave everything ticked, because he needs all five:

   | Permission | What it's for |
   | --- | --- |
   | View Channels | To see questions |
   | Send Messages | To answer them |
   | Send Messages in Threads | To answer in threads |
   | Embed Links | For his red boxes |
   | Read Message History | To reply to someone's question |

3. That's it! For a private channel, also add him to it: right-click the channel, then choose
   **Edit Channel > Permissions**.

He doesn't need Administrator. Do not give a villain Administrator.

## Choose who can use him

At first, everyone can mock a question or use `/fest`. Only people who can **Manage Server** can use
`/echo`, `/embed` and `/limits`.

We suggest a special role, so that only people you trust can speak through him:

1. In **Server Settings > Roles**, make a role, such as **Licorice Court**. Leave its permissions as
   they are.
2. Give the role to people you trust.
3. On a computer, open **Server Settings > Integrations > Lord Licorice**.
4. Click **Echo Stupid Question**. Turn it off for **@everyone**, and add your new role.
5. Do the same for `/echo` and `/embed`.

`/fest` and `/tracker` are harmless, so leave them on for everyone. Leave `/limits` as it is.

**To keep him out of a channel**, open **Edit Channel > Permissions**, add him, and turn off
**View Channel**. `/fest` and `/tracker` will still work there.

## His limits

Even villains need rest.

These are his normal limits in chat. Server managers can change them with
[`/limits set`](#-limits-choose-how-much-he-talks):

| | Normal limit | Name in `/limits set` |
| --- | --- | --- |
| Answering in chat at all | On | `chat` |
| Explaining the same prompt again | After 30 minutes in each channel | `same-prompt` |
| Explaining the reading tracker again | After 5 minutes in each channel | `tracker` |
| Answers and comebacks for one person | 3 in 1 minute | `per-minute` |
| | 5 in 3 minutes | `per-3-minutes` |

When he has said enough in chat, he goes quiet. `/fest` and `/tracker` always work.

These can't be changed:

| | Limit |
| --- | --- |
| Mocking a question | About once every 10 seconds per person |
| `/echo` | 2,000 characters |
| `/embed` | 4,000 characters, plus 256 for the title |

## If something goes wrong

**He didn't answer my question**

- He may have just explained it. Scroll up, or use `/fest` or `/tracker`.
- He ignores replies to other people. Ask in a new message.
- A server manager may have turned off his chat answers. They can check with `/limits show`.
- He doesn't notice edited messages. Send it again.
- Check that he has all [five permissions](#add-him-to-your-server) in that channel.

**His commands are there, but he isn't in the member list**

- Only his commands were added. Add him again with [this link](#add-him-to-your-server). You don't
  need to remove anything first.

**I can't see his commands**

- Restart Discord.
- Ask a server manager whether you're allowed to use them. You also need the
  **Use Application Commands** permission.

**He says the gates are barred to him**

- He isn't allowed to post in that channel. Give him **View Channel**, **Send Messages** and
  **Embed Links** there.

**He looks offline**

- Give him a few minutes. His commands should still work.

## The small print

To spot questions, he reads new messages in every channel he can see. He doesn't save them. He does
remember what your server chose with `/limits`. When someone mocks a question or uses `/echo` or
`/embed`, a private log keeps their name for up to 7 days, in case of misuse.

See the [privacy policy](PRIVACY.md), [terms](TERMS.md) and [security policy](SECURITY.md).

Want to change him or run your own copy? See [DEVELOPMENT.md](DEVELOPMENT.md).
