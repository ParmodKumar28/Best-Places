import { setTimeout as sleep } from "node:timers/promises";

// Runs the attempts in order and gives back the first good answer. The next one starts when
// the one before it fails, or is still silent after `patience` ms. The rest are cancelled.
export const firstAnswer = (attempts, patience) => {
  const done = new AbortController();
  const runs = [];

  for (const attempt of attempts) {
    const before = runs.at(-1);
    const run = async () => {
      if (before)
        await Promise.race([before.catch(() => {}), sleep(patience, null, { signal: done.signal })]);
      done.signal.throwIfAborted();
      const answer = await attempt(done.signal);
      done.abort();
      return answer;
    };
    runs.push(run());
  }
  return Promise.any(runs);
};
