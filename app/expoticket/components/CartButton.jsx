"use client";

import { ArrowRight02, ShoppingCart01Icon } from "@animateicons/react/huge";
import { formatTicketMoney } from "../ticketData";

export default function CartButton({ totalTickets, total, setCartOpen, onClick }) {
  return (
    <button
      type="button"
      disabled={totalTickets === 0}
      onClick={onClick || (() => setCartOpen?.(true))}
      className="inline-flex min-h-11 shrink-0 items-center justify-between gap-2 rounded-md border border-border bg-accent px-4 text-sm font-bold text-primary-foreground shadow-sm transition hover:border-primary hover:text-primary-foreground disabled:cursor-not-allowed disabled:opacity-45"
      aria-label={`Pay for ${totalTickets} selected ticket${totalTickets === 1 ? "" : "s"}`}
    >
      <ShoppingCart01Icon size={20} className="text-primary-foreground" />
      <span>
        {totalTickets} {totalTickets === 1 ? "item" : "items"}
      </span>
     <div className="flex items-center gap-2">
         {totalTickets > 0 ? (
        <span className="border-l border-border pl-2 text-primary-foreground">
          {formatTicketMoney(total)}
        </span>
      ) : null}
      <ArrowRight02 size={15} />
     </div>
    </button>
  );
}
