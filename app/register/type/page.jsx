import Link from "next/link";
import { UserGroupIcon, UserIcon } from "@animateicons/react/huge";
import RegisterShell from "../RegisterShell";

export const metadata = {
  title: "Registration Type - Sudharva Marathon",
  description:
    "Choose whether you want to register as an individual or organisation participant.",
  robots: {
    index: false,
    follow: false,
  },
};

export const instant = false;

export default function RegisterTypePage() {
  return (
    <RegisterShell>
      <div className="w-full max-w-3xl rounded-2xl border border-border/70 bg-surface/90 p-6 shadow-xl backdrop-blur sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
          Registration Type
        </p>
        <h1 className="mt-2 text-2xl font-bold text-ink sm:text-3xl">
          Choose how you want to register
        </h1>
        <p className="mt-2 text-sm text-ink-soft sm:text-base">
          Select Individual if you are registering yourself. Select Organisation
          for company or team registrations.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <Link
            href="/register"
            className="group rounded-xl border border-border bg-background px-5 py-6 transition hover:border-accent/70 hover:shadow-md"
          >
            <UserIcon className="mb-3 size-12 rounded-full bg-primary/10 p-3 text-ink transition-colors group-hover:text-accent" />
            <h2 className="text-lg font-semibold text-ink group-hover:text-accent">
              Individual
            </h2>
            <p className="mt-2 text-sm text-ink-soft">
              Continue with the existing participant registration flow.
            </p>
          </Link>

          <Link
            href="/register/organisation"
            className="group rounded-xl border border-border bg-background px-5 py-6 transition hover:border-accent/70 hover:shadow-md"
          >
            <UserGroupIcon className="mb-3 size-12 rounded-full bg-primary/10 p-3 text-ink transition-colors group-hover:text-accent" />
            <h2 className="text-lg font-semibold text-ink group-hover:text-accent">
              Organisation
            </h2>
            <p className="mt-2 text-sm text-ink-soft">
              Register your company, organization, or team under one page.
            </p>
          </Link>
        </div>
      </div>
    </RegisterShell>
  );
}
