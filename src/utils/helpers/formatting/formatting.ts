import { InternalError } from "#/models/exceptions";
import { libelleFromTypeVoie } from "#/utils/helpers/formatting/labels";
import { logErrorInSentry } from "#/utils/sentry";

const timeZone = "UTC";

/**
 * Wrapper that ensure every formatter is safe to run
 * @param castAndFormat
 * @returns
 */
const safe =
  <T extends unknown[], R>(castAndFormat: (...args: T) => R) =>
  (...args: T): R | string => {
    try {
      return castAndFormat(...args);
    } catch (e: any) {
      let argsAsString = "";
      try {
        argsAsString = args.toString();
      } catch {
        // Keep the formatter fallback empty when arguments cannot be stringified.
      }
      logErrorInSentry(
        new InternalError({
          message: "Formatting error",
          cause: e,
          context: {
            details: argsAsString,
          },
        })
      );

      return argsAsString;
    }
  };

/** Date and time without a time zone, e.g. 2025-12-06T00:30:00 */
const DATE_TIME_WITHOUT_TIME_ZONE =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/;

/**
 * Date-times without a time zone are parsed as UTC, like date-only strings.
 * `new Date` would read them in the local time zone, which differs between
 * the server and the browser: dates are formatted in UTC, so the date shown
 * could change between server rendering and hydration.
 */
const castDate = (date: string | Date) => {
  if (typeof date !== "string") {
    return date;
  }
  return new Date(DATE_TIME_WITHOUT_TIME_ZONE.test(date) ? `${date}Z` : date);
};

const longDateOptions: Intl.DateTimeFormatOptions = {
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone,
};

const longDatePartial: Intl.DateTimeFormatOptions = {
  year: "numeric",
  month: "long",
  timeZone,
};

const yearOption: Intl.DateTimeFormatOptions = {
  year: "numeric",
  timeZone,
};

/**
 * Format a string as percentage
 * @param value
 * @param digits number of digits
 * @returns
 */
// biome-ignore lint/style/noInferrableTypes: needed for the safe function inference
export const formatPercentage = safe((value: string, digits: number = 1) => {
  const number = Number.parseFloat(value);
  if (!number) {
    return;
  }

  return `${Number.parseFloat(value).toFixed(digits)}%`;
});

export const formatCurrency = safe(
  (value: string | number | undefined | null) => {
    const number = Number.parseInt(`${value}`, 10);
    if (!number && number !== 0) {
      return value as string;
    }

    const unitlist = ["€", "K €", "M €", "Mds €"];
    const sign = Math.sign(number);

    const orderOfMagnitude = Math.floor(
      (Math.abs(number).toString().length - 1) / 3
    );
    const magnitude = 1000 ** orderOfMagnitude;
    const roundedValue = Math.floor(Math.abs(number / magnitude) * 10) / 10;

    return `${sign * roundedValue} ${unitlist[orderOfMagnitude]}`;
  }
);

export const formatDateYear = safe(
  (date: string | Date): string | undefined => {
    if (!date) {
      return;
    }
    return new Intl.DateTimeFormat("fr-FR", yearOption).format(castDate(date));
  }
);

export const formatDatePartial = safe((date: string | Date | undefined) => {
  if (!date) {
    return;
  }
  return new Intl.DateTimeFormat("fr-FR", longDatePartial).format(
    castDate(date)
  );
});

export const formatDateLong = safe((date: string | Date) => {
  if (!date) {
    return;
  }
  return new Intl.DateTimeFormat("fr-FR", longDateOptions).format(
    castDate(date)
  );
});

export const formatDate = safe((date: string | Date | undefined) =>
  date
    ? new Intl.DateTimeFormat("fr-FR", { timeZone }).format(castDate(date))
    : undefined
);

/**
 * Takes a YYYY-MM and return YYYY-MM-DD interval from begining to end of month
 *
 * @param dPartial
 * @returns [dmin, dmax]
 */
export const formatMonthIntervalFromPartialDate = safe((dPartial: string) => {
  const [yyyy, mm] = dPartial.split("-");

  const lastDayOfMonth = new Date(
    Number.parseInt(yyyy, 10),
    Number.parseInt(mm, 10),
    0
  ).getDate();

  return [`${dPartial}-01`, `${dPartial}-${lastDayOfMonth}`] as const;
});

/**
 * Takes a YYYYMM and return a date
 *
 * @param dPartial
 * @returns Date
 */
export const getDateFromYYYYMM = safe((dPartial: string) => {
  const yyyy = Number.parseInt(dPartial.slice(0, 4), 10);
  const mm = Number.parseInt(dPartial.slice(4, 6), 10);

  const date = new Date(yyyy, mm, 1);
  return date;
});

/**
 * Takes a YYYY-MM-DD and convert it to an age
 */
export const convertDateToAge = safe((d: string) => {
  const ageMilliseconds = Date.now() - new Date(d).getTime();

  if (Number.isNaN(ageMilliseconds)) {
    return "";
  }

  // this is an approximation of age
  const age = Math.floor(ageMilliseconds / 31_557_600_000);
  return age;
});

/**
 * Age of a date, in months or years. Months are compared in UTC, like dates
 * are formatted, so that the age does not depend on the time zone.
 */
export const formatAge = safe((date: string | Date, now: Date = new Date()) => {
  const then = castDate(date);
  const monthDiff =
    now.getUTCMonth() -
    then.getUTCMonth() +
    12 * (now.getUTCFullYear() - then.getUTCFullYear());

  if (monthDiff >= 12) {
    const yearAge = Math.round(monthDiff / 12);
    return `${yearAge} an${yearAge >= 2 ? "s" : ""}`;
  }
  if (monthDiff === 0) {
    return;
  }
  return `${monthDiff} mois`;
});

export const capitalize = safe((str: string) => {
  if (!str) {
    return str;
  }

  return str.charAt(0).toUpperCase() + str.toLowerCase().slice(1);
});

// biome-ignore lint/style/noInferrableTypes: needed for the safe function inference
export const formatIntFr = safe((intAsString: string = "") => {
  if (!intAsString) {
    return intAsString;
  }
  return intAsString.replace(/(\d)(?=(\d{3})+$)/g, "$1 ");
});

const FORMAT_TVA_PATTERN = /([\p{L}0-9])(?=(?:[\p{L}0-9]{3})+$)/gu;

// biome-ignore lint/style/noInferrableTypes: needed for the safe function inference
export const formatTVA = safe((tva: string = "") => {
  if (!tva) {
    return tva;
  }
  return tva.replace(FORMAT_TVA_PATTERN, "$1 ");
});

// biome-ignore lint/style/noInferrableTypes: needed for the safe function inference
export const formatFloatFr = safe((floatAsString: string = "") => {
  if (!floatAsString) {
    return floatAsString;
  }
  const floatAsNumber = Number.parseFloat(floatAsString);
  return new Intl.NumberFormat("fr-FR").format(floatAsNumber);
});

/**
 * Serialize for injection in client script
 * @param term
 * @returns
 */
export const serializeForClientScript = (term = "") => {
  // remove signle quotes as they dont get serialize by encode/decodeUriComponent
  return encodeURIComponent(term.replaceAll("'", ""));
};

/**
 * Replace every chars that are not letters or numbers with -
 * @param term
 * @returns
 */
export const escapeString = (term = "") =>
  removeSpecialChars(term).replaceAll(/[^a-zA-Z0-9]/g, "-");

/**
 * Normalize string and remove special chars & diacritics before using a term in search
 */
export const removeSpecialChars = (term = "") =>
  term
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+$/, "")
    .replace(/^\s+/, "");

/**
 * Turn a string into a slug for URL use
 */
export const slugify = (text: string) =>
  text
    .toString()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "")
    .replace(/--+/g, "-");

/**
 * Removes whitespace
 */
export const trimWhitespace = (term = "") => term.split(" ").join("");

/**
 * Parse an int and return default value in case of failure
 */
export const parseIntWithDefaultValue = (
  intAsString: string,
  defaultValue = 0
) => {
  try {
    const result = Number.parseInt(intAsString, 10);
    if (Number.isNaN(result)) {
      throw new Error("Failed to parse integer");
    }
    return result;
  } catch {
    return defaultValue;
  }
};

const wrapWord = (word: string | null | undefined = "", punct = " ") => {
  if (!word) {
    return "";
  }
  return word.toString().toUpperCase() + punct;
};

interface IAdressFields {
  codeCedex?: string | null | undefined;
  codePaysEtranger?: string | null | undefined;
  codePostal?: string | null | undefined;
  complement?: string | null | undefined;
  dernierNumeroVoie?: string | null | undefined;
  distributionSpeciale?: string | null | undefined;
  indiceRepetition?: string | null | undefined;
  libelleCommune?: string | null | undefined;
  libelleCommuneCedex?: string | null | undefined;
  libelleCommuneEtranger?: string | null | undefined;
  libellePaysEtranger?: string | null | undefined;
  libelleVoie?: string | null | undefined;
  numeroVoie?: string | null | undefined;
  typeVoie?: string | null | undefined;
}

export const formatAdresse = ({
  complement = "",
  numeroVoie = "",
  dernierNumeroVoie = "",
  indiceRepetition = "",
  typeVoie = "",
  libelleVoie = "",
  distributionSpeciale = "",
  codePostal = "",
  libelleCommune = "",
  codeCedex = "",
  libelleCommuneCedex = "",
  libelleCommuneEtranger = "",
  codePaysEtranger = "",
  libellePaysEtranger = "",
}: IAdressFields) => {
  if (
    !(
      complement ||
      numeroVoie ||
      dernierNumeroVoie ||
      typeVoie ||
      libelleCommune ||
      distributionSpeciale ||
      codePostal ||
      codeCedex ||
      libelleVoie ||
      libelleCommuneEtranger ||
      codePaysEtranger ||
      libellePaysEtranger
    )
  ) {
    return "";
  }

  const fullLibelleFromTypeVoie = libelleFromTypeVoie(typeVoie || "");

  return [
    wrapWord(complement, ", "),
    wrapWord(
      `${numeroVoie ?? ""}${dernierNumeroVoie ? `-${dernierNumeroVoie}` : ""}`
    ),
    wrapWord(indiceRepetition),
    wrapWord(fullLibelleFromTypeVoie),
    wrapWord(libelleVoie, ", "),
    wrapWord(distributionSpeciale, ", "),
    wrapWord(codeCedex || codePostal),
    wrapWord(
      libelleCommuneCedex || libelleCommune || libelleCommuneEtranger,
      ""
    ),
    libellePaysEtranger ? `, ${wrapWord(libellePaysEtranger, "")}` : "",
  ].join("");
};

export const agregateTripleFields = (
  field1: string | null,
  field2: string | null,
  field3: string | null
) => {
  if (!(field1 || field2 || field3)) {
    return null;
  }
  const field = `${field1 || ""} ${field2 || ""} ${field3 || ""}`;
  return field.trim();
};

export const formatFirstNames = (firstNames: string, separator: ", " | " ") => {
  const formatted = (firstNames || "")
    .split(separator)
    .map((prenom) => prenom.split("-").map(capitalize).join("-"))
    .filter((name) => !!name);

  return {
    prenom: formatted.length > 0 ? formatted[0] : "",
    prenoms: formatted.join(", "),
  };
};

export const formatLastName = (lastname: string) => {
  const nom = (lastname || "").toUpperCase();

  return nom;
};

export const formatNameFull = (nomPatronymique = "", nomUsage = "") => {
  if (nomUsage && nomPatronymique) {
    return `${nomUsage} (${nomPatronymique})`;
  }
  return nomUsage || nomPatronymique || "";
};

export const formatRole = (role: string) => {
  if (!role) {
    return "";
  }
  return removeSpecialChars(role).toUpperCase();
};

/**
 * Returns "s" if the array has more than one element, otherwise an empty string.
 *
 * @param {any[]} array - The input array to check.
 * @returns {string} - "s" if the array has more than one element, otherwise "".
 */
export const pluralize = (array: any[]) => {
  if (!Array.isArray(array)) {
    throw new Error("The input must be an array.");
  }
  return array.length > 1 ? "s" : "";
};

export const formatNumber = (number: number) =>
  new Intl.NumberFormat("fr-FR").format(number);
