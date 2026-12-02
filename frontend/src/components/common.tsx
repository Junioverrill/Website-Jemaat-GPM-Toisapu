import { useEffect, useRef, useState, type ReactNode } from "react";
import { animate, motion, useInView } from "motion/react";
import { cn } from "@/lib/utils";
import { initials } from "@/lib/format";

export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function AnimatedNumber({ value, className, testId }: { value: number; className?: string; testId?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, value, {
      duration: 1.4,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = Math.round(v).toLocaleString("id-ID");
      },
    });
    return () => controls.stop();
  }, [value, inView]);
  return (
    <span ref={ref} className={className} data-testid={testId}>
      {value.toLocaleString("id-ID")}
    </span>
  );
}

function diffParts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { hari: Math.floor(s / 86400), jam: Math.floor((s % 86400) / 3600), menit: Math.floor((s % 3600) / 60), detik: s % 60 };
}

export function Countdown({ target, dark = false, testId }: { target: Date; dark?: boolean; testId?: string }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const ms = target.getTime() - now;
  if (ms <= 0) {
    return (
      <div
        data-testid={testId}
        className={cn(
          "inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold",
          dark ? "bg-white/15 text-[#CFE8D6]" : "bg-[#E8ECE1] text-sage",
        )}
      >
        <span className={cn("size-2 rounded-full animate-pulse-ring", dark ? "bg-[#8FBF9F]" : "bg-sage")} /> Sedang berlangsung
      </div>
    );
  }
  const p = diffParts(ms);
  return (
    <div data-testid={testId} className="grid grid-cols-4 gap-2">
      {(Object.entries(p) as [string, number][]).map(([k, v]) => (
        <div
          key={k}
          className={cn(
            "rounded-xl px-2 py-2 text-center",
            dark ? "bg-white/10 text-white" : "bg-sand text-foreground",
          )}
        >
          <div className="font-heading text-2xl font-semibold tabular-nums leading-none">{String(v).padStart(2, "0")}</div>
          <div className={cn("mt-1 text-[10px] uppercase tracking-[0.12em]", dark ? "text-white/70" : "text-muted-foreground")}>{k}</div>
        </div>
      ))}
    </div>
  );
}

export function PersonPhoto({ name, src, className }: { name: string; src: string; className?: string }) {
  if (src) {
    return <img src={src} alt={name} className={cn("object-cover", className)} loading="lazy" />;
  }
  return (
    <div
      className={cn(
        "flex items-center justify-center bg-gradient-to-br from-clay via-terracotta to-sage font-heading font-semibold text-white",
        className,
      )}
      aria-label={name}
    >
      {initials(name)}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("skeleton", className)} />;
}

export function EmptyState({ title, text, testId }: { title: string; text?: string; testId?: string }) {
  return (
    <div data-testid={testId} className="rounded-2xl border border-dashed border-[#CFBEAB] bg-white/60 px-6 py-12 text-center">
      <p className="font-heading text-lg text-foreground">{title}</p>
      {text && <p className="mt-1 text-sm text-muted-foreground">{text}</p>}
    </div>
  );
}

export function FilterPills({
  options,
  value,
  onChange,
  layoutId,
  testPrefix,
}: {
  options: { value: string; label: string }[];
  value: string;
  onChange: (v: string) => void;
  layoutId: string;
  testPrefix: string;
}) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            onClick={() => onChange(o.value)}
            data-testid={`${testPrefix}-${o.value ? o.value.toLowerCase().replace(/[^a-z0-9]+/g, "-") : "semua"}`}
            className={cn(
              "relative shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors duration-200",
              active ? "text-white" : "text-[#4A3F36] hover:bg-sand",
            )}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                className="absolute inset-0 rounded-full bg-terracotta"
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
              />
            )}
            <span className="relative">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}
