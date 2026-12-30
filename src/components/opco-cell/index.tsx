import NonRenseigne from "#/components/non-renseigne";
import { Icon } from "#/components-ui/icon/wrapper";
import InformationTooltip from "#/components-ui/information-tooltip";
import { Loader } from "#/components-ui/loader";
import { useFetchOpco } from "#/hooks/fetch/opco";
import { isAPI404, isAPINotResponding } from "#/models/api-not-responding";
import {
  hasFetchError,
  isDataLoading,
  isUnauthorized,
} from "#/models/data-fetching";
import type { Siret } from "#/utils/helpers";

interface IProps {
  siret: Siret;
}

export default function OpcoCell({ siret }: IProps) {
  const opco = useFetchOpco(siret);

  if (isDataLoading(opco)) {
    return (
      <>
        <Loader />
        &nbsp;
      </>
    );
  }

  if (hasFetchError(opco) || isUnauthorized(opco)) {
    return (
      <InformationTooltip
        horizontalOrientation="left"
        label={
          <>
            Nous n’avons pas pu récupérer l’opérateur de compétences (OPCO) à
            cause d’une erreur de connexion. Vous pouvez essayer de rafraichir
            la page, ou revenir plus tard.
          </>
        }
        left="5px"
        tabIndex={0}
      >
        <Icon color="#df0a00" slug="errorFill">
          <em>Erreur de connexion</em>
        </Icon>
      </InformationTooltip>
    );
  }

  if (isAPI404(opco)) {
    return <NonRenseigne />;
  }

  if (isAPINotResponding(opco)) {
    return (
      <InformationTooltip
        horizontalOrientation="left"
        label={
          <>
            Nous n’avons pas pu récupérer l’opérateur de compétences (OPCO) car
            le téléservice ne fonctionne pas actuellement. Merci de ré-essayer
            plus tard.
          </>
        }
        left="5px"
        tabIndex={0}
      >
        <Icon color="#df0a00" slug="errorFill">
          <em>Service indisponible</em>
        </Icon>
      </InformationTooltip>
    );
  }

  return (
    <>
      {opco.opcoProprietaire}
      {opco.opcoGestion && ` (Opco de gestion : ${opco.opcoGestion})`}
    </>
  );
}
