"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Minus, Plus } from "@phosphor-icons/react";
import CartButton from "./CartButton";
import PriceDrawer from "./PriceDrawer";
import { TICKETS, formatTicketMoney } from "../ticketData";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  changeTicketQuantity,
  selectExpoCartQuantities,
} from "@/store/slices/expo/expoCartSlice";

export default function TicketPurchaseControls({ ticket }) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const quantities = useAppSelector(selectExpoCartQuantities);
  const [cartOpen, setCartOpen] = useState(false);
  const quantity = quantities[ticket.id] || 0;
  const selectedTickets = TICKETS.filter((item) => quantities[item.id] > 0);
  const totalTickets = selectedTickets.reduce(
    (total, item) => total + quantities[item.id],
    0,
  );
  const subtotal = selectedTickets.reduce(
    (total, item) => total + item.price * quantities[item.id],
    0,
  );
  const fees = Math.round(subtotal * 0.025);
  const total = subtotal + fees;

  const changeQuantity = (ticketId, amount) => {
    dispatch(changeTicketQuantity({ ticketId, amount }));
  };

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="grid w-full grid-cols-[44px_minmax(44px,1fr)_44px] items-center rounded-md border border-border bg-background p-1">
        <button
          type="button"
          onClick={() => changeQuantity(ticket.id, -1)}
          disabled={quantity === 0}
          className="grid size-10 place-items-center justify-self-start rounded-sm transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-35"
          aria-label={`Remove one ${ticket.shortLabel}`}
        >
          <Minus size={15} weight="bold" />
        </button>
        <span className="w-full text-center text-sm font-black text-foreground" aria-live="polite">
          {quantity}
        </span>
        <button
          type="button"
          onClick={() => changeQuantity(ticket.id, 1)}
          disabled={quantity >= 8}
          className="grid size-10 place-items-center justify-self-end rounded-sm bg-primary text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-35"
          aria-label={`Add one ${ticket.shortLabel}`}
        >
          <Plus size={15} weight="bold" />
        </button>
      </div>

      <CartButton
        totalTickets={totalTickets}
        total={total}
        onClick={() => setCartOpen(true)}
      />

      <PriceDrawer
        cartOpen={cartOpen}
        setCartOpen={setCartOpen}
        setCheckoutOpen={() => router.push("/expoticket")}
        setPurchased={() => {}}
        selectedTickets={selectedTickets}
        quantities={quantities}
        changeQuantity={changeQuantity}
        subtotal={subtotal}
        fees={fees}
        total={total}
        totalTickets={totalTickets}
        formatMoney={formatTicketMoney}
      />
    </div>
  );
}
