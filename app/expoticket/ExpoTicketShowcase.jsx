"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import gsap from "gsap";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  Minus,
  Plus,
  ShieldCheck,
  Sparkle,
  Storefront,
  Ticket,
  X,
} from "@phosphor-icons/react";
import ExpoTicketCard from "./components/ExpoTicketCard";
import PriceDrawer from "./components/PriceDrawer";
import {
  TICKETS as SAMPLE_TICKETS,
  formatTicketMoney as formatMoney,
} from "./ticketData";
import CartButton from "./components/CartButton";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  changeTicketQuantity,
  selectExpoCartQuantities,
} from "@/store/slices/expo/expoCartSlice";

export default function ExpoTicketShowcase() {
  const rootRef = useRef(null);
  const dispatch = useAppDispatch();
  const quantities = useAppSelector(selectExpoCartQuantities);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [purchased, setPurchased] = useState(false);
  const [buyer, setBuyer] = useState({ name: "", email: "", phone: "" });
  const [checkoutError, setCheckoutError] = useState("");
  const prefersReducedMotion = useReducedMotion();
  const selectedTickets = SAMPLE_TICKETS.filter(
    (ticket) => quantities[ticket.id] > 0,
  );
  const totalTickets = selectedTickets.reduce(
    (total, ticket) => total + quantities[ticket.id],
    0,
  );
  const subtotal = selectedTickets.reduce(
    (total, ticket) => total + ticket.price * quantities[ticket.id],
    0,
  );
  const fees = Math.round(subtotal * 0.025);
  const total = subtotal + fees;

  useEffect(() => {
    if (prefersReducedMotion || !rootRef.current) return;

    const context = gsap.context(() => {
      gsap.from("[data-ticket-reveal]", {
        y: 24,
        autoAlpha: 0,
        duration: 0.65,
        stagger: 0.1,
        ease: "power3.out",
      });
    }, rootRef);

    return () => context.revert();
  }, [prefersReducedMotion]);

  const changeQuantity = (ticketId, amount) => {
    dispatch(changeTicketQuantity({ ticketId, amount }));
  };

  const updateBuyer = (event) => {
    setBuyer((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
    setCheckoutError("");
  };

  const completeSamplePurchase = (event) => {
    event.preventDefault();
    if (
      !buyer.name.trim() ||
      !/^\S+@\S+\.\S+$/.test(buyer.email) ||
      !buyer.phone.trim()
    ) {
      setCheckoutError("Enter your name, valid email, and phone number.");
      return;
    }
    setPurchased(true);
  };

  return (
    <div ref={rootRef} className="container-page py-3 sm:py-6">
      <div
        data-ticket-reveal
        className="mb-6 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"
      >
        <div>
          <a
            href="/expo"
            className="inline-flex items-center gap-2 text-xs font-bold text-ink-soft transition-colors hover:text-primary"
          >
            <ArrowLeft size={15} /> Back to Expo
          </a>
          <p className="mt-5 inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-accent">
            <Sparkle size={14} weight="fill" /> Expo admission
          </p>
          <h1 className="mt-2 font-serif text-3xl font-bold text-foreground sm:text-4xl lg:text-5xl">
            Choose your Expo experience.
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-ink-soft">
            Pick a pass, set the quantity, and continue with buyer details. Your
            digital tickets are issued after payment confirmation.
          </p>
        </div>
        <div className="flex flex-col gap-2">
            <div className="flex shrink-0 items-center gap-2 rounded-md border border-border bg-card px-4 py-3 text-xs text-ink-soft shadow-sm">
          <Storefront size={20} className="text-primary" />
          <span>
            <strong className="block text-foreground">Ajeya Stadium</strong>
            23-24 January 2027
          </span>
        </div>
         <CartButton
          totalTickets={totalTickets}
          total={total}
          setCartOpen={setCartOpen}
        />
        </div>
        {/* <button
          type="button"
          disabled={totalTickets === 0}
          onClick={() => setCartOpen(true)}
          className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-md border border-border bg-card px-4 text-sm font-bold text-foreground shadow-sm transition hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-45"
          aria-label={`Pay for ${totalTickets} selected ticket${totalTickets === 1 ? "" : "s"}`}
        >
          <ShoppingCart01Icon size={20} className="text-primary" />
          <span>{totalTickets} {totalTickets === 1 ? "item" : "items"}</span>
          {totalTickets > 0 ? (
            <span className="border-l border-border pl-2 text-primary">
              {formatMoney(total)}
            </span>
          ) : null}
          <ArrowRight size={15} />
        </button> */}
       
      </div>

      {/* <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]"> */}
      <div className="grid gap-5 md:grid-cols-3">
        {SAMPLE_TICKETS.map((ticket) => (
          <div key={ticket.id} data-ticket-reveal className="min-w-0">
            <ExpoTicketCard
              ticket={ticket}
              quantity={quantities[ticket.id] || 0}
              onDecrease={() => changeQuantity(ticket.id, -1)}
              onIncrease={() => changeQuantity(ticket.id, 1)}
            />
          </div>
        ))}
      </div>

      {/* <aside data-ticket-reveal className="rounded-lg border border-border bg-card p-5 shadow-lg lg:sticky lg:top-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-accent">Order summary</p>
              <h2 className="mt-1 text-xl font-black text-foreground">Your tickets</h2>
            </div>
            <Ticket size={24} className="text-primary" weight="duotone" />
          </div>

          <div className="mt-5 space-y-3 border-y border-border py-4">
            {selectedTickets.length ? selectedTickets.map((ticket) => (
              <div key={ticket.id} className="flex items-start justify-between gap-4 text-sm">
                <span className="text-ink-soft">{ticket.shortLabel} × {quantities[ticket.id]}</span>
                <strong className="text-foreground">{formatMoney(ticket.price * quantities[ticket.id])}</strong>
              </div>
            )) : <p className="text-sm text-ink-soft">Choose at least one ticket to continue.</p>}
          </div>

          <div className="space-y-2 py-4 text-sm">
            <div className="flex justify-between"><span className="text-ink-soft">Subtotal</span><span>{formatMoney(subtotal)}</span></div>
            <div className="flex justify-between"><span className="text-ink-soft">Booking fee</span><span>{formatMoney(fees)}</span></div>
            <div className="flex justify-between border-t border-border pt-3 text-base font-black"><span>Total</span><span className="text-primary">{formatMoney(total)}</span></div>
          </div>

          <button
            type="button"
            disabled={totalTickets === 0}
            onClick={() => {
              setPurchased(false);
              setCheckoutOpen(true);
            }}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-primary px-5 text-sm font-bold text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Buy {totalTickets || ""} ticket{totalTickets === 1 ? "" : "s"} <ArrowRight size={17} />
          </button>
          <p className="mt-3 flex items-center justify-center gap-2 text-[11px] text-ink-soft"><ShieldCheck size={15} /> Secure checkout and digital delivery</p>
        </aside> */}
      {/* </div> */}

      <PriceDrawer
        cartOpen={cartOpen}
        setCartOpen={setCartOpen}
        setCheckoutOpen={setCheckoutOpen}
        setPurchased={setPurchased}
        selectedTickets={selectedTickets}
        quantities={quantities}
        changeQuantity={changeQuantity}
        subtotal={subtotal}
        fees={fees}
        total={total}
        totalTickets={totalTickets}
        formatMoney={formatMoney}
      />

      <AnimatePresence>
        {checkoutOpen && (
          <motion.div
            className="fixed inset-0 z-120 grid place-items-center bg-foreground/70 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={() => setCheckoutOpen(false)}
            role="presentation"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="ticket-checkout-title"
              className="w-full max-w-md rounded-lg border border-border bg-card p-6 shadow-2xl sm:p-7"
              initial={
                prefersReducedMotion
                  ? false
                  : { opacity: 0, y: 24, scale: 0.97 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              onMouseDown={(event) => event.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-accent">
                    Ticket checkout
                  </p>
                  <h2
                    id="ticket-checkout-title"
                    className="mt-1 text-2xl font-black text-foreground"
                  >
                    {purchased ? "Tickets reserved" : "Buyer details"}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setCheckoutOpen(false)}
                  className="grid size-9 place-items-center rounded-md hover:bg-muted"
                  aria-label="Close checkout"
                >
                  <X size={18} />
                </button>
              </div>

              {purchased ? (
                <div className="py-7 text-center">
                  <CheckCircle
                    size={52}
                    weight="duotone"
                    className="mx-auto text-success"
                  />
                  <p className="mt-4 font-bold text-foreground">
                    Your sample order is complete.
                  </p>
                  <p className="mt-2 text-sm leading-6 text-ink-soft">
                    In the live flow, {formatMoney(total)} would be charged
                    securely and the tickets would be emailed to {buyer.email}.
                  </p>
                  <button
                    type="button"
                    onClick={() => setCheckoutOpen(false)}
                    className="mt-6 inline-flex min-h-11 items-center justify-center rounded-md bg-primary px-5 text-sm font-bold text-primary-foreground"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={completeSamplePurchase}
                  className="mt-6 space-y-4"
                >
                  <label className="block text-sm font-bold text-foreground">
                    Full name
                    <input
                      name="name"
                      value={buyer.name}
                      onChange={updateBuyer}
                      className="mt-2 min-h-11 w-full rounded-md border border-border bg-background px-4 text-sm font-normal outline-none focus:border-primary"
                    />
                  </label>
                  <label className="block text-sm font-bold text-foreground">
                    Email address
                    <input
                      name="email"
                      type="email"
                      value={buyer.email}
                      onChange={updateBuyer}
                      className="mt-2 min-h-11 w-full rounded-md border border-border bg-background px-4 text-sm font-normal outline-none focus:border-primary"
                    />
                  </label>
                  <label className="block text-sm font-bold text-foreground">
                    Phone number
                    <input
                      name="phone"
                      type="tel"
                      value={buyer.phone}
                      onChange={updateBuyer}
                      className="mt-2 min-h-11 w-full rounded-md border border-border bg-background px-4 text-sm font-normal outline-none focus:border-primary"
                    />
                  </label>
                  {checkoutError ? (
                    <p
                      role="alert"
                      className="text-sm font-semibold text-destructive"
                    >
                      {checkoutError}
                    </p>
                  ) : null}
                  <div className="flex items-center justify-between border-t border-border pt-4">
                    <span className="text-sm text-ink-soft">Payable now</span>
                    <strong className="text-lg text-primary">
                      {formatMoney(total)}
                    </strong>
                  </div>
                  <button
                    type="submit"
                    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-primary text-sm font-bold text-primary-foreground"
                  >
                    Complete sample purchase <ArrowRight size={17} />
                  </button>
                  <p className="text-center text-[11px] text-ink-soft">
                    Demo only. No payment is collected.
                  </p>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
