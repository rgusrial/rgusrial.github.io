import { useEffect, useState } from "react";

export interface Notice {
  id: number;
  title: string;
  message: string;
  kind: "quest" | "levelup" | "mission";
}

export function NotificationStack({ notices, onDismiss }: { notices: Notice[]; onDismiss: (id: number) => void }) {
  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {notices.map((n) => (
        <NoticeCard key={n.id} notice={n} onDismiss={() => onDismiss(n.id)} />
      ))}
    </div>
  );
}

function NoticeCard({ notice, onDismiss }: { notice: Notice; onDismiss: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDismiss, 3500);
    return () => clearTimeout(t);
  }, [onDismiss]);

  const isLevel = notice.kind === "levelup";
  return (
    <div
      className={`glass-panel holo-border corner-cuts p-4 animate-slide-in-top pointer-events-auto ${
        isLevel ? "animate-pulse-glow" : ""
      }`}
    >
      <div className={`text-[10px] tracking-[0.4em] mb-1 ${isLevel ? "arcane-text" : "neon-text"}`}>
        [ {isLevel ? "LEVEL UP" : notice.kind === "mission" ? "MISSION" : "QUEST"} ]
      </div>
      <div className="font-display tracking-widest text-lg">{notice.title}</div>
      <div className="text-xs text-muted-foreground mt-1">{notice.message}</div>
    </div>
  );
}

export function LevelUpOverlay({ level, onDone }: { level: number; onDone: () => void }) {
  const [show, setShow] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => { setShow(false); onDone(); }, 1700);
    return () => clearTimeout(t);
  }, [onDone]);
  if (!show) return null;
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center pointer-events-none">
      <div className="absolute inset-0 bg-arcane/10 animate-flicker" />
      <div className="relative">
        <div className="absolute inset-0 rounded-full bg-accent/40 blur-3xl animate-level-up" />
        <div className="relative text-center animate-level-up">
          <div className="text-xs tracking-[0.6em] arcane-text mb-2">[ SYSTEM ]</div>
          <div className="text-6xl md:text-8xl font-display neon-text">LEVEL UP</div>
          <div className="text-3xl font-display arcane-text mt-2">Lv. {level}</div>
        </div>
      </div>
    </div>
  );
}
