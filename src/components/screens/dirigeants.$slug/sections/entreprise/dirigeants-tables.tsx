import { clsx } from "clsx";
import type { ReactNode } from "react";
import { FullTable } from "#/components/table/full";
import { Icon } from "#/components-ui/icon/wrapper";
import type { IEtatCivil, IPersonneMorale } from "#/models/rne/types";
import styles from "./dirigeants-table.module.css";
import { isCommissaireAuxComptes, sortDirigeants } from "./helpers";

interface IProps<T> {
  dirigeants: T[];
  formatDirigeant: (dirigeant: T) => ReactNode[];
  isProtected?: boolean;
}

export default function DirigeantsTables<
  T extends IEtatCivil | IPersonneMorale,
>({ dirigeants, formatDirigeant, isProtected = false }: IProps<T>) {
  const categories = [
    {
      title: "Dirigeants et associés",
      label: "Dirigeant",
      icon: "groupFill",
      data: dirigeants.filter((d) => !isCommissaireAuxComptes(d)),
    },
    {
      title: "Commissaires aux comptes",
      label: "Commissaire",
      icon: "scaleFill",
      data: dirigeants.filter(isCommissaireAuxComptes),
    },
  ] as const;

  return categories
    .filter(({ data }) => data.length > 0)
    .map(({ title, label, icon, data }) => (
      <div
        className={clsx(styles.category, isProtected && styles.protected)}
        key={title}
      >
        <div className={styles.categoryHeader}>
          <h3>
            <Icon slug={icon}>{title}</Icon>
          </h3>
          <span className={styles.categoryCount}>{data.length}</span>
        </div>
        <div className={styles.categoryBody}>
          <FullTable
            body={data.sort(sortDirigeants).map(formatDirigeant)}
            columnWidths={["40%", "36%", "24%"]}
            head={[`${label}s`, "Rôles", "Action"]}
            mobileHead={[label, "Rôle(s)", "Action"]}
            verticalAlign="top"
          />
        </div>
      </div>
    ));
}
