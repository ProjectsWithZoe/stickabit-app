# Stories

One file per story, all with the same sections in the same order. Copy `../story-template.json` to start one. Name it with its order and slug, such as `16-savings-on-a-degree.json`.

## Sections

| Section | What goes in |
| --- | --- |
| `slug`, `order` | A short name for the web address, and its place in the list. Both must be unique. |
| `status` | `draft` until a person has approved it and it has a source, then `ready`. Only ready stories go in the public site. |
| `basis` | `made-up` or `post`. The page tells readers which. |
| `country` | `UK`, `US`, `other`, or `null` if the post does not say. |
| `question` | A new question in plain words, never the post's title. |
| `topics` | One or more of `paying-off`, `saving`, `spending`, `behind`, `family`. |
| `snapshot.currency` | `GBP`, `USD` or `other`. |
| `snapshot.household`, `snapshot.work` | A general description, such as "Couple with children" or "Full-time". No employer. |
| `snapshot.income` | `amount`, `period` (`month` or `year`) and `tax` (`before`, `after` or `unknown`). |
| `snapshot.debts` | `type`, `amount`, `ratePercent` and `monthlyPayment` for each. |
| `snapshot.savings` | One amount. `0` means the post says there are none. |
| `snapshot.goals` | `name`, `amount` and `by` for each. |
| `snapshot.outgoings` | `name` and `monthly` for each regular cost. |
| `situation` | Two or three sentences. Made-up stories start with "Example: ". |
| `options` | Two to four choices, each with a fair `good` and `but`. |
| `ask` | Money questions the reader can answer for themselves. |
| `support` | `gambling` when there is a gambling loss. |
| `sources` | One or two official or charity pages that back up facts in the options. A ready story needs at least one. |
| `lastChecked`, `adviserChecked` | `lastChecked` is the day the story was approved and its sources were read. `adviserChecked` stays `false` unless a qualified adviser has checked it. |

Use `null` or `[]` when the post does not say. Never guess, and never work out a figure the post did not give.

## Rules

- **Money facts and decisions only.** No feelings, mood or health in any section.
- **Privacy.** Use new words. No usernames, titles, quotes, links, dates, places, employers or unusual details. Round money to two significant figures.
- **Neutral.** Never say which option to pick, which debt to pay first or what to cut.
- **Facts need a source.** Without one, leave the claim out. Rules differ between countries, so keep options for other countries general.
- **Say where a source applies.** If it covers a different country from the story, or the story has none, end the title with the country, such as "(US)". Name the state when it covers one state, such as "(Minnesota)".
- **Read the page first.** Open it and check it covers the point. If it says something different from the story, leave the story a draft and ask.
- **Never commit the exports.** Files named `r-*-posts-only-*` are ignored by git. Keep that name pattern.

## Adding posts from Reddit

1. Put the export, Markdown or JSON, in the `finance-app` folder, beside `sticker-sheet`.
2. Ask Claude: "Turn the new posts into stories, following content/stories/README.md."
3. Posts about debt, saving or money planning are included. Other posts are left out, and repeats become one story. Comments, if there are any, only show which options people raise. They are never quoted or used as facts.
4. Run `npm run check:stories`. It names the file and section to fix, and looks for usernames and runs of eight copied words.
5. Read each draft yourself. The check cannot tell whether an option is fair or true.

## Where things stand

Zoe approved all 258 stories on 31 December 2026. 236 are ready. These 22 are approved but still drafts:

- No page found that covers the main point: 35, 37, 72, 78, 91, 101, 107, 132, 138, 148, 153, 173, 180, 185, 192, 225, 248, 252, 256, 257, 258.
- The source says something different: 152. The IRS says gift cards from an employer are taxable, and the story says tax "may" be due.

No adviser has checked any story.
