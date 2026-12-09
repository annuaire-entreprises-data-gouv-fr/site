import type { PropsWithChildren } from "react";
import { Link } from "#/components/link";
import ButtonLink from "#/components-ui/button";
import constants from "#/models/constants";
import { isUnexpectedServerFnResponseError } from "#/server-functions/unexpected-response-middleware";
import { formatIntFr } from "#/utils/helpers";
import { INSEE } from "../administrations";

const ErrorTemplate: React.FC<PropsWithChildren> = ({ children }) => (
  <div className="content-container">
    {children}
    <p>
      Si vous êtes arrivé sur cette page en cliquant sur un lien du site, merci
      de <Link to={constants.links.parcours.contact}>nous contacter</Link> pour
      que nous puissions trouver la panne 🕵️‍♀️.
    </p>
    <p>En attendant, vous pouvez toujours :</p>
    <ul className="fr-btns-group fr-btns-group--inline-md">
      <li>
        <ButtonLink alt to="/faq">
          Consulter notre page d’aide
        </ButtonLink>
      </li>
      <li>
        <span>&nbsp;</span>
        <ButtonLink to="/">Retourner à la page d’accueil</ButtonLink>
      </li>
    </ul>
  </div>
);

const ClientErrorExplanations = ({ error }: { error?: unknown }) => (
  <ErrorTemplate>
    {typeof error === "object" &&
    error !== null &&
    "name" in error &&
    error.name === "ChunkLoadError" ? (
      <>
        <h1>Erreur lors du chargement de la page</h1>
        <p>
          Il semblerait qu’une partie de la page n’a pas pu être chargée. Cela
          peut arriver si vous avez une connexion internet instable ou si vous
          utilisez un bloqueur de publicité.
        </p>
        <p>
          Si la situation perdure, merci de{" "}
          <Link to={constants.links.parcours.contact}>nous contacter</Link> pour
          que nous puissions trouver la panne 🕵️‍♀️.
        </p>
      </>
    ) : isUnexpectedServerFnResponseError(error) ? (
      <>
        <h1>Erreur lors du chargement de la page</h1>
        <p>
          Le chargement de la page a été interrompu avant d’arriver jusqu’à
          votre navigateur. Recharger la page suffit généralement à résoudre le
          problème.
        </p>
        <p>
          <ButtonLink onClick={() => window.location.reload()} type="button">
            Recharger la page
          </ButtonLink>
        </p>
      </>
    ) : (
      <>
        <h1>Oh non, c’est la panne 😱</h1>
        <p>
          Si vous voyez cette page, c’est que votre navigateur a rencontré une
          erreur en essayant d’afficher cette page. Pas d’inquiétude, le reste
          du site fonctionne toujours !
        </p>
        <p>
          Ce problème a été automatiquement signalé à notre équipe technique,
          qui va essayer de le corriger au plus vite.
        </p>
        <p>Vous pouvez essayer de recharger la page ou de revenir plus tard.</p>
      </>
    )}
  </ErrorTemplate>
);

const ErrorNotFoundExplanations = () => (
  <ErrorTemplate>
    <h1>Cette page est introuvable 🔍</h1>
    <p>
      Si vous êtes arrivé sur cette page en tapant une url dans votre
      navigateur, c’est probable que vous vous soyez trompé d’url.
    </p>
  </ErrorTemplate>
);

const SearchErrorExplanations = () => (
  <div>
    <p>
      Le moteur de recherche est momentanément indisponible et devrait{" "}
      <Link to="/rechercher">fonctionner de nouveau</Link> dans quelques
      instants.
    </p>
    <p>
      Si la situation perdure, merci de{" "}
      <Link to={constants.links.parcours.contact}>nous contacter</Link> pour que
      nous puissions trouver la panne 🕵️‍♀️.
    </p>
  </div>
);

const ErrorSireneDoublonExplanations = ({
  oldSiren,
  newSiren,
}: {
  oldSiren: string;
  newSiren: string;
}) => (
  <>
    <h1>Le numéro SIREN "{formatIntFr(oldSiren)}" est un doublon</h1>
    <p>
      Le SIREN {formatIntFr(oldSiren)} a été identifié comme un doublon et purgé
      du répertoire SIRENE par l'
      <INSEE />.
    </p>
    <p>
      Il n'apparaît pas non plus dans le registre national des entreprises. En
      conséquence, il n'existe plus aucune information liée à ce SIREN, qui ne
      doit plus être utilisé. Les informations de cette unité légale sont
      disponibles sur la page du SIREN conservé :{" "}
      <Link params={{ slug: newSiren }} to="/entreprise/$slug">
        {formatIntFr(newSiren)}
      </Link>
      .
    </p>
    <ButtonLink to={`/entreprise/${newSiren}`}>
      Voir la fiche de l'entreprise
    </ButtonLink>
  </>
);

export {
  ClientErrorExplanations,
  ErrorNotFoundExplanations,
  ErrorSireneDoublonExplanations,
  SearchErrorExplanations,
};
