import { Link } from "#/components/link";
import { FullTable } from "#/components/table/full";
import FAQLink from "#/components-ui/faq-link";
import { SeePersonPageLink } from "#/components-ui/see-personn-page-link";
import { useAuth } from "#/contexts/auth.context";
import {
  ApplicationRights,
  hasRights,
} from "#/models/authentication/user/rights";
import type { IUniteLegale } from "#/models/core/types";
import type {
  IDirigeantsWithMetadata,
  IEtatCivil,
  IPersonneMorale,
} from "#/models/rne/types";
import { isPersonneMorale } from "#/utils/helpers/is-personne-morale";
import DirigeantIdentite from "../dirigeant-identite";
import styles from "../dirigeants-table.module.css";
import EtatCivilInfos from "../etat-civil-infos";
import { sortDirigeants } from "../helpers";
import PersonneMoraleInfos from "../personne-morale-infos";
import RolesInfos from "../roles-infos";

interface IDirigeantContentProps {
  dirigeants: IDirigeantsWithMetadata;
  uniteLegale: IUniteLegale;
}

export default function DirigeantsContent({
  dirigeants,
  uniteLegale,
}: IDirigeantContentProps) {
  const { user } = useAuth();

  const formatDirigeant = (dirigeant: IEtatCivil | IPersonneMorale) => {
    if (isPersonneMorale(dirigeant)) {
      const infos = [
        <DirigeantIdentite dirigeant={dirigeant}>
          <PersonneMoraleInfos dirigeant={dirigeant} />
        </DirigeantIdentite>,
        <RolesInfos roles={dirigeant.roles} />,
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
    const etatCivilInfos = dirigeant.isProtected ? (
      <FAQLink tooltipLabel={<EtatCivilInfos dirigeant={dirigeant} />}>
        Ce dirigeant s’oppose à la diffusion de ses données personnelles.
      </FAQLink>
    ) : (
      <EtatCivilInfos dirigeant={dirigeant} />
    );
    const infos = [
      <DirigeantIdentite dirigeant={dirigeant}>
        {etatCivilInfos}
      </DirigeantIdentite>,
      <RolesInfos roles={dirigeant.roles} />,
    ];

    if (!dirigeant.isProtected && dirigeant.dateNaissancePartial) {
      infos.push(
        hasRights({ user }, ApplicationRights.isAgent) ? (
          <SeePersonPageLink person={dirigeant} sirenFrom={uniteLegale.siren} />
        ) : (
          <FAQLink tooltipLabel="→ voir ses entreprises">
            <div className="fr-mb-2w">
              Cette action devient réservée aux agents publics connectés.
            </div>
            <Link to="/lp/agent-public">Découvrir l'espace agent public</Link>
          </FAQLink>
        )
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
