// Power Timer's tab on Deck's phone app (the `Mobile` export), drawn with Deck's phone kit: the timers running, each
// counting down and cancelled with a tap; the five-minute warning before one fires, as a sheet that can cancel it,
// fire it now or let it be; and a screen to start a new one (the action, then in so many minutes or at a time, and on
// which days). The jobs are the PC's (useScheduler, the same file), and the PC's scheduler fires them, so a timer
// started here shuts the PC down, not the phone.
import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Check, Lock, Moon, Plus, Power, RotateCw, Snowflake, Timer, X } from "lucide-react";
import { Button, Group, Row, Sheet, Stack, Switch, toast, useNav } from "../../shim/mobile.js";
import { ALL_DAYS, countdown, nextFire, parseHHmm, type Job, type Weekday } from "../scheduler";
import { useScheduler } from "../useScheduler";

const ACTIONS = [
  { value: "shutdown", label: "Shutdown", icon: Power },
  { value: "restart", label: "Restart", icon: RotateCw },
  { value: "sleep", label: "Sleep", icon: Moon },
  { value: "hibernate", label: "Hibernate", icon: Snowflake },
  { value: "lock", label: "Lock", icon: Lock },
];
const labelFor = (v: string) => ACTIONS.find((a) => a.value === v)?.label ?? v;
const iconFor = (v: string) => ACTIONS.find((a) => a.value === v)?.icon ?? Power;
type Sched = ReturnType<typeof useScheduler>;
const field = "h-11 w-full rounded-[10px] border border-subtle bg-app px-3 text-[16px] text-text-primary outline-none focus:border-[var(--accent)]";

function NewTimer({ sched }: { sched: Sched }) {
  const nav = useNav();
  const [action, setAction] = useState("shutdown");
  const [mode, setMode] = useState<"delay" | "atTime">("delay");
  const [minutes, setMinutes] = useState("30");
  const [time, setTime] = useState("18:00");
  const [recurring, setRecurring] = useState(false);
  const [days, setDays] = useState<Weekday[]>([]);
  const [error, setError] = useState("");
  const start = () => {
    setError("");
    let fireAt: number, delayMin: number | undefined;
    if (mode === "delay") {
      const n = Number(minutes);
      if (!Number.isFinite(n) || n <= 0) return setError("Minutes must be a number above 0.");
      delayMin = n; fireAt = Date.now() + n * 60_000;
    } else {
      try { parseHHmm(time); } catch (e) { return setError(String((e as Error).message)); }
      if (recurring && !days.length) return setError("Pick at least one day to repeat on.");
      const nf = nextFire({ mode, recurring, days, timeOfDay: time, fireAt: 0 }, Date.now());
      if (nf == null) return setError("Could not work out when that is.");
      fireAt = nf;
    }
    sched.add({ mode, recurring: mode === "atTime" && recurring, days: mode === "atTime" && recurring ? days : [], timeOfDay: mode === "atTime" ? time : undefined, delayMin, fireAt, label: labelFor(action), payload: { action } });
    toast(`${labelFor(action)} in ${countdown(fireAt - Date.now())}`);
    nav.back();
  };
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto pb-6">
        <Group title="What the PC does">
          {ACTIONS.map((a) => <Row key={a.value} icon={<a.icon size={19} />} label={a.label} chevron={false} onClick={() => setAction(a.value)}
            right={a.value === action ? <Check size={18} style={{ color: "var(--accent)" }} /> : undefined} />)}
        </Group>
        <Group title="When" foot={action === "sleep" ? "Sleep may hibernate if hibernation is on for the PC." : undefined}>
          <div className="p-3">
            <div className="flex gap-1 rounded-full bg-app p-1">
              {([["delay", "In minutes"], ["atTime", "At a time"]] as const).map(([v, l]) => (
                <button key={v} onClick={() => setMode(v)} className={"h-9 flex-1 rounded-full text-[14px] " + (mode === v ? "bg-card text-text-primary" : "text-text-muted")}>{l}</button>
              ))}
            </div>
            <div className="mt-3">
              {mode === "delay"
                ? <div className="relative"><input value={minutes} onChange={(e) => setMinutes(e.target.value.replace(/[^\d.]/g, ""))} inputMode="numeric" aria-label="Minutes" className={field + " pr-14"} /><span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[14px] text-text-muted">min</span></div>
                : <input type="time" value={time} onChange={(e) => setTime(e.target.value)} aria-label="Time" className={field} />}
            </div>
          </div>
          {mode === "atTime" && <Row label="Repeat" right={<Switch on={recurring} set={setRecurring} label="Repeat on chosen days" />} />}
          {mode === "atTime" && recurring && (
            <div className="flex flex-wrap gap-1.5 px-4 pb-3">
              {ALL_DAYS.map((d) => {
                const on = days.includes(d);
                return <button key={d} onClick={() => setDays(on ? days.filter((x) => x !== d) : [...days, d])}
                  className={"h-9 min-w-[44px] rounded-full px-3 text-[13.5px] " + (on ? "text-white" : "bg-card text-text-secondary")} style={on ? { background: "var(--accent)" } : undefined}>{d.slice(0, 3)}</button>;
              })}
            </div>
          )}
        </Group>
        {error && <p className="mx-5 mt-3 text-[13.5px] text-red-400">{error}</p>}
      </div>
      <div className="shrink-0 px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-2">
        <Button kind="primary" onClick={start} className="w-full">Start: {labelFor(action)} {mode === "delay" ? `in ${minutes || "?"} min` : `at ${time}`}</Button>
      </div>
    </div>
  );
}

function Home({ sched }: { sched: Sched }) {
  const nav = useNav();
  const w = sched.warning;
  const when = (j: Job) => (j.recurring ? `Repeats ${j.days.map((d) => d.slice(0, 3)).join(", ")}` : j.mode === "atTime" ? `At ${j.timeOfDay}` : "Once");
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto pb-6">
        {sched.jobs.length === 0
          ? <div className="mx-5 mt-6 flex items-start gap-3 text-[14px] leading-snug text-text-muted"><Timer size={19} className="mt-0.5 shrink-0" />No timers running. Start one: it fires on the PC even with Deck closed.</div>
          : <Group title="Running">
            {sched.jobs.map((j) => {
              const Icon = iconFor((j.payload as { action?: string })?.action ?? "");
              const rem = j.fireAt - sched.now;
              return <Row key={j.id} icon={<Icon size={19} />} label={j.label} note={when(j)}
                value={<span className="font-mono tabular-nums" style={{ color: rem <= 300_000 ? "rgb(var(--tone-amber-400))" : undefined }}>{countdown(rem)}</span>}
                right={<button aria-label={`Cancel ${j.label}`} onClick={() => { sched.remove(j.id); toast(`Cancelled ${j.label}`); }} className="grid h-9 w-9 place-items-center rounded-full text-text-muted active:bg-white/10"><X size={18} /></button>} />;
            })}
          </Group>}
      </div>
      <div className="shrink-0 px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-2">
        <Button kind="primary" icon={<Plus size={18} />} onClick={() => nav.push(<NewTimer sched={sched} />, "New timer")} className="w-full">New timer</Button>
      </div>
      <AnimatePresence>
        {w && (
          <Sheet title={`${labelFor((w.payload as { action?: string })?.action ?? "")} in ${countdown(w.fireAt - sched.now)}`} onClose={sched.dismissWarning}>
            <p className="px-4 pb-3 text-[14px] leading-[1.5] text-text-secondary">The timer is about to fire on the PC.</p>
            <div className="flex flex-col gap-2 px-4 pb-[max(16px,env(safe-area-inset-bottom))]">
              <Button kind="danger" onClick={() => sched.cancelWarned(w.id)} className="w-full">Cancel it</Button>
              <Button onClick={() => sched.fireNow(w.id)} className="w-full">Do it now</Button>
              <Button onClick={sched.dismissWarning} className="w-full">Let it run</Button>
            </div>
          </Sheet>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Mobile() {
  const sched = useScheduler("power-timer");
  return <div className="flex h-full min-h-0 flex-col bg-app text-text-primary"><Stack root={<Home sched={sched} />} /></div>;
}
