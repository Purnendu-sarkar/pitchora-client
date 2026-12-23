import Link from "next/link";
import { Container } from "@/components/shared/container";
import { Logo } from "@/components/shared/logo";

export function SiteFooter() {
  return (
    <footer className="bg-surface-deep text-surface-deep-foreground">
      <Container className="py-12 sm:py-14">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="space-y-3 md:col-span-2">
            <Logo tone="inverse" />
            <p className="max-w-xs text-sm text-surface-deep-foreground/75">
              Make time for the game. Find approved Dhaka turfs, book your
              hour, and turn up ready for kickoff.
            </p>
          </div>

          <div className="space-y-2.5 text-sm">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-lime">
              Discover
            </p>
            <ul className="space-y-2 text-surface-deep-foreground/80">
              <li>
                <Link href="/turfs" className="hover:text-lime">
                  Explore venues
                </Link>
              </li>
              <li>
                <Link href="/how-it-works" className="hover:text-lime">
                  How it works
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5 text-sm">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-lime">
              Pitchora
            </p>
            <ul className="space-y-2 text-surface-deep-foreground/80">
              <li>
                <Link href="/owners" className="hover:text-lime">
                  For venue owners
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-lime">
                  Log in
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-lime">
                  Create account
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-white/10 pt-6 text-xs text-surface-deep-foreground/65 sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} Pitchora. Made for the love of sport.</span>
          <span>Dhaka, Bangladesh</span>
        </div>
      </Container>
    </footer>
  );
}
