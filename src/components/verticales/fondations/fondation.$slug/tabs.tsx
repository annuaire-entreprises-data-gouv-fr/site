import { useLocation } from "@tanstack/react-router";
import type { ITab } from "#/components/title-section/tabs";
import styles from "#/components/title-section/tabs/styles.module.css";
import TabLink from "#/components/title-section/tabs/tab-link";
import { PrintNever } from "#/components-ui/print-visibility";

const fondationTabs: Pick<ITab, "label" | "to" | "width">[] = [
  { label: "Fiche résumé", to: "/fondation/$slug", width: "80px" },
  { label: "Dirigeants", to: "/fondation/$slug/dirigeants" },
  { label: "Liens", to: "/fondation/$slug/liens" },
  { label: "Documents", to: "/fondation/$slug/documents", width: "95px" },
  {
    label: "Données financières",
    to: "/fondation/$slug/donnees-financieres",
    width: "100px",
  },
];

export const getFondationTabs = (
  fondationRNF: string
): Omit<ITab, "ficheType">[] => {
  const tabs: Omit<ITab, "ficheType">[] = fondationTabs.map((tab) => ({
    ...tab,
    params: { slug: fondationRNF },
    shouldDisplay: true,
  }));

  return tabs;
};

export function TabsFondation({ fondationRNF }: { fondationRNF: string }) {
  const pathname = useLocation({ select: (location) => location.pathname });

  const tabs = getFondationTabs(fondationRNF);

  return (
    <PrintNever>
      <div className={styles.titleTabs}>
        {tabs
          .filter(({ shouldDisplay }) => shouldDisplay)
          .map(({ to, params: tabParams, label, width = "auto" }) => (
            <TabLink
              active={
                pathname.replace(/\/$/, "") ===
                to?.replace("$slug", fondationRNF)
              }
              key={label}
              label={label}
              params={tabParams}
              search={(search) => ({ from: search.from })}
              to={to}
              width={width}
            />
          ))}
      </div>
    </PrintNever>
  );
}
