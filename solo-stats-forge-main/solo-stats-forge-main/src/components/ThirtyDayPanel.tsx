import { useState } from "react";
import { THIRTY_DAYS, type GameState, type PlayerStats } from "@/lib/game-store";

interface Props {
  state: GameState;
  onTask: (day: number, taskId: string, exp: number, stat: keyof PlayerStats) => void;
}

export function ThirtyDayPanel({ state, onTask }: Props) {
  const [selected, setSelected] = useState(state.currentDay);
  const plan = THIRTY_DAYS[selected - 1];
  const doneList = state.dayProgress[selected] ?? [];

  return (
    <div className="glass-panel holo-border corner-cuts p-5">
      <div className="flex items-baseline justify-between mb-4">
        <div>
          <h2 className="text-lg font-display tracking-widest arcane-text">30-Day Awakening</h2>
          <div className="text-[10px] text-muted-foreground tracking-widest mt-0.5">
            CURRENT · DAY {state.currentDay} / 30
          </div>
        </div>
        <div className="text-[10px] text-accent tracking-widest">
          {Object.values(state.dayProgress).filter(d => d.length >= 4).length} cleared
        </div>
      </div>

      <div className="grid grid-cols-6 sm:grid-cols-10 gap-1.5 mb-5">
        {THIRTY_DAYS.map((d) => {
          const done = (state.dayProgress[d.day]?.length ?? 0) >= d.tasks.length;
          const locked = d.day > state.currentDay;
          const current = d.day === state.currentDay;
          return (
            <button
              key={d.day}
              disabled={locked}
              onClick={() => setSelected(d.day)}
              className={`aspect-square rounded text-xs font-display tracking-wider border transition relative
                ${selected === d.day ? "ring-2 ring-accent" : ""}
                ${done ? "bg-arcane/30 border-arcane-strong arcane-text" :
                  current ? "bg-accent/15 border-accent neon-text animate-pulse-glow" :
                  locked ? "border-border/40 text-muted-foreground/40 cursor-not-allowed" :
                  "border-border bg-input/30 hover:bg-input/50"}`}
            >
              {d.day}
              {d.day % 7 === 0 && !locked && (
                <span className="absolute -top-1 -right-1 text-[8px] text-arcane-strong">★</span>
              )}
            </button>
          );
        })}
      </div>

      <div className="border-t border-border pt-4">
        <div className="flex items-baseline justify-between mb-3">
          <h3 className="font-display tracking-widest neon-text">{plan.title}</h3>
          <span className="text-[10px] text-muted-foreground">{doneList.length}/{plan.tasks.length}</span>
        </div>
        <ul className="space-y-2">
          {plan.tasks.map((t) => {
            const done = doneList.includes(t.id);
            return (
              <li
                key={t.id}
                className={`flex items-center gap-3 p-2.5 rounded border ${
                  done ? "border-arcane/40 bg-arcane/5 opacity-60" : "border-border bg-input/30"
                }`}
              >
                <div className="flex-1">
                  <div className={`font-display tracking-wider ${done ? "line-through text-muted-foreground" : ""}`}>
                    {t.name}
                  </div>
                  <div className="text-xs text-muted-foreground">{t.target}</div>
                </div>
                <div className="text-sm font-display arcane-text">+{t.exp}</div>
                <button
                  disabled={done || selected > state.currentDay}
                  onClick={() => onTask(selected, t.id, t.exp, t.stat)}
                  className="text-xs font-display tracking-widest px-3 py-1.5 rounded border border-arcane-strong/60 text-arcane-strong hover:bg-arcane/20 disabled:opacity-30 disabled:cursor-not-allowed transition"
                >
                  {done ? "✓" : "DO"}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
