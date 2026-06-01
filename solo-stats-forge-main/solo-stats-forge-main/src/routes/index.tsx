import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { useGame } from "@/lib/game-store";
import { StatusWindow } from "@/components/StatusWindow";
import { QuestList } from "@/components/QuestList";
import { WorkoutPanel } from "@/components/WorkoutPanel";
import { ThirtyDayPanel } from "@/components/ThirtyDayPanel";
import { LevelUpOverlay, NotificationStack, type Notice } from "@/components/Notifications";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Solo Leveling Workout System" },
      { name: "description", content: "Awaken as a hunter. Complete daily quests, level up your body, and grind your way from E-rank to S-rank." },
      { property: "og:title", content: "Solo Leveling Workout System" },
      { property: "og:description", content: "Awaken as a hunter. Complete daily quests, level up your body, and grind your way from E-rank to S-rank." },
    ],
  }),
  component: Index,
});

function Index() {
  const { state, setName, completeQuest, completeDayTask, logWorkout, reset } = useGame();
  const [notices, setNotices] = useState<Notice[]>([]);
  const [levelUp, setLevelUp] = useState<number | null>(null);
  const idRef = useRef(0);

  const push = (n: Omit<Notice, "id">) => {
    const id = ++idRef.current;
    setNotices((arr) => [...arr, { ...n, id }]);
  };
  const dismiss = (id: number) => setNotices((arr) => arr.filter((n) => n.id !== id));

  const handleQuest = (q: Parameters<typeof completeQuest>[0]) => {
    const r = completeQuest(q);
    if (!r) return;
    push({
      kind: q.type === "weekly" ? "mission" : "quest",
      title: q.type === "weekly" ? "Mission Cleared" : "Quest Completed",
      message: `${q.name} · +${q.exp} EXP`,
    });
    if (r.leveledUp) setLevelUp(r.newLevel);
  };

  const handleDayTask = (day: number, taskId: string, exp: number, stat: Parameters<typeof completeDayTask>[3]) => {
    const r = completeDayTask(day, taskId, exp, stat);
    if (!r) return;
    push({ kind: "quest", title: "Day Task Cleared", message: `+${exp} EXP gained` });
    if (r.leveledUp) setLevelUp(r.newLevel);
  };

  const handleLog = (exercise: string, sets: number, reps: number) => {
    const r = logWorkout(exercise, sets, reps);
    push({ kind: "quest", title: "Workout Logged", message: `${exercise} · ${sets} × ${reps}` });
    if (r.leveledUp) setLevelUp(r.newLevel);
  };

  return (
    <div className="min-h-screen px-4 md:px-8 py-8 max-w-7xl mx-auto">
      <NotificationStack notices={notices} onDismiss={dismiss} />
      {levelUp !== null && <LevelUpOverlay level={levelUp} onDone={() => setLevelUp(null)} />}

      <header className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded border border-accent corner-cuts flex items-center justify-center neon-text font-display animate-pulse-glow">
            S
          </div>
          <div>
            <div className="text-xs tracking-[0.4em] text-muted-foreground">THE SYSTEM</div>
            <div className="font-display tracking-widest neon-text">SOLO LEVELING · WORKOUT</div>
          </div>
        </div>
        <button
          onClick={() => { if (confirm("Reset all progress?")) reset(); }}
          className="text-[10px] tracking-widest text-muted-foreground border border-border px-3 py-1.5 rounded hover:text-destructive hover:border-destructive transition"
        >
          RESET SYSTEM
        </button>
      </header>

      <main className="space-y-6">
        <StatusWindow state={state} onRename={setName} />
        <QuestList state={state} onComplete={handleQuest} />
        <div className="grid lg:grid-cols-2 gap-6">
          <ThirtyDayPanel state={state} onTask={handleDayTask} />
          <WorkoutPanel state={state} onLog={handleLog} />
        </div>
      </main>

      <footer className="text-center text-[10px] text-muted-foreground tracking-[0.3em] mt-10 pb-4">
        ARISE · BECOME · CONQUER
      </footer>
    </div>
  );
}
