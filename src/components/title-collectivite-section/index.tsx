import { Link } from "#/components/link";
import { CollectiviteTerritorialeBadge } from "#/components-ui/badge/frequent";
import SocialMedia from "#/components-ui/social-media";
import type { IUniteLegale } from "#/models/core/types";
import { CopyPaste } from "../table/copy-paste";
import styles from "../title-section/styles.module.css";
import { UniteLegaleEtablissementCountDescription } from "../unite-legale-description/etablissement-count-description";
import { TabsCollectivite } from "./tabs";

interface IProps {
  uniteLegale: IUniteLegale;
}

export function TitleCollectivite(props: IProps) {
  const { uniteLegale } = props;
  return (
    <div className={styles.headerSection}>
      <h1>
        <Link
          params={{ slug: uniteLegale.siren }}
          search={(params) => ({ from: params.from })}
          to="/collectivite/$slug"
        >
          {uniteLegale.nomComplet}
        </Link>
      </h1>
      <div className={styles.subTitle}>
        <CollectiviteTerritorialeBadge />
        <span className={styles.sirenTitle}>
          &nbsp;‣&nbsp;
          <span style={{ display: "inline-flex" }}>
            <CopyPaste
              disableCopyIcon={true}
              label="SIREN"
              shouldRemoveSpace={true}
            >
              {uniteLegale.siren}
            </CopyPaste>
          </span>
        </span>
      </div>
      {uniteLegale?.etablissements.all && (
        <div className={styles.subSubTitle}>
          <UniteLegaleEtablissementCountDescription uniteLegale={uniteLegale} />
        </div>
      )}
      <SocialMedia
        id={uniteLegale.siren}
        label={uniteLegale.nomComplet}
        path={`https://annuaire-entreprises.data.gouv.fr/collectivite/${uniteLegale.siren}`}
      />
      <TabsCollectivite uniteLegale={uniteLegale} />
    </div>
  );
}
