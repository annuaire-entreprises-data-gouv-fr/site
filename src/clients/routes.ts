const routes = {
  espaceAgent: {
    documents: {
      download: "/api/download/espace-agent/documents/",
      fondationDownload: "/api/download/espace-agent/fondations/",
      inpiPdf: "/api/inpi-pdf",
    },
  },
  ademe: {
    bilanGes:
      "https://koumoul.com/data-fair/api/v1/datasets/9nd9avrbto3l14md-wkode4o/lines",
  },
  apiAssociation: {
    associationPartenaires: (rnaOrSiren: string) =>
      `/apim/api-asso-partenaires/api/structure/${rnaOrSiren}`,
    association: (rnaOrSiren: string) =>
      `/apim/api-asso/api/structure/${rnaOrSiren}`,
  },
  apiEntreprise: {
    association: (siren: string) =>
      `/v4/djepva/api-association/associations/${siren}`,
    fondationsRestreintes: (sirenOrSiretOrRnf: string) =>
      `/v3/ministere_interieur/siaf/fondations/${sirenOrSiretOrRnf}`,
    beneficiaires: (siren: string) =>
      `/v3/inpi/rne/unites_legales/${siren}/beneficiaires_effectifs`,
    carteProfessionnelleTravauxPublics: (siren: string) =>
      `/v3/fntp/unites_legales/${siren}/carte_professionnelle_travaux_publics`,
    certifications: {
      cibtp: (siret: string) =>
        `/v3/cibtp/etablissements/${siret}/attestation_cotisations_conges_payes_chomage_intemperies`,
      cnetp: (siren: string) =>
        `/v3/cnetp/unites_legales/${siren}/attestation_cotisations_conges_payes_chomage_intemperies`,
      opqibi: (siren: string) =>
        `/v3/opqibi/unites_legales/${siren}/certification_ingenierie`,
      probtp: (siret: string) =>
        `/v3/probtp/etablissements/${siret}/attestation_cotisations_retraite`,
      qualibat: (siret: string) =>
        `/v3/qualibat/etablissements/${siret}/certification_batiment`,
      qualifelec: (siret: string) =>
        `/v3/qualifelec/etablissements/${siret}/certificats`,
    },
    conformite: {
      fiscale: (siren: string) =>
        `/v4/dgfip/unites_legales/${siren}/attestation_fiscale`,
      vigilance: (siren: string) =>
        `/v4/urssaf/unites_legales/${siren}/attestation_vigilance`,
      msa: (siret: string) =>
        `/v3/msa/etablissements/${siret}/conformite_cotisations`,
    },
    dgfip: {
      chiffreAffaires: (siret: string) =>
        `/v3/dgfip/etablissements/${siret}/chiffres_affaires`,
      liassesFiscales: (siren: string, year?: string) =>
        `/v3/dgfip/unites_legales/${siren}/liasses_fiscales/${year}`,
      liensCapitalistiques: (siren: string, year?: string) =>
        `/v3/dgfip/unites_legales/${siren}/liens_capitalistiques/${year}`,
    },
    banqueDeFrance: {
      bilans: (siren: string) =>
        `/v3/banque_de_france/unites_legales/${siren}/bilans`,
    },
    mandatairesRCS: (siren: string) =>
      `/v3/infogreffe/rcs/unites_legales/${siren}/mandataires_sociaux`,
    extraitKbis: (siren: string) =>
      `/v4/infogreffe/rcs/unites_legales/${siren}/extrait_kbis`,
    effectifs: {
      annuels: (siren: string, year: string | number) =>
        `/v3/gip_mds/unites_legales/${siren}/effectifs_annuels/${year}`,
      mensuels: (
        siret: string,
        year: string | number,
        month: string | number
      ) =>
        `/v3/gip_mds/etablissements/${siret}/effectifs_mensuels/${month}/annee/${year}`,
    },
  },
  ban: "https://data.geopf.fr/geocodage/search",
  bodacc: {
    ods: {
      metadata:
        "https://bodacc-datadila.opendatasoft.com/api/datasets/1.0/annonces-commerciales",
      search:
        "https://bodacc-datadila.opendatasoft.com/api/records/1.0/search/?dataset=annonces-commerciales",
    },
    site: {
      annonce: "https://www.bodacc.fr/annonce/detail-annonce/",
      recherche:
        "https://www.bodacc.fr/pages/annonces-commerciales/?sort=dateparution",
      rechercheBySiren: (siren: string) =>
        `https://www.bodacc.fr/pages/annonces-commerciales/?q.registre=registre:${siren}`,
    },
  },
  datagouv: {
    alimConfiance:
      "https://tabular-api.data.gouv.fr/api/resources/fdfabe62-a581-41a1-998f-73fc53da3398/data/",
    ess: "https://tabular-api.data.gouv.fr/api/resources/57bc99ca-0432-4b46-8fcc-e76a35c9efaf/data/",
    dpo: "https://tabular-api.data.gouv.fr/api/resources/c5d02b42-1008-4406-83f5-3a81c8b936a3/data/",
    entrepreneursSpectacles:
      "https://tabular-api.data.gouv.fr/api/resources/fb6c3b2e-da8c-4e69-a719-6a96329e4cb2/data/",
    finessGeo:
      "https://tabular-api.data.gouv.fr/api/resources/935e1dc5-afce-4d45-9fda-47b18f7444e6/data/",
    finessJuridique:
      "https://tabular-api.data.gouv.fr/api/resources/35d75f72-3ae5-4c4a-abd2-9aad340576a1/data/",
    opco: "https://tabular-api.data.gouv.fr/api/resources/b2452a3d-7786-4a26-99c3-0389fbb3763e/data/",
    minimis:
      "https://tabular-api.data.gouv.fr/api/resources/f43a5294-8f79-4b40-b5f9-88b62ea1ad14/data/",
    aidesAdeme:
      "https://tabular-api.data.gouv.fr/api/resources/a514049e-6213-4b7e-81e2-5443fb7cd375/data/",
    avocats:
      "https://tabular-api.data.gouv.fr/api/resources/12b60803-3679-41d1-9289-523bb7601a4f/data/",
  },
  dataSubvention: {
    pageBySirenOrIdRna: (sirenOrIdRna: string) =>
      `https://app.datasubvention.beta.gouv.fr/association/${sirenOrIdRna}`,
  },
  apiDataSubvention: {
    documentation: "https://api.datasubvention.beta.gouv.fr/docs",
    grants: (siren: string) =>
      `https://api.datasubvention.beta.gouv.fr/association/${siren}/grants`,
  },
  conventionsCollectives: {
    site: "https://code.travail.gouv.fr/outils/convention-collective",
    details: "https://code.travail.gouv.fr/convention-collective/",
  },
  donneesFinancieres: {
    ods: {
      metadata:
        "https://data.economie.gouv.fr/api/datasets/1.0/ratios_inpi_bce/",
      search:
        "https://data.economie.gouv.fr/api/records/1.0/search/?dataset=ratios_inpi_bce",
    },
  },
  marchePublic: {
    ods: {
      metadata:
        "https://data.economie.gouv.fr/api/datasets/1.0/decp-2022-marches-valides/",
      search:
        "https://data.economie.gouv.fr/api/explore/v2.1/catalog/datasets/decp-2022-marches-valides/records/",
    },
  },
  dgefp: {
    metadata:
      "https://dgefp.opendatasoft.com/api/datasets/1.0/liste-publique-des-of-v2",
    search:
      "https://dgefp.opendatasoft.com/api/records/1.0/search/?dataset=liste-publique-des-of-v2",
  },
  dgal: {
    alimConfiance: {
      metadata:
        "https://dgal.opendatasoft.com/api/datasets/1.0/export_alimconfiance",
      search:
        "https://dgal.opendatasoft.com/api/explore/v2.1/catalog/datasets/export_alimconfiance/records",
    },
  },
  educationNationale: {
    metadata:
      "https://data.education.gouv.fr/api/datasets/1.0/fr-en-annuaire-education",
    search:
      "https://data.education.gouv.fr/api/records/1.0/search/?dataset=fr-en-annuaire-education",
    site: "https://www.education.gouv.fr/annuaire",
  },
  geo: {
    commune: (siren: string) =>
      `https://geo.api.gouv.fr/communes?siren=${siren}&fields=code,nom,siren,codesPostaux,departement,region,population,type,epci,surface,centre,contour,mairie,bbox`,
    communes: "https://geo.api.gouv.fr/communes",
    departements: "https://geo.api.gouv.fr/departements",
    departement: (siren: string) =>
      `https://geo.api.gouv.fr/departements?siren=${siren}`,
    regions: "https://geo.api.gouv.fr/regions",
    region: (siren: string) => `https://geo.api.gouv.fr/regions?siren=${siren}`,
    epcis: "https://geo.api.gouv.fr/epcis",
    epci: (siren: string) => `https://geo.api.gouv.fr/epcis/${siren}`,
  },
  economieLocale: {
    effectifsSalaries: (envName: string, codeInsee: string) =>
      `https://ade.s3.sbg.io.cloud.ovh.net/ac/${envName}/communes/${codeInsee}/effectif_salaries.json`,
    etablissementsSirene: (envName: string, codeInsee: string) =>
      `https://ade.s3.sbg.io.cloud.ovh.net/ac/${envName}/communes/${codeInsee}/etablissements_sirene.json`,
    fluxOuvertureEtablissements: (envName: string, codeInsee: string) =>
      `https://ade.s3.sbg.io.cloud.ovh.net/ac/${envName}/communes/${codeInsee}/flux_ouverture_etablissements.json`,
  },
  dvf: {
    commune: (codeInsee: string) =>
      `https://dvf-api.data.gouv.fr/commune/${codeInsee}`,
  },
  journalOfficielAssociations: {
    ods: {
      metadata:
        "https://journal-officiel-datadila.opendatasoft.com/api/datasets/1.0/jo_associations",
      search:
        "https://journal-officiel-datadila.opendatasoft.com/api/records/1.0/search/?dataset=jo_associations",
    },
    site: {
      dca: "https://www.journal-officiel.gouv.fr/pages/associations-detail-annonce",
      justificatif:
        "https://www.journal-officiel.gouv.fr/document/associations_b/",
      recherche:
        "https://www.journal-officiel.gouv.fr/pages/associations-recherche",
    },
  },
  annuaireServicePublic: {
    ods: {
      metadata:
        "https://api-lannuaire.service-public.gouv.fr/api/explore/v2.1/catalog/datasets/api-lannuaire-administration/",
      search:
        "https://api-lannuaire.service-public.gouv.fr/api/explore/v2.1/catalog/datasets/api-lannuaire-administration/records",
    },
  },
  franceConnect: {
    authorization: "/api/v1/authorize",
    token: "/api/v1/token",
    userInfo: "/api/v1/userinfo",
    logout: "/api/v1/logout",
  },
  egapro: {
    index: "https://egapro.travail.gouv.fr/api/search",
    representation:
      "https://egapro.travail.gouv.fr/api/representation-equilibree/search",
    site: "https://egapro.travail.gouv.fr",
  },
  certifications: {
    rge: {
      api: "https://data.ademe.fr/data-fair/api/v1/datasets/liste-des-entreprises-rge-2/lines/",
      site: "https://france-renov.gouv.fr/annuaire-rge",
    },
    bio: {
      site: "https://annuaire.agencebio.org/",
      entreprise: "https://annuaire.agencebio.org/fiche/",
      api: "https://opendata.agencebio.org/api/gouv/operateurs/",
    },
    entrepreneurSpectacles: {
      ods: {
        metadata:
          "https://data.culture.gouv.fr/api/datasets/1.0/declarations-des-entrepreneurs-de-spectacles-vivants",
        search:
          "https://data.culture.gouv.fr/api/records/1.0/search/?dataset=declarations-des-entrepreneurs-de-spectacles-vivants",
      },
    },
    entrepriseInclusive: {
      site: "https://lemarche.inclusion.beta.gouv.fr/prestataires/",
      api: {
        getBySiren: (siren: string) =>
          `https://lemarche.inclusion.beta.gouv.fr/api/siae/siren/${siren}`,
        metadata: "https://lemarche.inclusion.beta.gouv.fr/api/siae/kinds",
      },
    },
  },
  inpi: {
    api: {
      rne: {
        login: "https://registre-national-entreprises.inpi.fr/api/sso/login",
        documents: {
          list: "https://registre-national-entreprises.inpi.fr/api/companies/",
          download: {
            actes: "https://registre-national-entreprises.inpi.fr/api/actes/",
            bilans: "https://registre-national-entreprises.inpi.fr/api/bilans/",
          },
        },
      },
    },
  },
  proxy: {
    ig: (siren: string) => `/ig/${siren}`,
    rne: {
      immatriculation: {
        default: (siren: string) => `/rne/${siren}`,
        date: (siren: string) => `/rne/${siren}/date`,
      },
      observations: {
        fallback: (siren: string) => `/rne/observations/fallback/${siren}`,
      },
      status: "/status/rne",
    },
    association: (rnaOrSiren: string) => `/association/${rnaOrSiren}`,
    eori: (siret: string) => `/eori/${siret}`,
    featureFlags: "/feature-flags",
  },
  rne: {
    portail: {
      pdf: "https://data.inpi.fr/export/companies",
      entreprise: "https://data.inpi.fr/entreprises/",
      account: "https://data.inpi.fr/register",
    },
  },
  infogreffe: {
    portail: {
      home: "https://www.infogreffe.fr",
      entreprise: "https://www.infogreffe.fr/entreprise/",
    },
  },
  sireneInsee: {
    auth: "https://auth.insee.net/auth/realms/apim-gravitee/protocol/openid-connect/token",
    avis: "https://api-avis-situation-sirene.insee.fr/identification/pdf/",
    getBySiren: (siren: string) =>
      `https://api.insee.fr/api-sirene/prive/3.11/siren/${siren}`,
    getBySiret: (siret: string) =>
      `https://api.insee.fr/api-sirene/prive/3.11/siret/${siret}`,
    listEtablissements: "https://api.insee.fr/api-sirene/prive/3.11/siret",
  },
  rechercheEntreprise: {
    rechercheUniteLegale: "/search",
    rechercheFondations: "/fondation",
    idcc: {
      metadata: "/idcc/metadata",
      getBySiren: (siren: string) => `/idcc/${siren}`,
    },
    lastModified: "/sources/last_modified",
  },
  siaf: {
    getFondationById: (idRNF: string) => `/api/v1/fondations/${idRNF}`,
  },
  tooling: {
    grist: "https://grist.numerique.gouv.fr/api/docs/",
    matomo: {
      report: {
        copyPasteEvents:
          "https://stats.data.gouv.fr/index.php?module=API&format=json&idSite=145&period=range&method=Events.getNameFromCategoryId&idSubtable=1&module=API&showColumns=label,nb_events&filter_limit=9999&date=",
        npsEvents:
          "https://stats.data.gouv.fr/index.php?module=API&format=json&idSite=145&period=range&method=Events.getNameFromCategoryId&idSubtable=1&module=API&showColumns=label,nb_events&filter_limit=9999&date=",
        bulkRequest:
          "https://stats.data.gouv.fr/index.php?module=API&method=API.getBulkRequest&format=json",
      },
      tracker: "https://stats.data.gouv.fr/piwik.php",
    },
    monitoring: {
      getBySlug: (slug: string) =>
        `https://updown.io/api/checks/${slug}/downtimes`,
    },
  },
  rolesData: {
    groups: {
      getGroups: "/resource-server/groups/",
      getGroup: (
        groupId: number,
        usersPage: number,
        usersSize: number,
        usersSearch?: string
      ) =>
        `/resource-server/groups/${groupId}?${new URLSearchParams({
          usersPage: String(usersPage),
          usersSize: String(usersSize),
          ...(usersSearch ? { usersSearch } : {}),
        })}`,
      updateName: (groupId: number, groupName: string) =>
        `/resource-server/groups/${groupId}?group_name=${encodeURIComponent(
          groupName
        )}`,
      addUserToGroup: (groupId: number) =>
        `/resource-server/groups/${groupId}/users`,
      addUsersToGroupBatch: (groupId: number) =>
        `/resource-server/groups/${groupId}/users/batch`,
      updateUserFromGroup: (groupId: number, userId: number, roleId: number) =>
        `/resource-server/groups/${groupId}/users/${userId}?role_id=${roleId}`,
      removeUserFromGroup: (groupId: number, userId: number) =>
        `/resource-server/groups/${groupId}/users/${userId}`,
    },
    organizations: {
      getGroups: "/resource-server/organizations/groups",
    },
    roles: {
      get: "/roles",
    },
  },
};

export default routes;
