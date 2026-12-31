import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { storySchema, type Story } from './schema';

type Options = { includeDrafts?: boolean; dir?: string };

/** Reads the story files at build time. Any problem stops the build and names the file. */
export function loadStories({ includeDrafts = process.env.SHOW_DRAFTS === '1', dir = join(process.cwd(), 'content/stories') }: Options = {}): Story[] {
  const slugs = new Set<string>();
  const orders = new Set<number>();
  const stories = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((file) => {
    try {
      const story = storySchema.parse(JSON.parse(readFileSync(join(dir, file), 'utf8')));
      if (slugs.has(story.slug)) throw new Error(`Another story already uses the slug "${story.slug}".`);
      if (orders.has(story.order)) throw new Error(`Another story already has order ${story.order}.`);
      slugs.add(story.slug);
      orders.add(story.order);
      return story;
    } catch (error) {
      throw new Error(`${file}: ${error instanceof Error ? error.message : String(error)}`, { cause: error });
    }
  });
  const shown = stories.filter((s) => includeDrafts || s.status === 'ready').sort((a, b) => a.order - b.order);
  if (!shown.length) throw new Error('Mark at least one story ready before building. To read the drafts, use npm run build:drafts or npm run dev:drafts.');
  return shown;
}
