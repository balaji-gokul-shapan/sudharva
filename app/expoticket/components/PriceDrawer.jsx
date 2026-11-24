"use client";

import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Minus, Plus, ArrowRight, ShieldCheck } from "@phosphor-icons/react";
import { useState } from "react";

export default function PriceDrawer({
  cartOpen,
  setCartOpen,
  setCheckoutOpen,
  setPurchased,
  selectedTickets,
  quantities,
  changeQuantity,
  subtotal,
  fees,
  total,
  totalTickets,
  formatMoney,
}) {
  const [couponCode, setCouponCode] = useState(false);

  return (
    <Drawer
      open={cartOpen}
      onOpenChange={setCartOpen}
      swipeDirection="right"
      showSwipeHandle
    >
      <DrawerContent className="[--drawer-content-width:100%] sm:[--drawer-content-width:28rem]">
        <DrawerHeader className="border-b border-border pb-4 text-left">
          <DrawerTitle className="text-xl font-black">
            Your Expo tickets
          </DrawerTitle>
          <DrawerDescription>
            Review quantities and the payable amount before checkout.
          </DrawerDescription>
        </DrawerHeader>

        <div className="flex-1 overflow-y-auto p-4">
          <div className="space-y-3">
            {selectedTickets.map((ticket) => (
              <div
                key={ticket.id}
                className="rounded-lg border border-border bg-background p-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-bold text-foreground">{ticket.title}</p>
                    <p className="mt-1 text-xs text-ink-soft">
                      {formatMoney(ticket.price)} each
                    </p>
                  </div>
                  <span className="font-black text-primary">
                    {formatMoney(ticket.price * quantities[ticket.id])}
                  </span>
                </div>
                <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-3">
                  <span className="text-xs text-ink-soft">Quantity</span>
                  <div className="inline-flex items-center rounded-md border border-border bg-card p-1">
                    <button
                      type="button"
                      onClick={() => changeQuantity(ticket.id, -1)}
                      className="grid size-8 place-items-center rounded-sm hover:bg-muted"
                      aria-label={`Remove one ${ticket.shortLabel}`}
                    >
                      <Minus size={14} weight="bold" />
                    </button>
                    <span className="w-8 text-center text-sm font-black">
                      {quantities[ticket.id]}
                    </span>
                    <button
                      type="button"
                      disabled={quantities[ticket.id] >= 8}
                      onClick={() => changeQuantity(ticket.id, 1)}
                      className="grid size-8 place-items-center rounded-sm bg-primary text-primary-foreground disabled:opacity-40"
                      aria-label={`Add one ${ticket.shortLabel}`}
                    >
                      <Plus size={14} weight="bold" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <Button
             onClick={() => setCouponCode((prev) => !prev)}
            className="flex justify-between gap-4 my-4"
          >
            <span className="text-ink-soft">Apply coupon code</span>
            <strong></strong>
          </Button>
          {couponCode && (
          <div className="flex flex-1">
            <input
              type="text"
              placeholder="Enter coupon code"
              className="flex-1 rounded-md border border-border bg-card p-2 text-sm"
            />
            <button
              type="button"
              className="ml-2 rounded-md bg-primary px-4 py-2 text-sm font-bold text-primary-foreground hover:bg-primary/90"
            >
              Apply
            </button>
          </div>
          )}

          <div className="mt-5 space-y-3 border-t border-border pt-5 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-ink-soft">Subtotal</span>
              <strong>{formatMoney(subtotal)}</strong>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-ink-soft">Booking fee (2.5%)</span>
              <strong>{formatMoney(fees)}</strong>
            </div>
            {/* <div className="flex justify-between gap-4"><span className="text-ink-soft">Apply coupon code</span><strong>{formatMoney(discount)}</strong></div> */}
            <div className="flex justify-between gap-4 border-t border-border pt-3 text-base">
              <span className="font-black">Total</span>
              <strong className="text-lg text-primary">
                {formatMoney(total)}
              </strong>
            </div>
          </div>
        </div>

        <DrawerFooter className="border-t border-border pt-4">
          <button
            type="button"
            disabled={totalTickets === 0}
            onClick={() => {
              setCartOpen(false);
              setPurchased(false);
              setCheckoutOpen(true);
            }}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-primary px-5 text-sm font-bold text-primary-foreground transition hover:bg-primary/90 disabled:opacity-40"
          >
            Continue to pay {formatMoney(total)} <ArrowRight size={17} />
          </button>
          <p className="flex items-center justify-center gap-2 text-[11px] text-ink-soft">
            <ShieldCheck size={15} /> Digital tickets issued after payment
          </p>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
