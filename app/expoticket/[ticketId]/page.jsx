import Link from "next/link";
import { notFound } from "next/navigation";
import RegisterShell from "../../register/RegisterShell";
import { getTicketById, formatTicketMoney } from "../ticketData";
import TicketPurchaseControls from "../components/TicketPurchaseControls";

export function generateStaticParams() {
  return ["day-pass", "weekend-pass", "family-pack"].map((ticketId) => ({
    ticketId,
  }));
}

export const metadata = {
  title: "Expo Ticket - Sudharva Expo",
  description: "View Sudharva Expo ticket access, benefits, and pricing.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function ExpoTicketDetailPage({ params }) {
  const { ticketId } = await params;
  const ticket = getTicketById(ticketId);

  if (!ticket) notFound();

  return (
    <RegisterShell>
      <main className="w-full max-w-4xl py-6 sm:py-10">
        <Link
          href="/expoticket"
          className="text-sm font-bold text-ink-soft transition hover:text-primary"
        >
          Back to all tickets
        </Link>
        <section className="mt-5 overflow-hidden rounded-lg border border-border bg-card shadow-xl">
          <div className="bg-primary p-7 text-primary-foreground sm:p-10">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-primary-foreground/70">
              Sudharva Expo 2027 · {ticket.shortLabel}
            </p>
            <h1 className="mt-3 font-serif text-primary-foreground text-3xl font-bold sm:text-5xl">
              {ticket.title}
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-primary-foreground/80">
              {ticket.description}
            </p>
          </div>
          <div className="grid gap-8 p-7 sm:p-10 lg:grid-cols-[1fr_auto] lg:items-start">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-accent">
                Ticket benefits
              </p>
              <ul className="mt-4 space-y-3 text-sm text-foreground">
                {ticket.benefits.map((benefit) => (
                  <li key={benefit}>✓ {benefit}</li>
                ))}
              </ul>
              <p className="mt-6 text-sm text-ink-soft">{ticket.access}</p>
              <p className="mt-1 text-sm text-ink-soft">{ticket.zone}</p>
            </div>
            <div className="min-w-64 rounded-lg border border-border bg-background p-5 text-center">
              <p className="text-xs font-bold uppercase tracking-wider text-ink-soft">
                Ticket price
              </p>
              <p className="mt-2 text-4xl font-black text-primary">
                {formatTicketMoney(ticket.price)}
              </p>
              <div className="mt-5">
                <TicketPurchaseControls ticket={ticket} />
              </div>
              {/* <Link
                href="/expoticket"
                className="mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-md bg-primary px-5 text-sm font-bold text-primary-foreground hover:bg-primary/90"
              >
                Choose quantity
              </Link> */}
            </div>
          </div>
        </section>
      </main>
    </RegisterShell>
  );
}