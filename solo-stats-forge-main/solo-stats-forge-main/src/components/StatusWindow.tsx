import { expForLevel, rankFor, type GameState } from "@/lib/game-store";
import { useState } from "react";

export function StatusWindow({ state, onRename }: { state: GameState; onRename: (n: string) => void }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(state.name);
  const need = expForLevel(state.level);
  const pct = Math.min(100, (state.exp / need) * 100);
  const rank = rankFor(state.level);

  const stats = [
    { label: "STR", value: state.stats.strength, full: "Strength" },
    { label: "END", value: state.stats.endurance, full: "Endurance" },
    { label: "AGI", value: state.stats.agility, full: "Agility" },
    { label: "DIS", value: state.stats.discipline, full: "Discipline" },
  ];

  return (
    <div className="glass-panel holo-border corner-cuts p-6 md:p-8 animate-flicker relative overflow-hidden">
      <div className="absolute inset-0 scanlines opacity-30 pointer-events-none" />
      <div className="flex items-center justify-between mb-4 relative">
        <div className="text-xs tracking-[0.4em] text-neon uppercase neon-text">[ Status Window ]</div>
        <div className="text-[10px] text-muted-foreground tracking-widest">SYSTEM · v1.0</div>
      </div>

      <div className="flex items-start gap-6 flex-wrap">
        <div className="flex-1 min-w-[220px]">
          {editing ? (
            <input
              autoFocus
              className="bg-input/40 border border-border rounded px-3 py-1 text-2xl font-display tracking-wider w-full"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onBlur={() => { onRename(draft); setEditing(false); }}
              onKeyDown={(e) => { if (e.key === "Enter") { onRename(draft); setEditing(false); } }}
            />
          ) : (
            <h1
              className="text-3xl md:text-4xl font-display tracking-widest neon-text cursor-pointer"
              onClick={() => setEditing(true)}
              title="Click to rename"
            >
              {state.name}
            </h1>
          )}
          <div className="mt-1 text-xs text-muted-foreground tracking-widest">CLASS · HUNTER</div>

          <div className="mt-5 flex items-center gap-4">
            <div>
              <div className="text-[10px] text-muted-foreground tracking-[0.3em]">LEVEL</div>
              <div className="text-4xl font-display arcane-text">{state.level}</div>
            </div>
            <div>
              <div className="text-[10px] text-muted-foreground tracking-[0.3em]">RANK</div>
              <div className="text-4xl font-display neon-text">{rank}</div>
            </div>
          </div>

          <div className="mt-5">
            <div className="flex justify-between text-[10px] text-muted-foreground tracking-widest mb-1">
              <span>EXP</span>
              <span>{state.exp} / {need}</span>
            </div>
            <div className="h-3 rounded-full bg-input/50 border border-border overflow-hidden relative">
              <div
                className="h-full bg-gradient-to-r from-accent via-primary to-arcane-strong animate-pulse-glow rounded-full transition-all duration-700"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        </div>

        <div className="flex-1 min-w-[220px] grid grid-cols-2 gap-3">
          {stats.map((s) => (
            <div key={s.label} className="glass-panel corner-cuts p-3">
              <div className="text-[10px] tracking-[0.3em] text-muted-foreground">{s.full.toUpperCase()}</div>
              <div className="flex items-end justify-between mt-1">
                <div className="text-2xl font-display neon-text">{s.value}</div>
                <div className="text-xs text-arcane-strong">{s.label}</div>
              </div>
              <div className="h-1 mt-2 rounded-full bg-input/60 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-accent to-arcane-strong"
                  style={{ width: `${Math.min(100, s.value)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
