/** Asks the service worker to keep the story at this address, so it opens again with no connection. */
export async function keepStory(path: string): Promise<void> {
  const { active } = await navigator.serviceWorker.ready;
  active?.postMessage({ saveStory: path });
}

/** Removes every saved story. They show what someone has read. Returns false if the browser refused. */
export async function forgetStories(): Promise<boolean> {
  if (!('caches' in window)) return true;
  try {
    const names = (await caches.keys()).filter((name) => name.startsWith('stories-'));
    await Promise.all(names.map((name) => caches.delete(name)));
    return true;
  } catch {
    return false;
  }
}
