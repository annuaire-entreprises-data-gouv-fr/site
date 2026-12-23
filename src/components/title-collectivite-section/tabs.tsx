import { useLocation } from "@tanstack/react-router";
import { PrintNever } from "#/components-ui/print-visibility";
import type { IUniteLegale } from "#/models/core/types";
import type { ITab } from "../title-section/tabs";
import styles from "../title-section/tabs/styles.module.css";
import TabLink from "../title-section/tabs/tab-link";

const collectiviteTabs: Pick<
  ITab,
  "label" | "to" | "width" | "shouldDisplay"
>[] = [
  {
    to: "/collectivite/$slug/identite",
    label: "Identité de la collectivité",
    shouldDisplay: true,
  },
  {
    to: "/collectivite/$slug/amenagement-et-batiment",
    label: "Aménagement et bâtiment",
    shouldDisplay: true,
  },
  {
    to: "/collectivite/$slug/urbanisme",
    label: "Urbanisme",
    shouldDisplay: true,
  },
  {
    to: "/collectivite/$slug/transport" as any,
    label: "Transport",
    shouldDisplay: false,
  },
  {
    to: "/collectivite/$slug/education" as any,
    label: "Éducation",
    shouldDisplay: false,
  },
  {
    to: "/collectivite/$slug/environnement" as any,
    label: "Environnement",
    shouldDisplay: false,
  },
  {
    to: "/collectivite/$slug/elections" as any,
    label: "Élections",
    shouldDisplay: false,
  },
  {
    to: "/collectivite/$slug/economie-locale",
    label: "Économie locale",
    shouldDisplay: true,
  },
  {
    to: "/collectivite/$slug/demographie" as any,
    label: "Démographie",
    shouldDisplay: false,
  },
  {
    to: "/collectivite/$slug/finances",
    label: "Finances",
    shouldDisplay: true,
  },
];

export const getCollectiviteTabs = (
  uniteLegale: IUniteLegale
): Omit<ITab, "ficheType">[] =>
  collectiviteTabs.map((tab) => ({
    ...tab,
    params: { slug: uniteLegale.siren },
  }));

export function TabsCollectivite({
  uniteLegale,
}: {
  uniteLegale: IUniteLegale;
}) {
  const pathname = useLocation({ select: (location) => location.pathname });

  const tabs = getCollectiviteTabs(uniteLegale);

  return (
    <PrintNever>
      <div className={styles.titleTabs}>
        {tabs
          .filter(({ shouldDisplay }) => shouldDisplay)
          .map(({ to, params: tabParams, label, width = "auto" }) => (
            <TabLink
              active={
                pathname.replace(/\/$/, "") ===
                  to?.replace("$slug", uniteLegale.siren) ||
                (!!uniteLegale &&
                  pathname.replace(/\/$/, "") ===
                    to?.replace("$slug", uniteLegale.siren))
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
