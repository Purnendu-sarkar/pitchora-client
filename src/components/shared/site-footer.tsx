import { Container } from "@/components/shared/container";

export function SiteFooter() {
  return (
    <footer className="bg-surface-deep text-surface-deep-foreground">
      <Container className="flex flex-col gap-2 py-6 text-sm sm:flex-row sm:items-center sm:justify-between">
        <span className="font-semibold">Pitchora</span>
        <span className="text-surface-deep-foreground/75">
          Find your turf. Book your hour. Play your game.
        </span>
      </Container>
    </footer>
  );
}
