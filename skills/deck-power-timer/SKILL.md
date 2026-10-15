---
name: deck-power-timer
description: >
  Shut down, restart, sleep, hibernate or lock Hasan's PC after a delay or at a time, through the
  Power Timer plugin's Deck MCP tools. TRIGGER when asked to shut down, restart, sleep, hibernate
  or lock the PC later, in N minutes, or at a set time.
---

# Deck Power Timer

`deck_add_power_timer` / `deck_cancel_power_timer`, from the Power Timer plugin: the tools exist
only while it is installed. File-backed: the tool writes JSON that Deck watches, and its Rust
scheduler picks the change up live. Deck does not need restarting, but it **does** need to be
running when the timer is due.

```
deck_add_power_timer  target: "shutdown",  delayMinutes: 90
deck_add_power_timer  target: "sleep",     atTime: "01:00",
                      recurring: true, days: ["Monday","Tuesday","Wednesday","Thursday","Friday"]
```

**Confirm before scheduling anything that ends the session** — shutdown, restart, sleep,
hibernate. Losing unsaved work is not recoverable, and "in 90 minutes" is easy to misjudge.

- `target` is one of `shutdown | restart | sleep | hibernate | lock`.
- `delayMinutes` **or** `atTime`, not both. Recurring needs `atTime` plus at least one day;
  `recurring` with `delayMinutes` is rejected.
- Deck shows a cancellable warning before firing (5 min by default), so a mistaken shutdown is
  recoverable at the machine.
- `deck_list` shows every timer with its id; cancel with `deck_cancel_power_timer` and that id.
- Times are 24-hour `HH:mm`, local. Days are full English names (`"Monday"`).
- The tools write to the **installed** Deck's config, not a dev build (`Deck-Dev`).
