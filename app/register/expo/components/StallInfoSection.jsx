import React from "react";
import { motion } from "framer-motion";
import { BOOTHS, formatMoney } from "../datas/expoData";
import { useState } from "react";
import { useReducedMotion } from "framer-motion";
import { CheckCheck, CheckCheckIcon } from "@animateicons/react/huge";

const StallInfoSection = ({
  selectedBoothId,
  setSelectedBoothId,
  prefersReducedMotion,
}) => {
  return (
    <section>
      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-accent">
        Available sample inventory
      </p>
      <h2 className="mt-1 text-2xl font-black text-foreground">
        Pick your starting position.
      </h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {BOOTHS.map((booth) => {
          const active = booth.id === selectedBoothId;
          return (
            <motion.button
              key={booth.id}
              type="button"
              whileHover={prefersReducedMotion ? undefined : { y: -3 }}
              onClick={() => setSelectedBoothId(booth.id)}
              className={`relative min-h-28 overflow-hidden rounded-lg border p-4 text-left transition ${active ? "border-primary bg-primary/5 shadow-md" : "border-border bg-background hover:border-primary/40"}`}
            >
              <span
                className="absolute inset-y-0 left-0 w-1"
                style={{ background: booth.color }}
              />
              <div className="flex items-start justify-between gap-3">
                <span className="text-xl font-black text-foreground">
                  {booth.id}
                </span>
                <span
                  className={`grid size-6 place-items-center rounded-full border ${active ? "border-primary bg-primary text-white" : "border-border"}`}
                >
                  {active && <CheckCheckIcon size={13} weight="bold" />}
                </span>
              </div>
              <p
                className="mt-2 text-sm font-bold"
                style={{ color: booth.color }}
              >
                {booth.zone}
              </p>
              <p className="mt-1 truncate text-xs text-ink-soft">
                {booth.size} · {booth.position}
              </p>
              <p className="mt-2 text-sm font-black text-foreground">
                {formatMoney(booth.price)}{" "}
                <span className="font-normal text-ink-soft">/ 2 days</span>
              </p>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
};

export default StallInfoSection;
