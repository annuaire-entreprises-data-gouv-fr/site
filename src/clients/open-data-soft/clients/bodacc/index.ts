import odsClient from "#/clients/open-data-soft";
import routes from "#/clients/routes";
import type { IAnnoncesBodacc } from "#/models/annonces";
import { Exception } from "#/models/exceptions";
import { formatDate, type Siren } from "#/utils/helpers";
import { getFiscalYear } from "#/utils/helpers/formatting/format-fiscal-year";
import { logWarningInSentry } from "#/utils/sentry";
import { frenchLongDateToIso } from "./parse-french-date";

type IBodaccRecords = IBodaccA | IBodaccB | IBodaccC;

interface IBodaccCoreRecord {
  commercant: string; // "DJ BATIMENT"
  cp: string; // "33150"
  dateparution: string; // "2020-11-30"
  departement_nom_officiel: string; // "Gironde"
  familleavis: string; // "collective"
  familleavis_lib: string; // "Procédures collectives"
  id: string; // "A202002333642"
  listepersonnes: string; // "{\"personne\": {\"typePersonne\": \"pm\", \"activite\": \"travaux de bâtiment et de rénovation intérieur et extérieur, peinture, ravalement, maçonnerie, plomberie, électricité.\", \"denomination\": \"DJ BATIMENT\", \"formeJuridique\": \"Société par actions simplifiée à associé unique\", \"numeroImmatriculation\": {\"codeRCS\": \"RCS\", \"numeroIdentification\": \"833 310 592\", \"nomGreffeImmat\": \"Bordeaux\"}, \"adresseSiegeSocial\": {\"ville\": \"Cenon\", \"pays\": \"france\", \"typeVoie\": \"rue\", \"codePostal\": \"33150\", \"numeroVoie\": \"16\", \"nomVoie\": \"du 8 Mai 1945\"}}}"
  numeroannonce: number; // 993
  numerodepartement: string; // "33"
  parution: string; // "20200233"
  publicationavis: string; // "A"
  publicationavis_facette: string; // "Bodacc A"
  region_code: number; // 75
  region_nom_officiel: string; //'Île-de-France';
  registre: string; // "833 310 592,833310592"
  tribunal: string; // "TRIBUNAL DE COMMERCE DE BORDEAUX"
  typeavis: string; // "annonce"
  typeavis_lib: string; // "Avis initial"
  ville: string; // "Cenon"
}

interface IBodaccA extends IBodaccCoreRecord {
  acte?: string;
  jugement?: string; // "{\"date\": \"2020-11-19\", \"complementJugement\": \"Jugement prononçant la clôture de la procédure de liquidation judiciaire pour insuffisance d'actif.\", \"type\": \"initial\", \"famille\": \"Jugement de clôture\", \"nature\": \"Jugement de clôture pour insuffisance d'actif\"}"
  // ex acte  :`{"creation": {"categorieCreation": "Immatriculation d'une personne physique suite à création d'un établissement principal"}, "dateCommencementActivite": "2017-10-01"}`
}

interface IBodaccC extends IBodaccCoreRecord {
  depot?: string; //'{"dateCloture": "2018-12-31", "typeDepot": "Comptes consolidés et rapports"}';
}

interface IBodaccB extends IBodaccCoreRecord {
  modificationsgenerales?: string;
  radiationaurcs?: string; // "{\"radiationPM\": \"O\"}"
}

const PAGE_SIZE = 10;

export const clientBodacc = async (
  siren: Siren,
  page = 1
): Promise<IAnnoncesBodacc> => {
  const searchUrl = `${routes.bodacc.ods.search}&q=registre%3A${siren}&sort=dateparution&facet=publicationavis&facet=publicationavis_facette&facet=typeavis&facet=typeavis_lib&facet=familleavis&facet=familleavis_lib&facet=numerodepartement&facet=departement_nom_officiel&rows=${PAGE_SIZE}&start=${(page - 1) * PAGE_SIZE}`;
  const metaDataUrl = routes.bodacc.ods.metadata;
  const response = await odsClient({ url: searchUrl }, metaDataUrl);

  return {
    annonces: response.records.map(mapToDomainObject),
    comptes: response.records
      .filter((a: IBodaccCoreRecord) => a.publicationavis === "C")
      .map(mapToDomainObject),
    lastModified: response.lastModified,
    procedures: response.records
      .map(extractProcedure)
      .filter((a: any) => a !== null),
    meta: response.meta,
  };
};

const mapToDomainObject = (annonce: IBodaccRecords) => ({
  titre: extractTitre(annonce),
  sousTitre: `BODACC ${annonce.publicationavis} n°${annonce.parution}`,
  typeAvisLibelle: annonce.typeavis_lib || "",
  tribunal: annonce.tribunal || "",
  numeroAnnonce: annonce.numeroannonce || 0,
  datePublication: annonce.dateparution || "",
  details: extractDetails(annonce) || "",
  path: `${routes.bodacc.site.annonce}${annonce.publicationavis}/${annonce.parution}/${annonce.numeroannonce}`,
});

const extractTitre = (annonce: IBodaccRecords) => {
  if ((annonce as IBodaccC).depot) {
    const depot = JSON.parse((annonce as IBodaccC).depot || "{}");
    return `${annonce.familleavis_lib} ${getFiscalYear(depot.dateCloture)}`;
  }
  return annonce.familleavis_lib || "";
};

const extractProcedure = (annonce: IBodaccRecords): any | undefined => {
  try {
    if ((annonce as IBodaccA).jugement) {
      const jugement = JSON.parse((annonce as IBodaccA).jugement || "{}");

      const isProcedure = annonce.familleavis_lib === "Procédures collectives";
      if (isProcedure) {
        return {
          date: frenchLongDateToIso(jugement.date),
          details: jugement.nature,
        };
      }
    }

    return null;
  } catch (e: any) {
    logWarningInSentry(
      new BodaccParsingException({
        cause: e,
        context: { details: annonce.registre },
      })
    );
    return null;
  }
};

const extractDetails = (annonce: IBodaccRecords): string => {
  try {
    if ((annonce as IBodaccA).jugement) {
      const jugement = JSON.parse((annonce as IBodaccA).jugement || "{}");
      return jugement.complementJugement;
    }
    if ((annonce as IBodaccA).acte) {
      const acte = JSON.parse((annonce as IBodaccA).acte || "{}");

      const detail =
        acte.creation?.categorieCreation ||
        acte.immatriculation?.categorieImmatriculation; // || acte.descriptif; descriptif is usually very long
      const dateDebutActivite = formatDate(acte.dateCommencementActivite);
      const dateImmatriculation = formatDate(acte.dateImmatriculation);

      return [
        detail,
        dateImmatriculation ? `immatriculée le ${dateImmatriculation}` : "",
        dateDebutActivite
          ? `dont l'activité a commencé le ${dateDebutActivite}`
          : "",
      ]
        .filter(Boolean)
        .join(", ");
    }

    if ((annonce as IBodaccC).depot) {
      const depot = JSON.parse((annonce as IBodaccC).depot || "{}");
      return `${depot.typeDepot} de l’exercice clos le ${depot.dateCloture}${
        depot.descriptif ? `. \n${depot.descriptif}` : ""
      }`;
    }
    if ((annonce as IBodaccB).radiationaurcs) {
      const radiationaurcs = JSON.parse(
        (annonce as IBodaccB).radiationaurcs || "{}"
      );
      const dateRadiation = formatDate(
        radiationaurcs.radiationPP?.dateCessationActivitePP
      );

      return dateRadiation ? `Radiation le ${dateRadiation}` : "";
    }
    if ((annonce as IBodaccB).modificationsgenerales) {
      const modif = JSON.parse(
        (annonce as IBodaccB).modificationsgenerales || "{}"
      );
      return modif.descriptif;
    }
    return "";
  } catch (e: any) {
    logWarningInSentry(
      new BodaccParsingException({
        cause: e,
        context: {
          details: annonce.registre,
        },
      })
    );
    return "";
  }
};

interface IBodaccParsingExceptionArguments {
  cause: any;
  context: {
    details: string;
  };
}
class BodaccParsingException extends Exception {
  constructor(args: IBodaccParsingExceptionArguments) {
    super({ name: "BodaccParsingException", ...args });
  }
}
