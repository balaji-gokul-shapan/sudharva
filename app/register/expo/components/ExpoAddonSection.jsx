"use client";

import React from "react";
import { ADD_ONS, formatMoney } from "../datas/expoData";
import { CheckCheck, Clock01, UserGroupIcon } from "@animateicons/react/huge";
import { MapPin } from "@phosphor-icons/react";


const ExpoAddonSection = ({ selectedAddOns, toggleAddOn }) => {
  return (
    <section>
      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-accent">
        Optional setup
      </p>
      <h2 className="mt-1 text-2xl font-black text-foreground">
        Make the booth work harder.
      </h2>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {ADD_ONS.map(({ id, name, detail, price, Icon }) => {
          const active = selectedAddOns.includes(id);

          return (
            <button
              key={id}
              type="button"
              onClick={() => toggleAddOn(id)}
              className={`flex min-h-32 items-start gap-4 rounded-lg border p-5 text-left transition ${active ? "border-primary bg-primary/5" : "border-border bg-background hover:border-primary/40"}`}
            >
              <span
                className={`grid size-10 shrink-0 place-items-center rounded-md ${active ? "bg-primary text-primary-foreground" : "bg-muted text-primary"}`}
              >
                <Icon size={21} weight="duotone" />
              </span>
              <span className="min-w-0 flex-1">
                <strong className="block text-sm text-foreground">
                  {name}
                </strong>
                <span className="mt-1 block text-xs leading-5 text-ink-soft">
                  {detail}
                </span>
                <span className="mt-3 block text-xs font-bold text-primary">
                  + {formatMoney(price)}
                </span>
              </span>
              <span
                className={`grid size-5 shrink-0 place-items-center rounded-sm border ${active ? "border-primary bg-primary text-white" : "border-border"}`}
              >
                {active && <CheckCheck size={12} weight="bold" />}
              </span>
            </button>
          );
        })}
      </div>
      <div className="mt-6 grid grid-cols-3 gap-3 border-y border-border py-5 text-center text-xs text-ink-soft">
        <span className="flex flex-col items-center">
          <UserGroupIcon size={19} className="mx-auto mb-2 text-primary" />
          12,000+ visitors
        </span>
        <span className="flex flex-col items-center">
          <Clock01 size={19} className="mx-auto mb-2 text-primary" />
          2 Expo days
        </span>
        <span className="flex flex-col items-center">
          <MapPin size={19} className="mx-auto mb-2 text-primary" />
          Ajeya Stadium
        </span>
      </div>
    </section>
  );
};

export default ExpoAddonSection;
