import { createFileRoute } from "@tanstack/react-router";
import { DisclosureGame } from "@/components/disclosure-game";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  return <DisclosureGame />;
}
