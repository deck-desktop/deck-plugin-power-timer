# Power Timer for Deck

Shut down, restart, sleep, hibernate or lock the PC after a delay or at a time. Open it from the
**+** beside your tabs and choose **Power Timer**.

![Power Timer](docs/screenshot.png)

## Timers

- Pick the action, then **In N min** for a countdown or **At time** for a clock time. An At time
  timer can repeat on the days you tick.
- Deck's background scheduler fires the timers, so they fire with the tab closed.
- **Active** lists the timers waiting, each with its countdown and a cancel button.
- **History** lists what has fired, with **Repeat** to set the same timer again.

Sleep may hibernate instead if hibernation is enabled on the PC.

## Warning

Before a timer fires, Deck warns you, as chosen in Settings > Plugins > Power Timer:

- **Toast**: a Deck notification with **Cancel**, and a Windows notification while Deck is not in
  front.
- **Open window**: Deck's window comes to the front.
- **None**.

The same page sets how many minutes ahead (1 to 15); both settings are shared with App Timer.
With the tab open, a dialog also offers **Cancel**, **Dismiss** (it still happens) and **Do it now**.

## Your data

Timers are kept in `data\power-timer\` in Deck's config folder, and the history of fired timers
in `data\deck\history.json`, shared with App Timer.

## For agents

The plugin adds `deck_add_power_timer` and `deck_cancel_power_timer` to Deck's MCP server: set a
power action after a number of minutes or at a time, on chosen days if it repeats, and cancel one
by its id.
