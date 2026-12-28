import { Link } from "#/components/link";
import { FullTable } from "#/components/table/full";
import { SeePersonPageLink } from "#/components-ui/see-personn-page-link";
import type { IUniteLegale } from "#/models/core/types";
import type {
  IDirigeantsWithMetadataMergedIGInpi,
  IEtatCivilMergedIGInpi,
  IPersonneMoraleMergedIGInpi,
} from "#/models/rne/types";
import { isPersonneMorale } from "#/utils/helpers/is-personne-morale";
import DirigeantIdentite from "../dirigeant-identite";
import styles from "../dirigeants-table.module.css";
import DisambiguationTooltip from "../disambiguation-tooltip";
import EtatCivilInfos from "../etat-civil-infos";
import { sortDirigeants } from "../helpers";
import PersonneMoraleInfos from "../personne-morale-infos";
import RolesInfos from "../roles-infos";

interface IDirigeantContentProps {
  dirigeants: IDirigeantsWithMetadataMergedIGInpi;
  uniteLegale: IUniteLegale;
}

export default function DirigeantsContentProtected({
  dirigeants,
  uniteLegale,
}: IDirigeantContentProps) {
  const formatDirigeant = (
    dirigeant: IEtatCivilMergedIGInpi | IPersonneMoraleMergedIGInpi
  ) => {
    const rolesInfos = (
      <RolesInfos
        natureJuridique={
          dirigeant.isInIg && dirigeant.isInInpi
            ? uniteLegale.natureJuridique
            : undefined
        }
        roles={dirigeant.roles}
      />
    );

    if (isPersonneMorale(dirigeant)) {
      const infos = [
        <DirigeantIdentite dirigeant={dirigeant}>
          <PersonneMoraleInfos dirigeant={dirigeant} />
          <DisambiguationTooltip
            dataType="dirigeant"
            isInIg={dirigeant.isInIg}
            isInInpi={dirigeant.isInInpi}
            natureJuridique={uniteLegale.natureJuridique}
          />
        </DirigeantIdentite>,
        rolesInfos,
      ];

      if (dirigeant.siren) {
        const defaultDenom = dirigeant.denomination || dirigeant.siren;
        infos.push(
          <Link
            key={dirigeant.siren}
            params={{ slug: dirigeant.siren }}
            to="/entreprise/$slug/dirigeants"
          >
            → voir les dirigeants de {defaultDenom}
          </Link>
        );
      }
      return infos;
    }
    const infos = [
      <DirigeantIdentite dirigeant={dirigeant}>
        <EtatCivilInfos dirigeant={dirigeant} />
        <DisambiguationTooltip
          dataType="dirigeant"
          isInIg={dirigeant.isInIg}
          isInInpi={dirigeant.isInInpi}
          natureJuridique={uniteLegale.natureJuridique}
        />
      </DirigeantIdentite>,
      rolesInfos,
    ];

    if (dirigeant.dateNaissancePartial) {
      infos.push(
        <SeePersonPageLink person={dirigeant} sirenFrom={uniteLegale.siren} />
      );
    }
    return infos;
  };

  return (
    <FullTable
      body={[...dirigeants.data]
        .sort(sortDirigeants)
        .map((dirigeant) => formatDirigeant(dirigeant))}
      columnWidths={["40%", "36%", "24%"]}
      head={[
        "Dirigeants",
        <span className={styles.rolesHead} key="roles">
          Rôles
        </span>,
        "Action",
      ]}
      mobileHead={["Dirigeant", "Rôle(s)", "Action"]}
      verticalAlign="top"
    />
  );
}
