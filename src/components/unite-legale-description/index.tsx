import type React from "react";
import { Link } from "#/components/link";
import { useRenderDate } from "#/hooks/use-render-date";
import type { IUniteLegale } from "#/models/core/types";
import {
  capitalize,
  formatAge,
  formatDateLong,
  uniteLegaleLabelWithPronoun,
} from "#/utils/helpers";
import { libelleCategorieEntrepriseForDescription } from "#/utils/helpers/formatting/categories-entreprise";
import { libelleEffectifForDescription } from "#/utils/helpers/formatting/codes-effectifs";
import { UniteLegaleEtablissementCountDescription } from "./etablissement-count-description";
import styles from "./styles.module.css";

export const UniteLegaleDescription: React.FC<{
  uniteLegale: IUniteLegale;
}> = ({ uniteLegale }) => {
  const renderDate = useRenderDate();
  const ageCreation =
    uniteLegale.dateCreation && new Date(uniteLegale.dateCreation) < renderDate
      ? formatAge(uniteLegale.dateCreation, renderDate)
      : null;

  const ageFermeture =
    uniteLegale.dateFermeture &&
    new Date(uniteLegale.dateFermeture) < renderDate
      ? formatAge(uniteLegale.dateFermeture, renderDate)
      : null;

  return (
    <>
      <p>
        {capitalize(uniteLegaleLabelWithPronoun(uniteLegale))}{" "}
        {uniteLegale.nomComplet}
        {uniteLegale.dateCreation ? (
          <>
            {" "}
            a été créée le{" "}
            <strong>{formatDateLong(uniteLegale.dateCreation)}</strong>
            {ageCreation && <>, il y a {ageCreation}</>}.{" "}
          </>
        ) : (
          <> n’a pas de date de création connue. </>
        )}
        {uniteLegale.dateFermeture && (
          <>
            Elle a été fermée le{" "}
            <strong>{formatDateLong(uniteLegale.dateFermeture)}</strong>
            {ageFermeture && <>, il y a {ageFermeture}</>}.{" "}
          </>
        )}
        {uniteLegale.natureJuridique && (
          <>
            Sa forme juridique est{" "}
            <strong>{uniteLegale.libelleNatureJuridique}</strong>.{" "}
          </>
        )}
        {uniteLegale.libelleActivitePrincipale && (
          <>
            Son domaine d’activité est :{" "}
            {(uniteLegale.libelleActivitePrincipale || "").toLowerCase()}.
          </>
        )}
        {libelleCategorieEntrepriseForDescription(uniteLegale)}
        {libelleEffectifForDescription(uniteLegale)}
      </p>
      <p>
        {uniteLegale.siege?.adresse && (
          <>
            Son{" "}
            <Link
              params={{ slug: uniteLegale.siege.siret }}
              to="/etablissement/$slug"
            >
              siège social
            </Link>{" "}
            est domicilié au{" "}
            <Link
              params={{ slug: uniteLegale.siege.siret }}
              to="/etablissement/$slug"
            >
              {uniteLegale.siege.adresse}
            </Link>
            .
          </>
        )}
        {uniteLegale.etablissements.all && (
          <>
            {" "}
            Elle possède{" "}
            <UniteLegaleEtablissementCountDescription
              uniteLegale={uniteLegale}
            />
            .
          </>
        )}
      </p>
      {uniteLegale.oppositionDiffusionCommerciale && (
        <p className={styles.oppositionDiffusionCommerciale}>
          Cet organisme s’est opposé à l’utilisation de ses données à des fins
          de prospection commerciale.
        </p>
      )}
    </>
  );
};
