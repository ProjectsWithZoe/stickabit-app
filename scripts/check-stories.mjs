import { checkStories, readPosts } from './story-rules.mjs';

const posts = readPosts();
const problems = checkStories({ posts });
for (const p of problems) console.log(`${p.file}  ${p.field || '(whole file)'}: ${p.message}`);
console.log(posts.length ? `Compared with ${posts.length} posts.` : 'No post files found, so copied words and usernames were not checked.');
console.log(problems.length ? `${problems.length} to fix.` : 'All stories pass.');
process.exitCode = problems.length ? 1 : 0;
