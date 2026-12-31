# Debt and Savings App Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a free UK web app where people log one small thing a day while they pay off debt and build savings, in the sticker sheet design.

**Architecture:** A static Next.js site with no server. All personal data is one versioned `AppData` record in the browser's IndexedDB, changed only through pure functions in `src/domain`. Screens read it through one React hook. Stories are JSON files read at build time, and only those marked ready are included.

**Tech Stack:** Node 22, Next.js 16.5 (App Router, `output: 'export'`), React 19.3, TypeScript, CSS Modules, idb 8, zod 4, Vitest 5 with jsdom and fake-indexeddb, Testing Library, Playwright 1.66 with axe.

**Spec:** https://claude.ai/artifact/G1T97NJDPkktBrJSq2PK9f (export it to `docs/superpowers/specs/2026-12-31-debt-and-savings-app-design.md` in Task 1)

**Look:** row "Design 5: The sticker sheet" on https://claude.ai/artifact/KXTHSUphJjuhrdpBnE5MqQ. Exact markup and values are in `designs/designs-4-to-6-source.py`, section 5.

**Status:** waiting for Zoe to approve the spec. No code before that.

## Global Constraints

- No accounts, analytics, ads, bank connections, reminders or live AI. Personal data never leaves the device. No third-party requests at runtime, so fonts come from `next/font/google`, which downloads them at build time.
- UK only: pounds, British spelling. Amounts are integer pence, shown as `£2,700`, or `£12.50` when pence are not zero.
- Interest is never calculated. The app never says which debt to pay first or how much to cut.
- Stories are the same for everybody, in the same order. Never match one to a person's data. Every option has a good and a but, and none is recommended or styled to stand out.
- No streaks, no message about missed days, no red warnings, no blame.
- A Help button is at the top of every screen, closing screens included.
- Text contrast at least 4.5:1, touch targets at least 44px, text at least 13px, full keyboard use, visible focus, meaning never carried by colour alone, motion off under `prefers-reduced-motion`.
- `.gitignore` covers `*.env`, `.env*` and `r-*-posts-only-*.md`. The post files are never copied into the repository, and no username or post title appears anywhere in it.
- `CLAUDE.md` is updated in the same commit as any change it describes.
- The app name lives only in `src/config.ts` as `APP_NAME = 'Sticker Sheet'` (placeholder).
- Tokens: paper `#F5F0E7`, paper2 `#EFE6D8`, ink `#1B1813`, muted `#645B53`, pink `#D3036A`, lime `#CAE649`, sky `#8FD3F4`, blush `#FFC3DC`, white `#FEFDFB`. Headings Bowlby One SC 400, body Sofia Sans 400/600/700/800. Raised cards: 6px white border, 18px radius, `5px 6px 0` ink shadow, at most 1.5 degrees of tilt.

## Review Focus

1. The app is open in two tabs and both log. Both logs must survive. (Task 3)
2. The app stays open past midnight. The next log belongs to the new day. (Task 5)
3. Someone types `1,200.50`, `£50`, `50p`, `-5` or `1.234`. The first two save, and the rest explain what to type. (Tasks 2 and 4)
4. The browser refuses storage, as in some private windows or a full disk. The app says it could not save and shows no sticker. (Tasks 3, 5 and 6)
5. A payment is backdated to before the last balance update. The newer balance does not change. (Task 2)

## File Structure

| Path | Responsibility |
|---|---|
| `src/config.ts` | App name and help contacts |
| `src/domain/types.ts` | `AppData` and its zod schema |
| `src/domain/money.ts`, `days.ts` | Parsing and showing pounds; device-date keys and month grids |
| `src/domain/totals.ts`, `actions.ts` | Pure calculations; pure changes to `AppData` |
| `src/data/store.ts`, `useAppData.ts`, `sample.ts`, `backup.ts` | IndexedDB, React hook, sample data, backup files |
| `src/ui/` | Sticker, Card, Button, Dialog, Progress, Nav, Header, each with a CSS module |
| `src/features/{welcome,today,plan,stories,help,settings}/` | One folder per screen |
| `src/app/` | Thin routes: `/`, `/plan`, `/stories`, `/stories/[slug]`, `/help`, `/settings`, `/privacy` |
| `content/stories/*.json`, `src/content/stories.ts` | Stories; loader and schema |
| `public/sw.js`, `src/app/manifest.ts` | Offline use and installing |
| `e2e/` | Phone-sized journeys |

---

### Task 1: Project shell in the sticker look

**Files:** Create the Next.js project, `.gitignore`, `CLAUDE.md`, `README.md`, `next.config.ts`, `src/config.ts`, `src/app/layout.tsx`, `src/app/globals.css`, `src/ui/*`, one placeholder page per route. Test: `src/ui/ui.test.tsx`, `e2e/shell.spec.ts`.

**Interfaces, produces:**
- `type StickerKind = 'pay' | 'save' | 'skip' | 'hard' | 'step'`
- `<Sticker kind size label? tilt? />`, `<Card tone tilt?>` with tone `'lime' | 'ink' | 'pink' | 'white' | 'sky' | 'blush'`, `<Button variant="primary" | "ghost">`, `<Progress value max label />`, `<Dialog open title onClose>`, `<ScreenHeader title back? />` (renders Help)
- npm scripts `dev`, `build`, `test`, `e2e`, `typecheck`, `lint`

- [ ] **Step 1:** Scaffold with TypeScript and App Router, set `output: 'export'`, write `.gitignore` before the first `git add`, export the spec into `docs/superpowers/specs/`, and copy this plan into `docs/superpowers/plans/`.
- [ ] **Step 2: Failing tests**

```tsx
test('a sticker with a label is announced', () => {
  render(<Sticker kind="hard" size={42} label="Day 5, just a hard day" />);
  expect(screen.getByRole('img', { name: 'Day 5, just a hard day' })).toBeVisible();
});
test('progress says its values', () => {
  render(<Progress value={270000} max={300000} label="£2,700 of £3,000 cleared" />);
  expect(screen.getByRole('progressbar', { name: '£2,700 of £3,000 cleared' })).toHaveAttribute('aria-valuenow', '270000');
});
```

`e2e/shell.spec.ts`: at 390x844, every route shows a Help link, the three-tab nav marks the current tab with `aria-current="page"`, and axe finds no violations.

- [ ] **Step 3:** Run `npm test && npm run e2e`. Expected: FAIL, components missing.
- [ ] **Step 4:** Build the components from section 5 of the design source. The fifth sticker, `step`, is a white tick sticker. Tilt is decorative and removed under `prefers-reduced-motion`.
- [ ] **Step 5:** Run `npm test && npm run e2e && npm run build`. Expected: PASS, and `out/` exists.
- [ ] **Step 6:** Commit `add app shell in sticker sheet look`.

### Task 2: Money, days and totals

**Files:** Create `src/domain/{types,money,days,totals,actions}.ts`. Test: one `.test.ts` beside each.

**Interfaces, produces:**

```ts
type DayKey = string; // YYYY-MM-DD, device date
type Debt = { id: string; name: string; startPence: number; owedPence: number; createdOn: DayKey; createdAt: number; removed: boolean };
type Goal = { id: string; name: string; targetPence: number; startSavedPence: number; removed: boolean };
type Log = { id: string; kind: StickerKind; on: DayKey; at: number; debtId?: string; goalId?: string; pence?: number };
type BalanceUpdate = { id: string; debtId: string; pence: number; on: DayKey; at: number };
type Withdrawal = { id: string; goalId: string; pence: number; on: DayKey; at: number };
type PlanLine = { id: string; group: 'living' | 'debt' | 'saving'; label: string; pence: number };
type AppData = { version: 1; debts: Debt[]; goals: Goal[]; logs: Log[]; updates: BalanceUpdate[]; withdrawals: Withdrawal[];
  plan: { incomePence: number; lines: PlanLine[] } | null; step: { id: string; on: DayKey; done: boolean } | null; lastBackupOn: DayKey | null };

parsePounds(text: string): { ok: true; pence: number } | { ok: false; reason: 'empty' | 'format' | 'negative' }
showPounds(pence: number): string
dayKey(date: Date): DayKey
monthGrid(today: DayKey): DayKey[]
debtBalance(data: AppData, debtId: string): number
clearedTotal(data: AppData): number
goalSaved(data: AppData, goalId: string): number
nextMark(data: AppData): { target: number; toGo: number } | null
daysLogged(data: AppData, today: DayKey): number
stickerFor(data: AppData, day: DayKey): StickerKind | null
leftOver(data: AppData): number
staleDebts(data: AppData, today: DayKey): Debt[]
```

`actions.ts` exports pure functions that take `AppData` first and return a new one: `addDebt`, `editDebt`, `removeDebt`, `restoreDebt`, `addGoal`, `editGoal`, `removeGoal`, `restoreGoal`, `addLog`, `removeLog`, `updateBalance`, `withdraw`, `setPlan`, `chooseStep`, `tickStep`. `addLog` and `withdraw` throw `FutureDayError` when `on` is after today.

- [ ] **Step 1: Failing tests.** Use a fixture `twoDebts`: card start £2,400, owed £900; loan start £6,000, owed £4,800; rainy day goal £640 of £1,000.

```ts
expect(parsePounds('1,200.50')).toEqual({ ok: true, pence: 120050 });
expect(parsePounds('£50')).toEqual({ ok: true, pence: 5000 });
expect(parsePounds('-5')).toEqual({ ok: false, reason: 'negative' });
for (const t of ['50p', '1.234', 'abc']) expect(parsePounds(t)).toEqual({ ok: false, reason: 'format' });
expect(showPounds(270000)).toBe('£2,700');
expect(showPounds(1250)).toBe('£12.50');

expect(clearedTotal(twoDebts)).toBe(270000);
expect(nextMark(twoDebts)).toEqual({ target: 300000, toGo: 30000 });

// a payment dated before the latest balance update leaves the balance alone
const updated = updateBalance(twoDebts, { debtId: 'card', pence: 80000, on: '2026-12-20', at: 2 });
const late = addLog(updated, { kind: 'pay', debtId: 'card', pence: 5000, on: '2026-12-10', at: 3 }, '2026-12-24');
expect(debtBalance(late, 'card')).toBe(80000);
// one dated after it counts
const newer = addLog(updated, { kind: 'pay', debtId: 'card', pence: 5000, on: '2026-12-21', at: 3 }, '2026-12-24');
expect(debtBalance(newer, 'card')).toBe(75000);
```

Also test, one each: two logs on one day count as one day and show the later sticker; 31 December logs do not count in January; `monthGrid('2028-02-10')` has 29 days; a day at 23:59 and at 00:00 give different keys; a removed debt leaves the totals but its logs still count days; a cleared debt stays in the total; `nextMark` steps by £100, £500 and £1,000 for starting totals of £1,999, £9,999 and £10,000, never passes the starting total, and is `null` with no debts, when all is cleared, or when `clearedTotal` is negative; `leftOver` can be negative; `staleDebts` returns a debt on day 30 after its last update, not day 29; ticking a step adds a `step` log and `removeLog` unticks it.

- [ ] **Step 2:** Run `npx vitest run src/domain`. Expected: FAIL, modules missing.
- [ ] **Step 3:** Implement. Balance is the latest update by `(on, at)`, or `owedPence` at `(createdOn, createdAt)` if none, minus payments ordered after it.
- [ ] **Step 4:** Run it again. Expected: PASS.
- [ ] **Step 5:** Commit `add money, day and total rules`.

### Task 3: Saving on the device

**Files:** Create `src/data/{store,useAppData,sample}.ts`. Test: `src/data/store.test.ts`, `useAppData.test.tsx`.

**Interfaces:**
- Consumes: `AppData`, its zod schema, `actions.ts`.
- Produces: `loadData(space: 'real' | 'sample'): Promise<AppData>`, `changeData(space, fn: (d: AppData) => AppData): Promise<AppData>`, `replaceData(space, data): Promise<void>`, `clearData(space): Promise<void>`, `SaveError`; `useAppData(): { status: 'loading' | 'ready' | 'unavailable'; data: AppData; space; change(fn): Promise<boolean>; enterSample(); leaveSample(); today: DayKey }`

- [ ] **Step 1: Failing tests:** data survives a reload; two `changeData` calls started together keep both logs; a failing write rejects with `SaveError` and leaves the old data; `change` returns `false` on failure; sample changes never alter the real space, and leaving sample data shows the real data again; a change in one tab reaches a hook in another.
- [ ] **Step 2:** Run `npx vitest run src/data`. Expected: FAIL.
- [ ] **Step 3:** Implement. `changeData` reads and writes inside one `readwrite` transaction, and tabs announce changes over `BroadcastChannel`. Sample data is the set of figures in the design: £2,700 cleared, £5,700 to go, 18 days logged. Its dates are worked out from today, so on early days of a month it shows as many as fit.
- [ ] **Step 4:** Run it again. Expected: PASS. Commit `save app data on the device`.

### Task 4: First visit

**Files:** Create `src/features/welcome/*`, `src/ui/MoneyField.tsx`; modify `src/app/page.tsx`. Test: `welcome.test.tsx`, `e2e/first-visit.spec.ts`.

**Interfaces, produces:** `<DebtForm onSave initial? />`, `<GoalForm onSave initial? />`, `<MoneyField label value onChange error />`, `<SampleBanner />`

- [ ] **Step 1: Failing tests:** with no data, `/` shows "Add a debt or savings goal" and "Try with sample data"; a debt needs a name and what is owed now, and an empty starting amount uses today's amount; a starting amount below what is owed now is accepted and gives a negative cleared total without a warning; `50p` shows "Type an amount in pounds, like 50 or 12.50."; after saving, Today opens with "Saved on this device only. Add this app to your home screen to find it again."; the sample banner has a "Leave sample data" button. The e2e test adds a debt and logs a hard day in under 60 seconds of scripted steps.
- [ ] **Step 2:** Run both. Expected: FAIL. **Step 3:** Implement. **Step 4:** Expected: PASS. Commit `add first visit`.

### Task 5: Today and logging

**Files:** Create `src/features/today/{Today,MonthSheet,StickerPicker,LogForm,LoggedScreen,DebtHistory,DayLogs}.tsx`. Test: `today.test.tsx`, `e2e/log.spec.ts`.

**Interfaces, consumes:** Tasks 1 to 4. **Produces:** `<LoggedScreen log onUndo onClose />`

- [ ] **Step 1: Failing tests**
  - The sheet shows a sticker for each logged day, a dashed ring on today and plain numbers for the rest, with no text about gaps.
  - "Skipped a spend" and "Just a hard day" log in one tap. "Paid some debt" asks which debt and how much. "Saved something" asks which goal and how much.
  - Paying more than the balance asks "That is more than you owe on this debt. Save it anyway?" before saving.
  - The hard day screen says "Hard days count too." and links to Help. Undo on any closing screen removes the log and restores the totals.
  - Today shows "£300 more makes £3,000". When the total is above the start it reads "You owe £50 more than when you started. Balances move, and you can update yours any time."
  - Tapping a past day adds or removes logs for that day. Future days are not buttons.
  - Tapping a debt opens its history with edit, update balance and remove. Remove asks first and offers Undo.
  - With goals and no debts, debt cards and "Paid some debt" are hidden. With no goals, "Saved something" offers to add one.
  - A debt with no update for 30 days shows "Does this still match your statement?" with Update balance, and nothing else changes.
  - With the clock moved past midnight and `visibilitychange` fired, the next log lands on the new day.
  - When `change` returns `false`, no closing screen appears and the page says "That did not save. Your browser may be blocking storage."
- [ ] **Step 2:** Run. Expected: FAIL. **Step 3:** Implement from `Sheet-Today` and `Sheet-Logged`. Closing screens are dialogs that take focus and return it. **Step 4:** Expected: PASS. Commit `add today and daily logging`.

### Task 6: Plan

**Files:** Create `src/features/plan/*`. Test: `plan.test.tsx`.

- [ ] **Step 1: Failing tests:** with £2,150 in, £1,480 living, £320 debt and £150 saving, it shows "£200 left over"; when costs are £100 above income it shows "£100 more goes out than comes in" and suggests nothing; saving the plan changes no balance; a goal shows "£640 of £1,000"; "Take money out" lowers a goal, adds no sticker and uses no blaming words; a failed save keeps the typed numbers on screen.
- [ ] **Step 2:** Run. Expected: FAIL. **Step 3:** Implement from `Sheet-Plan`. **Step 4:** Expected: PASS. Commit `add optional plan`.

### Task 7: Stories

**Files:** Create `src/content/stories.ts`, `src/features/stories/*`, `src/app/stories/[slug]/page.tsx`, `content/stories/01-bonus.json` to `15-start-again.json`. Test: `stories.test.ts`, `e2e/stories.spec.ts`.

**Interfaces, produces:**

```ts
type Story = { slug: string; order: number; status: 'draft' | 'ready'; question: string; topics: ('paying-off' | 'saving' | 'stuck' | 'family')[];
  situation: string; options: { name: string; good: string; but: string }[]; ask: string[]; support: ('crisis' | 'gambling')[];
  sources: { title: string; url: string }[]; lastChecked: DayKey | null; adviserChecked: boolean };
loadStories(opts?: { includeDrafts?: boolean }): Story[]
STEPS: { id: string; label: string }[]
```

`STEPS` is exactly: Check a balance, Read a statement, Open a letter, Write down a question for a free adviser.

- [ ] **Step 1: Failing tests:** a ready story without `lastChecked`, a source or at least two options fails the build with its file name; drafts are absent from `out/` in a normal build; topic filters keep the order; support shows above the situation when `support` is not empty; "Checked by an adviser" appears only when `adviserChecked` is true; every option card uses the same size and heading level; the step list is the same on every story; a chosen step shows on Today with a tick box and is gone the next day if left unticked.
- [ ] **Step 2:** Run. Expected: FAIL. **Step 3:** Implement from `Sheet-Stories` and `Sheet-Story`. `SHOW_DRAFTS=1 npm run dev` shows drafts for reading. A build with no ready stories stops with "Mark at least one story ready before building."
- [ ] **Step 4:** Draft all 15 stories, using the questions in the spec in that order. Situations and numbers are original. Check facts on MoneyHelper, StepChange, National Debtline, Citizens Advice or GOV.UK and record the page in `sources`. Leave every one as `draft`.
- [ ] **Step 5:** Expected: PASS with test fixtures. Commit `add stories`.
- [ ] **Step 6: Zoe reads each story** and says which are ready. Only then set `status` and `lastChecked`.

### Task 8: Help, settings, backup and privacy

**Files:** Create `src/features/{help,settings}/*`, `src/data/backup.ts`, `src/app/privacy/page.tsx`. Test: `backup.test.ts`, `settings.test.tsx`, `help.test.tsx`.

**Interfaces, produces:** `makeBackup(data: AppData): Blob`, `readBackup(text: string): { ok: true; data: AppData } | { ok: false }`, `backupDue(data: AppData, today: DayKey): boolean`

- [ ] **Step 1: Failing tests:** a backup restores to identical data; text that is cut short, not JSON or a newer `version` returns `{ ok: false }` and leaves stored data unchanged; restoring and deleting everything both ask first; saving a backup first says "Anyone who opens this file can read it."; `backupDue` is true 7 days after the first log and 30 days after the last backup, and Today then shows "Save a backup" with a way to dismiss it until tomorrow; Help shows urgent help, then debt advice, then gambling support, and renders with storage blocked.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement. Copy the phone numbers, hours and links for Samaritans, StepChange, National Debtline and GamCare from each organisation's own site on the day, with the date in a comment in `src/config.ts`. The privacy page says data stays on the device and that the host may keep standard visit records.
- [ ] **Step 4:** Expected: PASS. Commit `add help, settings and backup`.

### Task 9: Offline, installing and the final check

**Files:** Create `public/sw.js`, `src/app/manifest.ts`, icons; `e2e/{offline,journeys}.spec.ts`. Modify `README.md`, `CLAUDE.md`.

- [ ] **Step 1: Failing tests:** after one visit, every tab and one story open with the network off, and a log made offline survives a reload; a new version replaces the old cache on the next visit; no request leaves the site's own address in any journey; axe finds no violations on any screen; no screen scrolls sideways at 320px; every journey works by keyboard alone.
- [ ] **Step 2:** Run `npm run build && npm run e2e`. Expected: FAIL.
- [ ] **Step 3:** Implement. The build writes the list of files to cache, with a version taken from their contents.
- [ ] **Step 4:** Run `npm run typecheck && npm run lint && npm test && npm run build && npm run e2e`. Expected: all PASS.
- [ ] **Step 5:** Compare each screen at 390px with its Design 5 screen and fix differences. Commit `add offline use and finish checks`.

## Before public launch

These are Zoe's, and none stops the build:

- Mark stories ready, and decide whether a debt adviser reads them first.
- Confirm the reading of the FCA guidance.
- Choose the name and where it is hosted.
