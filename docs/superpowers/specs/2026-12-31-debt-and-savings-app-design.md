# Debt habit tracker: design

Dec 31, 2026 · @zoe

## Purpose

A free web app that helps people in the UK keep going while they pay off debt and build savings. It makes quiet days count and shows how far they have come.

**The belief behind it:** showing up matters more than a perfect record, so the app never punishes a missed day.

It is also a portfolio project, so a visitor should be able to see it working in one click.

**Success looks like**

- A new visitor adds a debt or savings goal and makes a first log in under a minute.
- A returning user logs a normal day in one tap.
- Someone reviewing the portfolio sees a full example without typing anything.
- Nobody is told what to do with their own debts.

**Not in the first version:** accounts, syncing, bank connections, reminders, live AI answers, community posts, payments, ads or non-UK content.

**It would be a failure if** it shamed people, hid urgent help, recommended a debt solution, or lost someone’s data without having warned them.

## Screens

The app has three tabs: Today, Plan and Stories. Stories opens the People like me screen. A Help button stays at the top of every screen.

The look is Design 5, The sticker sheet, which Zoe chose from [Debt and savings app: six designs](https://claude.ai/artifact/KXTHSUphJjuhrdpBnE5MqQ). Where a plain sketch below differs from it, Design 5 wins.

### First visit

1. One sentence on what the app does, with two buttons: **Add a debt or savings goal** and **Try with sample data**.
2. Adding a debt asks for a name and what is owed now. What they owed when they started paying is optional, so earlier progress can count.
3. Today opens straight away with their progress. A short note says the data stays on this device and suggests adding the app to the home screen.

Sample data is kept apart from real data. A banner shows it is on, with a button to leave.

### Today

```
 You've cleared £2,700
 £5,700 to go

 Credit card   ██████░░░░  £900 left
 Loan          ██░░░░░░░░  £4,800 left

 What did you do today?
 [ Made a payment   ]  [ Skipped a spend ]
 [ Checked my debts ]  [ Just a hard day ]

 18 days logged this month
```

- Skipped a spend and Just a hard day log in one tap. **Made a payment** asks which debt and how much, then moves that bar.
- Every log ends on a full closing screen with its sticker and **Undo**.
- **Just a hard day** replies kindly, says it counts, and points to Help.
- Tapping a debt opens its history, where people can edit it, update the balance or remove it.
- People can add or fix logs for earlier days, but not future ones.
- A cleared debt stays visible as cleared, and its amount still counts in the total.

Today also shows savings beside debts, and the log buttons include **Saved something**, which asks which goal and how much. It replaces Checked my debts, so there are still four.

The top of Today is a sheet for the month. Each logged day shows a sticker, and empty days are just numbers.

- There are four stickers to pick from, plus a fifth for ticking off a small step.
- If someone logs more than once in a day, the sheet shows the latest sticker and keeps every log.
- Today points at the next near target, such as £300 to reach £3,000 cleared. Targets are £100 apart if the debts started under £2,000, £500 apart under £10,000, and £1,000 apart above that.
- A hard day gets as good a closing screen as a payment.

### Plan

This tab is optional, and Today works fully without it. People can enter what they earn, what they spend, what goes to debt and what they want to save for.

- It shows what is left over: income minus living costs, debt payments and savings.
- If more goes out than comes in, it says by how much, without telling anyone what to cut.
- Each savings goal has a name, a target and an amount saved so far.
- Money taken back out of savings can be logged too, without any blame.
- Someone with savings goals and no debts can use the app, and the debt areas stay hidden.
- Planned amounts never change balances. Only logs and balance updates do.

### People like me

A list of stories, some made up and some based on posts, titled with the questions people ask. Everyone sees the same stories in the same order: UK first, then those that do not say, then the US and other countries. They can filter by topic and country, and the list opens 20 at a time.

```
 "Should I use my savings to clear my card?"
 Made-up example, or based on a post · Last checked [date]

 At a glance: income, debts, savings, goals, monthly costs

 What's going on
 Options, each with pros and cons
 Questions to ask yourself
 Free help

 [ Choose a small step for today ]
```

The button opens the same neutral list on every story: check a balance, read a statement, open a letter, or write down a question for a free adviser. The chosen step appears on Today with a tick box. Ticking it counts as a log, and an unticked step disappears quietly at the end of the day.

### Help

Urgent help comes first, then free debt advice, then gambling support. It links to Samaritans, StepChange, National Debtline and GamCare, and works without any data entered. Every number and link is checked on the organisation’s own site before launch.

### Settings

Save a backup, restore a backup, delete everything, and a plain-English privacy page.

## Rules that matter

### Money

- **Cleared** is the starting amount minus the current balance, added up across debts.
- A payment lowers the balance by the amount entered. Interest is not calculated.
- Because interest will make real balances drift, **Update balance** lets people match their statement. The app offers this for a debt not updated in 30 days.
- If total debt is higher than at the start, the app says so plainly and without red warnings or blame.
- A payment larger than the balance is questioned before it is saved.
- Amounts are stored in whole pence and shown in pounds.

If people don’t give an earlier amount, the starting amount is what they owe on the day they add the debt.

The current balance is the latest balance update minus any payments logged after it. Fixing an older payment therefore never overwrites a newer statement figure.

Removing a debt takes it out of the totals but keeps the days already logged. It asks first and offers Undo.

### Days

- A day counts once, however many things are logged.
- The count is for the current calendar month, using the device’s date. There is no streak and no message about missed days.

### Data and privacy

- Debts, logs and steps are saved only in the browser on that device. They are never sent to a server.
- There is no analytics or advertising tracking. The hosting company may still keep standard visit records, and the privacy page says so.
- Browsers can clear saved data, so the app suggests a backup after the first week and then monthly.
- A backup is a file the person keeps. It is readable by anyone who opens it, and the app says so before saving.
- Restoring a backup replaces what is there, after a clear confirmation. A damaged file changes nothing.
- If saving fails, the app says so and never pretends the log worked.

### Staying clear of regulated advice

The FCA treats steering a particular person towards a way of clearing their debts as [likely debt counselling](https://handbook.fca.org.uk/handbook/perg17/perg17s7). Neutral information is usually not. So the app will:

- never match a story to someone’s own debts
- never say which debt to pay first, or how much to cut spending
- present every option with both pros and cons, and no recommended one
- link out to free advisers for personal questions

This is a reading of the guidance, not legal advice. Confirm it with the FCA or a solicitor before public launch.

### Stories

- The questions come from the posts Zoe collected, reworded so no title is copied. In the first 15, the situations, numbers and options are original and labelled as examples. No usernames or post text are used.
- AI may help draft them. Nothing appears in the app until it has been read, checked against UK sources and marked ready.
- Each story shows when it was last checked. “Checked by an adviser” appears only if that really happened.
- A story involving gambling or crisis shows specialist support at the top.

- From 31 December 2026, at Zoe's request, stories after the first 15 are reworded, rounded summaries of single posts. Each one is labelled, and `npm run check:stories` looks for copied wording and usernames.
- Every story has the same sections: country, household, work, income, debts, savings, goals, monthly costs, situation, options and questions.
- Stories hold money facts and decisions only, with no feelings or health details. Topics are Paying off, Saving, Income and spending, Behind on payments, and Family.

**The first 15**

1. I got a bonus. Which debt do I put it on?
2. What if I just stop paying my cards?
3. Can I save while I’m in debt?
4. We clear the cards, then fill them up again
5. All my debt is at 0%. What happens when it ends?
6. I’ve paid off a third. How long will the rest take?
7. I’m behind on rent and my cards are full. What comes first?
8. I’m on maternity pay and in debt. Where do I start?
9. My partner isn’t paying off their debt
10. My mum opened an account in my name. What can I do?
11. I gambled it, and now I owe it. What are my options?
12. I earn well. Why am I always broke?
13. Should I settle for less than I owe?
14. How do we cut back before having a baby?
15. I spent all my savings. How do I start again?

## Approaches

Zoe chose the web app that saves on the phone.

| Approach | Good | Trade-off | Decision |
| --- | --- | --- | --- |
| Web app that saves on the phone | No sign-up, no debt details to hold, easy to try | No syncing, and browsers can clear data | Chosen |
| Web app with accounts | Data follows people, shows more full-stack skill | Holding strangers’ debt details | Not now |
| App store app | Best reminders, feels like a habit tracker | Memberships, store review, harder to try | Not now |

## How it gets built

- Next.js and TypeScript, published as a static site with no server or database.
- Saved in the browser’s built-in database, with a version number so later updates can carry old data forward.
- Installable to the home screen, and usable offline after the first visit. A story opens offline once it has been opened with a connection.
- Stories are files in the project. Only those marked ready are included when the app is built.
- Designed for phones first, and usable on a computer.
- Text contrast of at least 4.5:1, touch targets of about 44 pixels, full keyboard use, and never colour alone to show meaning.
- A `.gitignore` that covers `*.env` and the two research files, and a `CLAUDE.md` updated with each change.

**What gets tested:** the money sums, day counting around midnight and month ends, undo, backup and restore, damaged backup files, failed saves, draft stories staying hidden, and the main journeys on phone-sized screens.

**Left to the builder:** folder layout, small libraries, hosting provider and exact wording, within the rules above.

## Still open

Neither of these stops the build from starting.

- **Will a debt adviser check the stories?** Recommended before public launch, because a wrong story could hurt someone. No rule requiring it for neutral information has been found.
- **What will it be called?** The build uses a placeholder name kept in one place, so it is easy to change.

## Claude’s calls to check

These were not discussed, or changed since the sketches.

- The app no longer compares what each payoff choice would cost, because personal comparisons sit closer to regulated advice.
- Interest is not calculated. People update balances from their statements instead.
- Reminders wait for a second version, because sending them needs a server.
- There are no usage statistics, so success is judged from feedback and testing.
- The 15 story titles reword questions from the collected posts, and can be swapped.
