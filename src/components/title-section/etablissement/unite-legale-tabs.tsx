import { Link } from "#/components/link";
import { useFeatureFlag } from "#/hooks/use-feature-flag";
import type { IAgentInfo } from "#/models/authentication/agent";
import type { IUniteLegale } from "#/models/core/types";
import { getUniteLegaleTabs } from "../tabs";
import styles from "../tabs/styles.module.css";

export const TabsForEtablissement: React.FC<{
  uniteLegale: IUniteLegale;
  user: IAgentInfo | null;
}> = ({ uniteLegale, user }) => {
  const isCollectiviteTerritorialeEnabled = useFeatureFlag(
    "collectivite_territoriale_enabled"
  );

  const tabs = getUniteLegaleTabs(uniteLegale, user, {
    hideCollectiviteTab:
      isCollectiviteTerritorialeEnabled.isLoading ||
      !isCollectiviteTerritorialeEnabled.isEnabled,
  });
  return (
    <ul className={styles.titleTabsEtablissement}>
      {tabs
        .filter(({ shouldDisplay }) => shouldDisplay)
        .map(({ to, params, label }) => (
          <li key={label}>
            <Link params={params} to={to}>
              <h2>{label}</h2>
            </Link>
          </li>
        ))}
    </ul>
  );
};
