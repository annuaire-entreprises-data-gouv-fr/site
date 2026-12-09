import { useMemo } from "react";
import { CopyPaste } from "#/components/table/copy-paste";
import { Icon } from "#/components-ui/icon/wrapper";
import InformationTooltip from "#/components-ui/information-tooltip";
import { Loader } from "#/components-ui/loader";
import { useServerFnData } from "#/hooks/fetch/use-server-fn-data";
import { isAPINotResponding } from "#/models/api-not-responding";
import {
  hasFetchError,
  isDataLoading,
  isUnauthorized,
} from "#/models/data-fetching";
import { getAgentExtraitKbisFn } from "#/server-functions/agent/data-fetching";
import type { Siren } from "#/utils/helpers";

interface IProps {
  siren: Siren;
}
export default function EUIDCell({ siren }: IProps) {
  const input = useMemo(() => ({ siren }), [siren]);
  const extraitKbis = useServerFnData(getAgentExtraitKbisFn, input);

  if (isDataLoading(extraitKbis)) {
    return (
      <>
        <Loader />
        &nbsp;
      </>
    );
  }

  if (hasFetchError(extraitKbis) || isUnauthorized(extraitKbis)) {
    return (
      <InformationTooltip
        horizontalOrientation="left"
        label={
          <>
            Nous n’avons pas pu récupérer l’extrait Kbis à cause d’une erreur de
            connexion. Vous pouvez essayer de rafraichir la page, ou revenir
            plus tard.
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

  if (isAPINotResponding(extraitKbis)) {
    return (
      <InformationTooltip
        horizontalOrientation="left"
        label={
          <>
            Nous n’avons pas pu récupérer l’extrait Kbis car le téléservice ne
            fonctionne pas actuellement. Merci de ré-essayer plus tard pour
            vérifier si cette structure possède un EUID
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
  return extraitKbis.euid ? (
    <CopyPaste label="euid" shouldRemoveSpace>
      {extraitKbis.euid}
    </CopyPaste>
  ) : (
    <i>Pas de EUID</i>
  );
}
