import { useEffect, useState, useCallback } from "react";

export type Rank = "E" | "D" | "C" | "B" | "A" | "S";

export interface QuestDef {
  id: string;
  name: string;
  detail: string;
  exp: number;
  stat: keyof PlayerStats;
  type: "daily" | "weekly";
}

export interface PlayerStats {
  strength: number;
  endurance: number;
  agility: number;
  discipline: number;
}

export interface DayPlan {
  day: number;
  title: string;
  tasks: { id: string; name: string; target: string; exp: number; stat: keyof PlayerStats }[];
}

export interface GameState {
  name: string;
  level: number;
  exp: number;
  stats: PlayerStats;
  completedQuests: Record<string, string>; // questId -> ISO date
  weeklyCompleted: Record<string, string>; // questId -> ISO week
  dayProgress: Record<number, string[]>; // day -> completed task ids
  currentDay: number;
  lastDailyReset: string; // YYYY-MM-DD
  lastWeeklyReset: string; // YYYY-W##
  workoutLog: { date: string; exercise: string; reps: number; sets: number }[];
}

const todayStr = () => new Date().toISOString().slice(0, 10);
const weekStr = () => {
  const d = new Date();
  const onejan = new Date(d.getFullYear(), 0, 1);
  const week = Math.ceil((((d.getTime() - onejan.getTime()) / 86400000) + onejan.getDay() + 1) / 7);
  return `${d.getFullYear()}-W${week}`;
};

export const expForLevel = (lvl: number) => Math.round(100 * Math.pow(1.18, lvl - 1));

export const rankFor = (lvl: number): Rank => {
  if (lvl >= 40) return "S";
  if (lvl >= 30) return "A";
  if (lvl >= 22) return "B";
  if (lvl >= 15) return "C";
  if (lvl >= 8) return "D";
  return "E";
};

const initialState: GameState = {
  name: "Hunter",
  level: 1,
  exp: 0,
  stats: { strength: 10, endurance: 10, agility: 10, discipline: 10 },
  completedQuests: {},
  weeklyCompleted: {},
  dayProgress: {},
  currentDay: 1,
  lastDailyReset: todayStr(),
  lastWeeklyReset: weekStr(),
  workoutLog: [],
};

const STORAGE_KEY = "solo-leveling-workout-v1";

function loadState(): GameState {
  if (typeof window === "undefined") return initialState;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialState;
    const parsed = JSON.parse(raw) as GameState;
    return { ...initialState, ...parsed };
  } catch {
    return initialState;
  }
}

export const DAILY_QUESTS: QuestDef[] = [
  { id: "dq-pushup", name: "50 Push-ups", detail: "Forge your chest and arms", exp: 20, stat: "strength", type: "daily" },
  { id: "dq-squat", name: "60 Squats", detail: "Awaken the legs", exp: 25, stat: "strength", type: "daily" },
  { id: "dq-plank", name: "2 min Plank", detail: "Iron core", exp: 20, stat: "endurance", type: "daily" },
  { id: "dq-run", name: "Run 2 km", detail: "Hunter's stride", exp: 40, stat: "agility", type: "daily" },
  { id: "dq-stretch", name: "10 min Stretch", detail: "Maintain mobility", exp: 10, stat: "discipline", type: "daily" },
];

export const WEEKLY_MISSIONS: QuestDef[] = [
  { id: "wm-500p", name: "500 Push-ups Total", detail: "Across the week", exp: 120, stat: "strength", type: "weekly" },
  { id: "wm-15k", name: "Run 15 km", detail: "Survival distance", exp: 180, stat: "endurance", type: "weekly" },
  { id: "wm-streak", name: "7-Day Streak", detail: "No rest day", exp: 200, stat: "discipline", type: "weekly" },
];

export const THIRTY_DAYS: DayPlan[] = Array.from({ length: 30 }, (_, i) => {
  const d = i + 1;
  const base = [
    { id: `d${d}-t1`, name: "Push-ups", target: `${20 + d * 2} reps`, exp: 15 + d, stat: "strength" as const },
    { id: `d${d}-t2`, name: "Squats", target: `${25 + d * 2} reps`, exp: 15 + d, stat: "strength" as const },
    { id: `d${d}-t3`, name: "Plank", target: `${30 + d * 5} sec`, exp: 10 + d, stat: "endurance" as const },
    { id: `d${d}-t4`, name: "Run", target: `${1 + Math.floor(d / 3)} km`, exp: 20 + d, stat: "agility" as const },
  ];
  return {
    day: d,
    title: d % 7 === 0 ? `Day ${d} — Boss Trial` : `Day ${d}`,
    tasks: base,
  };
});

interface UseGameReturn {
  state: GameState;
  setName: (n: string) => void;
  completeQuest: (q: QuestDef) => { leveledUp: boolean; newLevel: number } | null;
  completeDayTask: (day: number, taskId: string, exp: number, stat: keyof PlayerStats) => { leveledUp: boolean; newLevel: number } | null;
  logWorkout: (exercise: string, sets: number, reps: number) => { leveledUp: boolean; newLevel: number };
  reset: () => void;
}

export function useGame(): UseGameReturn {
  const [state, setState] = useState<GameState>(initialState);

  useEffect(() => {
    const loaded = loadState();
    // Reset dailies/weeklies if needed
    let mutated = loaded;
    const t = todayStr();
    const w = weekStr();
    if (mutated.lastDailyReset !== t) {
      mutated = { ...mutated, completedQuests: {}, lastDailyReset: t };
    }
    if (mutated.lastWeeklyReset !== w) {
      mutated = { ...mutated, weeklyCompleted: {}, lastWeeklyReset: w };
    }
    setState(mutated);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const grantExp = useCallback((prev: GameState, exp: number, stat: keyof PlayerStats) => {
    let level = prev.level;
    let totalExp = prev.exp + exp;
    let leveledUp = false;
    while (totalExp >= expForLevel(level)) {
      totalExp -= expForLevel(level);
      level += 1;
      leveledUp = true;
    }
    const stats = { ...prev.stats, [stat]: prev.stats[stat] + Math.max(1, Math.round(exp / 10)) };
    return { next: { ...prev, level, exp: totalExp, stats }, leveledUp };
  }, []);

  const completeQuest: UseGameReturn["completeQuest"] = useCallback((q) => {
    let result: { leveledUp: boolean; newLevel: number } | null = null;
    setState((prev) => {
      if (q.type === "daily" && prev.completedQuests[q.id]) return prev;
      if (q.type === "weekly" && prev.weeklyCompleted[q.id]) return prev;
      const { next, leveledUp } = grantExp(prev, q.exp, q.stat);
      const merged: GameState = {
        ...next,
        completedQuests: q.type === "daily" ? { ...next.completedQuests, [q.id]: todayStr() } : next.completedQuests,
        weeklyCompleted: q.type === "weekly" ? { ...next.weeklyCompleted, [q.id]: weekStr() } : next.weeklyCompleted,
      };
      result = { leveledUp, newLevel: merged.level };
      return merged;
    });
    return result;
  }, [grantExp]);

  const completeDayTask: UseGameReturn["completeDayTask"] = useCallback((day, taskId, exp, stat) => {
    let result: { leveledUp: boolean; newLevel: number } | null = null;
    setState((prev) => {
      const doneList = prev.dayProgress[day] ?? [];
      if (doneList.includes(taskId)) return prev;
      const { next, leveledUp } = grantExp(prev, exp, stat);
      const newDoneList = [...doneList, taskId];
      const plan = THIRTY_DAYS[day - 1];
      const advanceDay = newDoneList.length === plan.tasks.length && day === prev.currentDay && day < 30;
      result = { leveledUp, newLevel: next.level };
      return {
        ...next,
        dayProgress: { ...next.dayProgress, [day]: newDoneList },
        currentDay: advanceDay ? day + 1 : next.currentDay,
      };
    });
    return result;
  }, [grantExp]);

  const logWorkout: UseGameReturn["logWorkout"] = useCallback((exercise, sets, reps) => {
    let result = { leveledUp: false, newLevel: 1 };
    setState((prev) => {
      const exp = Math.max(5, Math.round((sets * reps) / 4));
      const { next, leveledUp } = grantExp(prev, exp, "strength");
      result = { leveledUp, newLevel: next.level };
      return {
        ...next,
        workoutLog: [
          { date: new Date().toISOString(), exercise, sets, reps },
          ...next.workoutLog,
        ].slice(0, 50),
      };
    });
    return result;
  }, [grantExp]);

  const setName = (n: string) => setState((p) => ({ ...p, name: n || "Hunter" }));
  const reset = () => setState(initialState);

  return { state, setName, completeQuest, completeDayTask, logWorkout, reset };
}
