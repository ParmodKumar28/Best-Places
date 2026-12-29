// Runs at most `max` jobs at once. The rest wait their turn in order.
export const createLimiter = (max) => {
  const waiting = [];
  let running = 0;

  const next = () => {
    if (running >= max || !waiting.length) return;
    running++;
    const { job, resolve, reject } = waiting.shift();
    job()
      .then(resolve, reject)
      .finally(() => {
        running--;
        next();
      });
  };

  return (job) =>
    new Promise((resolve, reject) => {
      waiting.push({ job, resolve, reject });
      next();
    });
};
