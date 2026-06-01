import { DAILY_QUESTS, WEEKLY_MISSIONS, type GameState, type QuestDef } from "@/lib/game-store";

interface Props {
  state: GameState;
  onComplete: (q: QuestDef) => void;
}

export function QuestList({ state, onComplete }: Props) {
  return (
    <div className="grid lg:grid-cols-2 gap-4">
      <QuestPanel
        title="Daily Quests"
        subtitle="Resets at midnight"
        accent="neon"
        quests={DAILY_QUESTS}
        completed={state.completedQuests}
        onComplete={onComplete}
      />
      <QuestPanel
        title="Weekly Missions"
        subtitle="Higher difficulty · higher reward"
        accent="arcane"
        quests={WEEKLY_MISSIONS}
        completed={state.weeklyCompleted}
        onComplete={onComplete}
      />
    </div>
  );
}

function QuestPanel({
  title, subtitle, quests, completed, onComplete, accent,
}: {
  title: string;
  subtitle: string;
  quests: QuestDef[];
  completed: Record<string, string>;
  onComplete: (q: QuestDef) => void;
  accent: "neon" | "arcane";
}) {
  return (
    <div className="glass-panel holo-border corner-cuts p-5 relative">
      <div className="flex items-baseline justify-between mb-4">
        <div>
          <h2 className={`text-lg font-display tracking-widest ${accent === "neon" ? "neon-text" : "arcane-text"}`}>
            {title}
          </h2>
          <div className="text-[10px] text-muted-foreground tracking-widest mt-0.5">{subtitle}</div>
        </div>
        <div className="text-[10px] text-muted-foreground tracking-widest">
          {Object.keys(completed).filter(id => quests.some(q => q.id === id)).length}/{quests.length}
        </div>
      </div>

      <ul className="space-y-2">
        {quests.map((q) => {
          const done = !!completed[q.id];
          return (
            <li
              key={q.id}
              className={`flex items-center gap-3 p-3 rounded border ${
                done
                  ? "border-accent/40 bg-accent/5 opacity-60"
                  : "border-border bg-input/30 hover:bg-input/50 transition"
              }`}
            >
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className={`font-display tracking-wider ${done ? "line-through text-muted-foreground" : ""}`}>
                    {q.name}
                  </span>
                  {done && <span className="text-[10px] text-accent tracking-widest">CLEARED</span>}
                </div>
                <div className="text-xs text-muted-foreground">{q.detail}</div>
              </div>
              <div className="text-right">
                <div className={`text-sm font-display ${accent === "neon" ? "neon-text" : "arcane-text"}`}>+{q.exp} EXP</div>
                <div className="text-[10px] text-muted-foreground uppercase tracking-widest">{q.stat}</div>
              </div>
              <button
                disabled={done}
                onClick={() => onComplete(q)}
                className="text-xs font-display tracking-widest px-3 py-1.5 rounded border border-accent/60 text-accent hover:bg-accent/15 disabled:opacity-30 disabled:cursor-not-allowed transition"
              >
                {done ? "DONE" : "CLEAR"}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
