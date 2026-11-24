"use client";

import CountdownTimer from "@/components/utilities/CountdownTimer";
import { useEffect, useState } from "react";

const MARATHON_DATE = "2027-01-24T05:30:00+05:30";
const EVENT_DATE = new Date(MARATHON_DATE).getTime();
const DAY_IN_MS = 24 * 60 * 60 * 1000;
const HOUR_IN_MS = 60 * 60 * 1000;
const MINUTE_IN_MS = 60 * 1000;

function getTimeRemaining(now) {
  const remaining = Math.max(0, EVENT_DATE - now);

  return {
    days: Math.floor(remaining / DAY_IN_MS),
    hours: Math.floor((remaining % DAY_IN_MS) / HOUR_IN_MS),
    minutes: Math.floor((remaining % HOUR_IN_MS) / MINUTE_IN_MS),
    seconds: Math.floor((remaining % MINUTE_IN_MS) / 1000),
  };
}

export default function RaceCountdown() {
  const [timeRemaining, setTimeRemaining] = useState(null);

  useEffect(() => {
    const updateCountdown = () =>
      setTimeRemaining(getTimeRemaining(Date.now()));

    updateCountdown();
    const intervalId = window.setInterval(updateCountdown, 1000);

    return () => window.clearInterval(intervalId);
  }, []);

  return (
    <div
      role="timer"
      aria-label="Countdown to Sudharva Marathon on 24 January 2027"
      aria-live="off"
      className="rounded-3xl border border-primary-foreground/15 bg-primary p-4 shadow-xl shadow-primary/15 sm:p-5"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary-foreground/65">
            The starting line awaits
          </p>
          <p className="mt-1 text-base font-bold text-primary-foreground sm:text-lg">
            Sunday, 24 January 2027
          </p>
        </div>
        <span className="rounded-xl border border-primary-foreground/15 bg-primary-foreground/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-primary-foreground/80">
          Avadi, Chennai
        </span>
      </div>

      <div className="mt-5 flex justify-center">
        <CountdownTimer
          target={MARATHON_DATE}
          variant="hero"
          className="max-w-full rounded-2xl border-primary-foreground/20 bg-primary-foreground/10 px-3 py-3 [&_[role=timer]]:text-primary-foreground sm:px-5"
        />
      </div>
      {/* <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] sm:text-xs">
                   {MARATHON_DISPLAY_DATE}
                    </p> */}
      <p className="mt-3 text-center text-xs text-primary-foreground/65">
        {timeRemaining &&
        Object.values(timeRemaining).every((unit) => unit === 0)
          ? "Race day is here. Make every stride count."
          : "Every day is a chance to get race-ready."}
      </p>
    </div>
  );
}
