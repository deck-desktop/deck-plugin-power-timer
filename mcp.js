// plugins/power-timer/src/mcp.ts
var module = "power-timer";
function register(server, deck) {
  const { z, ok, weekday, readJson, writeJson, newId, nextFire } = deck;
  server.tool(
    "deck_add_power_timer",
    "Schedule a power action: shutdown, restart, sleep, hibernate or lock. Either delayMinutes (one-time) OR atTime 'HH:mm'. Recurring needs atTime + days.",
    {
      target: z.string().describe("shutdown, restart, sleep, hibernate or lock"),
      delayMinutes: z.number().int().positive().optional(),
      atTime: z.string().regex(/^([01]?\d|2[0-3]):[0-5]\d$/).optional(),
      recurring: z.boolean().default(false),
      days: z.array(weekday).default([])
    },
    async ({ target, delayMinutes, atTime, recurring, days }) => {
      const now = Date.now();
      let mode;
      let fireAt;
      if (delayMinutes != null) {
        if (recurring) return ok("Error: recurring needs atTime, not delayMinutes.");
        mode = "delay";
        fireAt = now + delayMinutes * 6e4;
      } else if (atTime) {
        if (recurring && days.length === 0) return ok("Error: recurring needs at least one day.");
        mode = "atTime";
        fireAt = nextFire({ mode, recurring, days, timeOfDay: atTime, fireAt: 0 }, now);
      } else {
        return ok("Error: provide delayMinutes or atTime.");
      }
      if (fireAt == null) return ok("Error: could not compute a fire time.");
      const payload = { action: target };
      const job = {
        id: newId(),
        module,
        label: target,
        mode,
        recurring,
        days,
        timeOfDay: mode === "atTime" ? atTime : void 0,
        fireAt,
        warned: false,
        payload
      };
      const f = readJson(module, { jobs: [] });
      f.jobs.push(job);
      writeJson(module, f);
      return ok(`Added power timer '${target}' (id ${job.id}) firing ${new Date(fireAt).toISOString()}.`);
    }
  );
  server.tool(
    "deck_cancel_power_timer",
    "Cancel a timer by id (from deck_list).",
    { id: z.string() },
    async ({ id }) => {
      const f = readJson(module, { jobs: [] });
      const before = f.jobs.length;
      f.jobs = f.jobs.filter((j) => j.id !== id);
      writeJson(module, f);
      return ok(before === f.jobs.length ? `No timer with id ${id}.` : `Cancelled ${id}.`);
    }
  );
}
export {
  register
};
