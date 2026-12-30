import type { PropsWithChildren } from "react";
import type { IEtatCivil, IPersonneMorale } from "#/models/rne/types";
import styles from "./dirigeants-table.module.css";
import { isDemissionnaire } from "./helpers";

/**
 * Main cell of a dirigeant, greyed out when they resigned from every role
 */
export default function DirigeantIdentite({
  dirigeant,
  children,
}: PropsWithChildren<{ dirigeant: IEtatCivil | IPersonneMorale }>) {
  return (
    <span
      className={
        isDemissionnaire(dirigeant) ? styles.demissionnaire : undefined
      }
    >
      {children}
    </span>
  );
}
