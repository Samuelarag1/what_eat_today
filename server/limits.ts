const minute = 60_000;
const day = 24 * 60 * minute;

export type LimitSettings = { perMinute: number; perDay: number; totalPerDay: number };

type Counter = { count: number; resetsAt: number };

/** Usage caps kept in memory: they restart with the process and are not shared between instances. */
export function createLimiter(settings: LimitSettings, now = Date.now) {
  const counters = new Map<string, Counter>();

  const read = (key: string, windowMs: number) => {
    const counter = counters.get(key);
    if (counter && counter.resetsAt > now()) return counter;
    const fresh = { count: 0, resetsAt: now() + windowMs };
    counters.set(key, fresh);
    return fresh;
  };

  const sweep = () => {
    for (const [key, counter] of counters) if (counter.resetsAt <= now()) counters.delete(key);
  };

  return {
    /** Counts one request from a client. Returns the seconds to wait when it is over its limit. */
    takeClient(client: string): number | null {
      if (counters.size > 10_000) sweep();
      const checks = [
        { counter: read(`m:${client}`, minute), max: settings.perMinute },
        { counter: read(`d:${client}`, day), max: settings.perDay }
      ];
      const blocked = checks.find(({ counter, max }) => counter.count >= max);
      if (blocked) return Math.ceil((blocked.counter.resetsAt - now()) / 1000);
      for (const { counter } of checks) counter.count += 1;
      return null;
    },
    /** Counts one paid call to the model. Returns false once the daily budget is used up. */
    takePaidCall(): boolean {
      const total = read("total", day);
      if (total.count >= settings.totalPerDay) return false;
      total.count += 1;
      return true;
    }
  };
}
