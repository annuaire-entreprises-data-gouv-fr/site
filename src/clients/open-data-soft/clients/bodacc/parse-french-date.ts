const FRENCH_MONTHS = [
  "janvier",
  "février",
  "mars",
  "avril",
  "mai",
  "juin",
  "juillet",
  "août",
  "septembre",
  "octobre",
  "novembre",
  "décembre",
];

const FRENCH_LONG_DATE = /^(\d{1,2})(?:er)?\s+(\p{L}+)\s+(\d{4})$/u;

/**
 * BODACC judgments published until 2016 have their date written out in
 * French ("6 février 2012", "1er mars 2010", sometimes with non-breaking
 * spaces), more recent ones are ISO dates. Return an ISO date (YYYY-MM-DD)
 * when the date is in French, and the date unchanged otherwise.
 */
export const frenchLongDateToIso = (date: string) => {
  const match = date?.trim().match(FRENCH_LONG_DATE);
  if (!match) {
    return date;
  }

  const [, day, monthName, year] = match;
  const monthIndex = FRENCH_MONTHS.indexOf(monthName.toLowerCase());
  if (monthIndex === -1) {
    return date;
  }

  const month = String(monthIndex + 1).padStart(2, "0");
  return `${year}-${month}-${day.padStart(2, "0")}`;
};
