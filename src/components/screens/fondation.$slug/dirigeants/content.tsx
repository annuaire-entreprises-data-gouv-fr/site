import { TwoColumnTable } from "#/components/table/simple";
import type {
  IDirigeantFondation,
  IFondationsRestreintes,
} from "#/models/espace-agent/fondations-restreintes/types";
import { formatDateLong } from "#/utils/helpers";
import styles from "./styles.module.css";

export const NoDirigeantsFondation = () => (
  <p>Aucun dirigeant n’a été retrouvé pour cette fondation.</p>
);

function DirigeantFondationCard({
  dirigeant,
}: {
  dirigeant: IDirigeantFondation;
}) {
  const nomComplet = [dirigeant.prenom, dirigeant.nom?.toUpperCase()]
    .filter(Boolean)
    .join(" ");
  const adresseComplete = [
    dirigeant.adresseDomiciliation?.adresseComplete,
    dirigeant.adresseDomiciliation?.pays,
  ]
    .filter(Boolean)
    .join(", ");

  const informations = [
    ["Fonction", dirigeant.fonction],
    ["Qualité", dirigeant.qualite],
    [
      "Fondateur",
      dirigeant.fondateur == null ? null : dirigeant.fondateur ? "Oui" : "Non",
    ],
    [
      "Date d’entrée en fonction",
      dirigeant.dateEntreeFonction &&
        formatDateLong(dirigeant.dateEntreeFonction),
    ],
    [
      "Date de sortie de fonction",
      dirigeant.dateSortieFonction &&
        formatDateLong(dirigeant.dateSortieFonction),
    ],
    [
      "Date de naissance",
      dirigeant.dateNaissance && formatDateLong(dirigeant.dateNaissance),
    ],
    ["Nationalité", dirigeant.nationalite],
    ["Profession", dirigeant.profession],
    ["Pays de résidence", dirigeant.paysResidence],
    ["Adresse de domiciliation", adresseComplete],
  ].filter(([, value]) => value);

  return (
    <article className={styles.dirigeant}>
      <h3>{nomComplet || "Identité non renseignée"}</h3>
      {informations.length > 0 ? (
        <TwoColumnTable body={informations} />
      ) : (
        <p>Aucune information complémentaire renseignée.</p>
      )}
    </article>
  );
}

export function DirigeantsFondationContent({
  dirigeants,
  beneficiairesEffectifs,
}: Pick<IFondationsRestreintes, "dirigeants" | "beneficiairesEffectifs">) {
  const personnes = beneficiairesEffectifs ?? dirigeants;

  if (personnes.length === 0) {
    return <NoDirigeantsFondation />;
  }

  const plural = personnes.length > 1 ? "s" : "";

  return (
    <>
      <p>
        {beneficiairesEffectifs ? (
          <>
            {personnes.length} personne{plural} enregistrée{plural} au
            Répertoire national des fondations (RNF), dirigeants en fonction et
            anciens dirigeants. Toutes ces personnes sont regardées comme
            bénéficiaires effectifs de la fondation.
          </>
        ) : (
          <>
            {personnes.length} dirigeant{plural} en fonction enregistré{plural}{" "}
            au Répertoire national des fondations (RNF).
          </>
        )}
      </p>
      {personnes.map((dirigeant, index) => (
        <DirigeantFondationCard
          dirigeant={dirigeant}
          key={`${dirigeant.nom}-${dirigeant.prenom}-${dirigeant.dateEntreeFonction}-${index}`}
        />
      ))}
    </>
  );
}
