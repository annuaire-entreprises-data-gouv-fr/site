import clsx from "clsx";
import { useId, useMemo, useState } from "react";
import routes from "#/clients/routes";
import { DataSectionClient } from "#/components/section/data-section";
import { FullTable } from "#/components/table/full";
import { Info } from "#/components-ui/alerts";
import ButtonLink from "#/components-ui/button";
import { Icon } from "#/components-ui/icon/wrapper";
import ShowMore from "#/components-ui/show-more";
import { useServerFnData } from "#/hooks/fetch/use-server-fn-data";
import { EAdministration } from "#/models/administrations/e-administration";
import { ApplicationRights } from "#/models/authentication/user/rights";
import { type IUniteLegale, isServicePublic } from "#/models/core/types";
import type { IDocumentsRNE } from "#/models/rne/types";
import { getAgentRneDocumentsFn } from "#/server-functions/agent/data-fetching";
import { formatDateLong } from "#/utils/helpers";
import styles from "./styles.module.css";

export const AgentActesRNE: React.FC<{
  uniteLegale: IUniteLegale;
}> = ({ uniteLegale }) => {
  const input = useMemo(
    () => ({ siren: uniteLegale.siren }),
    [uniteLegale.siren]
  );
  const documentsRneRequest = useServerFnData(
    getAgentRneDocumentsFn,
    input,
    ApplicationRights.documentsRne
  );
  const [isExpanded, setIsExpanded] = useState(false);
  const bannerId = useId();

  return (
    <DataSectionClient
      data={documentsRneRequest}
      id="actes"
      isProtected
      notFoundInfo={
        isServicePublic(uniteLegale) ? (
          <Info full>
            Les services publics ne sont pas immatriculés au RNE.
          </Info>
        ) : (
          <>Cette structure n’est pas immatriculée au RNE.</>
        )
      }
      sources={[EAdministration.INPI]}
      title="Actes et statuts"
    >
      {(documentsRne) =>
        documentsRne.actes?.length === 0 ? (
          <>Aucun document n’a été retrouvé dans le RNE pour cette structure.</>
        ) : (
          <>
            <section className={clsx("fr-accordion", styles.banner)}>
              <button
                aria-controls={bannerId}
                aria-expanded={isExpanded}
                className={clsx("fr-accordion__btn", styles.bannerButton)}
                onClick={() => setIsExpanded((value) => !value)}
                type="button"
              >
                <Icon className={styles.bannerIcon} slug="information" />{" "}
                Données personnelles masquées dans certains documents
              </button>
              <div
                className={clsx(
                  "fr-collapse",
                  isExpanded && "fr-collapse--expanded"
                )}
                id={bannerId}
              >
                Depuis septembre 2026, l'INPI masque automatiquement certaines
                données personnelles dans les actes diffusés par le Registre
                national des entreprises (RNE). Ces documents commencent par une
                page indiquant qu'il ne s'agit pas de l'original.
                <br />
                <br />
                Les données masquées sont en conformité avec l'article L. 123-52
                du code de commerce : la date et le lieu de naissance, la
                nationalité, l'adresse personnelle, la situation matrimoniale et
                les signatures. Les pièces d'identité, e-mails et numéros de
                téléphone le sont aussi.
                <br />
                <br />
                L'Annuaire des Entreprises ne dispose pas des versions non
                masquées. Nous ne pouvons donc pas les transmettre.
                <br />
                <br />
                Vous êtes une administration ? Les autorités listées à l'article
                L. 123-53 et à l'article R. 123-318 du code de commerce ont
                accès à l'intégralité des informations contenues dans les actes
                du RNE. Veuillez vérifier que votre ministère ou votre direction
                ne dispose pas déjà d'un administrateur RNE.
              </div>
            </section>
            <p>
              Cette entreprise possède {documentsRne.actes.length} document(s)
              au RNE. Chaque document peut contenir un ou plusieurs actes :
            </p>
            {documentsRne.actes.length > 5 ? (
              <ShowMore
                label={`Voir tous les ${documentsRne.actes.length} documents`}
              >
                <ActesTable actes={documentsRne.actes} />
              </ShowMore>
            ) : (
              <ActesTable actes={documentsRne.actes} />
            )}
          </>
        )
      }
    </DataSectionClient>
  );
};

interface IActesTableProps {
  actes: IDocumentsRNE["actes"];
}
export function ActesTable({ actes }: IActesTableProps) {
  return (
    <FullTable
      body={actes.map((a) => [
        formatDateLong(a.dateDepot),
        <ul>
          {(a?.detailsDocuments || []).map(({ nom, label }) => (
            <li key={`${nom}-${label}`}>
              <strong>{nom}</strong>
              {label && (
                <>
                  {" - "}
                  <i>{label}</i>
                </>
              )}
            </li>
          ))}
        </ul>,
        <ButtonLink
          alt
          small
          target="_blank"
          to={`${routes.espaceAgent.documents.download}${a.id}?type=acte`}
        >
          Télécharger
        </ButtonLink>,
      ])}
      head={["Date de dépôt", "Acte(s) contenu(s)", "Lien"]}
    />
  );
}
