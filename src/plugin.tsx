import PowerTimer from "./PowerTimer";

// Shut down, restart, sleep, hibernate or lock at a time. Rust's scheduler fires it, so it fires with the tab closed.
export default function Tab() {
  return (
    <div className="mx-auto flex h-full w-full max-w-3xl flex-col">
      <div className="min-h-0 flex-1">
        <PowerTimer />
      </div>
    </div>
  );
}

// The warning before a timer fires is Deck's setting (Settings > General > Timers): Deck's
// scheduler raises it, for App Timer and Power Timer alike.

// A pane as well as a tab, as every tool can be; and so the phone's + offers it too.
export const PaneView = () => <Tab />;

// Its tab on Deck's phone app: the timers and a screen to start one, drawn for a phone (mobile/Mobile.tsx).
export { Mobile } from "./mobile/Mobile";
