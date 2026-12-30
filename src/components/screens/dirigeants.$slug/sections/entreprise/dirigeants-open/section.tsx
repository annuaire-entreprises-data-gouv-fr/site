import { useMemo } from "react";
import routes from "#/clients/routes";
import { INPI } from "#/components/administrations";
import { Link } from "#/components/link";
import { AsyncDataSectionClient } from "#/components/section/data-section/client";
import { UniteLegalePageLink } from "#/components/unite-legale-page-link";
import InpiPartiallyDownWarning from "#/components-ui/alerts-with-explanations/inpi-partially-down";
import { useServerFnData } from "#/hooks/fetch/use-server-fn-data";
import { EAdministration } from "#/models/administrations/e-administration";
import type { IUniteLegale } from "#/models/core/types";
import { getRneDirigeantsFn } from "#/server-functions/public/data-fetching";
import { pluralize } from "#/utils/helpers";
import { isDemissionnaire } from "../helpers";
import DirigeantsContent from "./content";

interface IProps {
  uniteLegale: IUniteLegale;
}

/**
 * Dirigeants section
 */
export default function DirigeantsSection({ uniteLegale }: IProps) {
  const input = useMemo(
    () => ({ siren: uniteLegale.siren }),
    [uniteLegale.siren]
  );
  const dirigeantsRequest = useServerFnData(getRneDirigeantsFn, input);

  return (
    <AsyncDataSectionClient
      data={dirigeantsRequest}
      id="dirigeants-section"
      isProtected={false}
      notFoundInfo={
        <>
          Cette structure n’est pas enregistrée au{" "}
          <strong>Registre National des Entreprises (RNE)</strong>
        </>
      }
      sources={[EAdministration.INPI]}
      title="Dirigeant(s)"
    >
      {(dirigeants) => {
        const plural = pluralize(dirigeants.data);
        const demissionnaires = dirigeants.data.filter(isDemissionnaire);
        return (
          <>
            {dirigeants.metadata?.isFallback && <InpiPartiallyDownWarning />}
            {dirigeants.data.length === 0 ? (
              <p>
                Cette entreprise est enregistrée au{" "}
                <strong>Registre National des Entreprises (RNE)</strong>, mais
                n’y possède aucun dirigeant.
              </p>
            ) : (
              <>
                <p>
                  Cette entreprise possède {dirigeants.data.length} dirigeant
                  {plural}
                  {demissionnaires.length > 0 &&
                    `, dont ${demissionnaires.length} démissionnaire${pluralize(demissionnaires)},`}{" "}
                  enregistré{plural} au{" "}
                  <strong>Registre National des Entreprises (RNE)</strong> tenu
                  par l’
                  <INPI />. Pour en savoir plus, vous pouvez consulter{" "}
                  <UniteLegalePageLink
                    href={`${routes.rne.portail.entreprise}${uniteLegale.siren}`}
                    siteName="le site de l’INPI"
                    uniteLegale={uniteLegale}
                  />
                  .
                </p>
                <p>
                  <strong>NB :</strong> si vous êtes agent public, vous pouvez
                  accéder à l’état civil complet (lieu et date de naissance
                  complète) en vous connectant à{" "}
                  <Link to="/lp/agent-public">l’espace agent public</Link>.
                </p>

                <DirigeantsContent
                  dirigeants={dirigeants}
                  uniteLegale={uniteLegale}
                />
              </>
            )}
          </>
        );
      }}
    </AsyncDataSectionClient>
  );
}
