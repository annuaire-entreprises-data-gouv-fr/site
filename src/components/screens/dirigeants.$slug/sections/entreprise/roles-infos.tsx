import NonRenseigne from "#/components/non-renseigne";
import { Tag } from "#/components-ui/tag";
import type { IRole } from "#/models/rne/types";
import { formatDateLong } from "#/utils/helpers";
import styles from "./dirigeants-table.module.css";
import DisambiguationTooltip from "./disambiguation-tooltip";
import { getRolesToDisplay, isDuplicatedRole } from "./helpers";

export default function RolesInfos({
  roles,
  natureJuridique,
}: {
  roles: IRole[];
  natureJuridique?: string;
}) {
  return (
    <ul className={styles.roles}>
      {getRolesToDisplay(roles).map((role, index, displayedRoles) => (
        <li key={`${role.label}-${index}`}>
          <span
            className={
              role.estDemissionnaire ? styles.demissionnaire : undefined
            }
          >
            {role.label || <NonRenseigne />}
            {role.estDemissionnaire && (
              <>
                {" "}
                <Tag color="warning" size="small">
                  Démissionnaire
                </Tag>
                {role.dateDemission &&
                  ` depuis le ${formatDateLong(role.dateDemission)}`}
              </>
            )}
            {isDuplicatedRole(role, index, displayedRoles) && " (doublon)"}
          </span>
          {natureJuridique && (
            <DisambiguationTooltip
              dataType="rôle"
              isInIg={role.isInIg}
              isInInpi={role.isInInpi}
              natureJuridique={natureJuridique}
            />
          )}
        </li>
      ))}
    </ul>
  );
}
