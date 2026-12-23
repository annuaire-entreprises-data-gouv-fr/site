import { Header } from "#/components/header/header";

export function FondationHeader() {
  return (
    <Header
      searchPath="/rechercher/fondations"
      searchPlaceholder="Chercher un fonds ou une fondation"
      useAgentBanner={true}
      useAgentCTA={true}
      useSearchBar={true}
    />
  );
}
