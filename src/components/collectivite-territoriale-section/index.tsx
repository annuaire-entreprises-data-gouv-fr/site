import type React from "react";
import type {
  GeoCommuneResponse,
  GeoEPCIResponse,
} from "#/clients/api-geo/interface";
import { Link } from "#/components/link";
import { TwoColumnTable } from "#/components/table/simple";
import FAQLink from "#/components-ui/faq-link";
import { useFetchGeoColter } from "#/hooks/fetch/geo-colter";
import { EAdministration } from "#/models/administrations/e-administration";
import {
  type ICollectiviteTerritoriale,
  isCollectiviteTerritorialeCommune,
} from "#/models/core/types";
import { AsyncDataSectionClient } from "../section/data-section/client";

const CollectiviteTerritorialeSection: React.FC<{
  uniteLegale: ICollectiviteTerritoriale;
}> = ({ uniteLegale }) => {
  const {
    colter: { codeInsee = "", elus = [] },
  } = uniteLegale;

  const geoResponse = useFetchGeoColter(uniteLegale);

  const shouldDisplayCollectiviteLink =
    codeInsee && isCollectiviteTerritorialeCommune(uniteLegale);
  return (
    <AsyncDataSectionClient
      data={geoResponse}
      sources={[
        EAdministration.INSEE,
        EAdministration.MI,
        EAdministration.DINUM,
      ]}
      title={"Collectivité territoriale"}
    >
      {(geoData) => (
        <>
          <TwoColumnTable
            body={[
              ...getTableData(geoData),
              [
                "Élus",
                elus.length > 0 ? (
                  <Link
                    params={{ slug: uniteLegale.siren }}
                    to="/entreprise/$slug/dirigeants"
                  >
                    → voir les {elus.length} élu(s)
                  </Link>
                ) : (
                  ""
                ),
              ],
            ]}
          />
          {shouldDisplayCollectiviteLink && (
            <>
              <br />
              Retrouvez plus d&apos;informations sur la{" "}
              <a
                href={`https://collectivite.fr/${codeInsee}`}
                rel="noopener"
                target="_blank"
              >
                fiche collectivites.fr
              </a>
              .
            </>
          )}
        </>
      )}
    </AsyncDataSectionClient>
  );
};

function getTableData(
  geoData:
    | readonly ["commune", GeoCommuneResponse]
    | readonly ["epci", GeoEPCIResponse]
    | readonly [
        "autre",
        {
          readonly nom: string;
          readonly code: string;
          readonly niveau: string;
        },
      ]
) {
  if (geoData[0] === "commune") {
    return [
      ["Nom", geoData[1].nom],
      getCodeInseeRow(geoData[1].code),
      getTypeRow("Commune", geoData[1].nom),
    ];
  }
  if (geoData[0] === "epci") {
    return [
      ["Nom", geoData[1].nom],
      ["Code départements", geoData[1].codesDepartements.join(", ")],
      ["Code régions", geoData[1].codesRegions.join(", ")],
      getTypeRow("EPCI", geoData[1].nom),
    ];
  }

  return [
    getCodeInseeRow(geoData[1].code),
    getTypeRow(geoData[1].niveau, geoData[1].nom),
  ];
}

const getCodeInseeRow = (codeInsee: string) => [
  <FAQLink
    to="https://www.insee.fr/fr/information/2560452"
    tooltipLabel="Code Insee"
  >
    Le Code Insee ou Code Officiel Géographique (COG) est utilisé par l’Insee
    pour désigner une commune
  </FAQLink>,
  codeInsee,
];

const getTypeRow = (type: string, nom: string) => [
  "Type",
  type === "particulier" ? (
    <FAQLink
      to="https://www.insee.fr/fr/information/3528272"
      tooltipLabel={type}
    >
      {nom} est une collectivité territoriale à statut particulier
    </FAQLink>
  ) : (
    type
  ),
];

export default CollectiviteTerritorialeSection;
