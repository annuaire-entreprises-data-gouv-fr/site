import { clsx } from "clsx";
import type { PropsWithChildren } from "react";
import type { IEtatCivil, IPersonneMorale } from "#/models/rne/types";
import styles from "./dirigeants-table.module.css";
import { isDemissionnaire } from "./helpers";

/**
 * Main cell of a dirigeant, linked to the list of roles by a dotted line
 */
export default function DirigeantIdentite({
  dirigeant,
  children,
}: PropsWithChildren<{ dirigeant: IEtatCivil | IPersonneMorale }>) {
  return (
    <div
      className={clsx(
        styles.dirigeant,
        isDemissionnaire(dirigeant) && styles.demissionnaire
      )}
    >
      <span>{children}</span>
    </div>
  );
}
