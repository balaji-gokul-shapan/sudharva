import Image from "next/image";
import { FlickeringGrid } from "@/components/animation/flickering-grid";
import ResetHomeLink from "@/app/components/ResetHomeLink";

export default function RegisterShell({ children }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-border bg-surface">
        <div className="container-page flex min-h-19 items-center justify-between gap-3 sm:min-h-20">
          <ResetHomeLink
            aria-label="Sudharva Marathon home"
            className="flex shrink-0 flex-col items-center"
          >
            <Image
              src="/image/cta/logo.png"
              alt="Sudharva Marathon"
              width={190}
              height={49}
              priority
              sizes="(max-width: 374px) 112px, (max-width: 639px) 128px, (max-width: 1023px) 160px, 192px"
              className="h-auto w-28 max-w-full min-[375px]:w-32 sm:w-40 lg:w-48"
              style={{ height: "auto" }}
            />
            <span className="mt-0.5 block max-w-full px-1 text-center text-[7px] font-bold uppercase leading-none tracking-[0.12em] text-ink-soft min-[375px]:text-[8px] sm:mt-1 sm:text-[10px]">
              Run Against Diabetes
            </span>
          </ResetHomeLink>
          <ResetHomeLink className="whitespace-nowrap text-xs font-semibold text-ink-soft transition-colors hover:text-accent sm:text-sm">
            Back to website
          </ResetHomeLink>
        </div>
      </header>

      <main className="relative isolate flex flex-1 overflow-hidden bg-background">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <FlickeringGrid
            className="absolute inset-0 h-full w-full mask-[radial-gradient(ellipse_at_center,black_0%,transparent_100%)]"
            squareSize={4}
            gridGap={6}
            color="#60A5FA"
            darkColor="#2563EB"
            maxOpacity={0.5}
            flickerChance={0.1}
          />
        </div>

        <div className="pointer-events-none absolute -right-24 -top-24 z-0 h-72 w-72 rounded-full bg-accent/10 blur-3xl" />

        <section className="relative z-10 flex flex-1 flex-col overflow-x-clip">
          <div className="container-page flex flex-1 flex-col items-center justify-center py-4 sm:py-8">
            {children}
          </div>
        </section>
      </main>
    </div>
  );
}
