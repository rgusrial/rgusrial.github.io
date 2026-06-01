import { useState } from "react";
import type { GameState } from "@/lib/game-store";

const EXERCISES = [
  { name: "Push-ups", icon: "⚔" },
  { name: "Sit-ups", icon: "✦" },
  { name: "Squats", icon: "⬢" },
  { name: "Plank", icon: "▰" },
];

interface Props {
  state: GameState;
  onLog: (exercise: string, sets: number, reps: number) => void;
}

export function WorkoutPanel({ state, onLog }: Props) {
  const [exercise, setExercise] = useState(EXERCISES[0].name);
  const [sets, setSets] = useState(3);
  const [reps, setReps] = useState(15);
  const [active, setActive] = useState(false);

  return (
    <div className="glass-panel holo-border corner-cuts p-5">
      <div className="flex items-baseline justify-between mb-4">
        <h2 className="text-lg font-display tracking-widest neon-text">Training Chamber</h2>
        <div className="text-[10px] text-muted-foreground tracking-widest">SOLO MODE</div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-4">
        {EXERCISES.map((e) => (
          <button
            key={e.name}
            onClick={() => setExercise(e.name)}
            className={`p-3 rounded border text-center transition ${
              exercise === e.name
                ? "border-accent bg-accent/15 neon-text"
                : "border-border bg-input/30 text-muted-foreground hover:text-foreground"
            }`}
          >
            <div className="text-2xl mb-1">{e.icon}</div>
            <div className="text-xs font-display tracking-widest">{e.name}</div>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <NumberField label="Sets" value={sets} onChange={setSets} min={1} max={20} />
        <NumberField label="Reps / Time" value={reps} onChange={setReps} min={1} max={500} />
      </div>

      <div className="flex gap-2">
        {!active ? (
          <button
            onClick={() => setActive(true)}
            className="flex-1 py-2.5 rounded border border-accent bg-accent/10 text-accent font-display tracking-widest hover:bg-accent/25 transition animate-pulse-glow"
          >
            ▶ START WORKOUT
          </button>
        ) : (
          <>
            <button
              onClick={() => { onLog(exercise, sets, reps); setActive(false); }}
              className="flex-1 py-2.5 rounded border border-arcane-strong bg-arcane/20 arcane-text font-display tracking-widest hover:bg-arcane/30 transition"
            >
              ✓ COMPLETE
            </button>
            <button
              onClick={() => setActive(false)}
              className="px-4 py-2.5 rounded border border-border text-muted-foreground font-display tracking-widest hover:text-foreground"
            >
              CANCEL
            </button>
          </>
        )}
      </div>

      {state.workoutLog.length > 0 && (
        <div className="mt-5">
          <div className="text-[10px] text-muted-foreground tracking-[0.3em] mb-2">RECENT LOGS</div>
          <ul className="space-y-1 max-h-40 overflow-auto pr-1">
            {state.workoutLog.slice(0, 6).map((w, i) => (
              <li key={i} className="flex justify-between text-xs border-b border-border/50 py-1">
                <span className="font-display tracking-wider">{w.exercise}</span>
                <span className="text-muted-foreground">{w.sets} × {w.reps}</span>
                <span className="text-accent">{new Date(w.date).toLocaleDateString()}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function NumberField({ label, value, onChange, min, max }: { label: string; value: number; onChange: (n: number) => void; min: number; max: number }) {
  return (
    <div>
      <div className="text-[10px] tracking-[0.3em] text-muted-foreground mb-1">{label.toUpperCase()}</div>
      <div className="flex items-center border border-border rounded bg-input/40">
        <button onClick={() => onChange(Math.max(min, value - 1))} className="px-3 py-2 text-accent hover:bg-accent/15">−</button>
        <input
          type="number"
          value={value}
          onChange={(e) => onChange(Math.min(max, Math.max(min, +e.target.value || min)))}
          className="flex-1 bg-transparent text-center font-display tracking-widest outline-none"
        />
        <button onClick={() => onChange(Math.min(max, value + 1))} className="px-3 py-2 text-accent hover:bg-accent/15">+</button>
      </div>
    </div>
  );
}
