import {
  escapeString,
  formatAdresse,
  formatAge,
  formatCurrency,
  formatDate,
  formatDateLong,
  formatFirstNames,
  formatLastName,
  removeSpecialChars,
} from "./formatting";

const adresses = [
  {
    fields: {
      complement: "ZAC DE COURTINE IV",
      numeroVoie: null,
      indiceRepetition: null,
      typeVoie: "RUE",
      libelleVoie: "RIGOBERTA MENCHU",
      codePostal: "84000",
      libelleCommune: "AVIGNON",
      libelleCommuneEtranger: null,
      distributionSpeciale: null,
      codeCommune: "84007",
      codeCedex: null,
      libelleCommuneCedex: null,
      pays: null,
    },
    expected: "ZAC DE COURTINE IV, RUE RIGOBERTA MENCHU, 84000 AVIGNON",
  },
  {
    fields: {
      complement: "CHEZ MADAME GENEVIEVE GUINJARD",
      numeroVoie: "1",
      indiceRepetition: null,
      typeVoie: "RUE",
      libelleVoie: "RAMEAU",
      codePostal: "60300",
      libelleCommune: "SENLIS",
      libelleCommuneEtranger: null,
      distributionSpeciale: null,
      codeCommune: "60612",
      codeCedex: null,
      libelleCommuneCedex: null,
      codePaysEtranger: null,
      libellePaysEtranger: null,
    },
    expected: "CHEZ MADAME GENEVIEVE GUINJARD, 1 RUE RAMEAU, 60300 SENLIS",
  },
  {
    fields: {
      complement: "17F PLATINIUM",
      numeroVoie: null,
      indiceRepetition: null,
      typeVoie: null,
      libelleVoie: "N0 233 TAI CANG ROAD",
      codePostal: null,
      libelleCommune: null,
      libelleCommuneEtranger: "200020 SHANGAI",
      distributionSpeciale: null,
      codeCommune: null,
      codeCedex: null,
      libelleCedex: null,
      codePaysEtranger: "99216",
      libellePaysEtranger: "CHINE",
    },
    expected: "17F PLATINIUM, N0 233 TAI CANG ROAD, 200020 SHANGAI, CHINE",
  },
];

describe("Check formatAdresse", () => {
  adresses.map((adress) =>
    test(`Success : ${adress.expected}`, () => {
      expect(formatAdresse(adress.fields)).toBe(adress.expected);
    })
  );
});

describe("Check formatCurrency", () => {
  const expected = [
    "-100 Mds €",
    "-9.9 M €",
    "-1 K €",
    "0 €",
    "100 €",
    "10 K €",
    "1 M €",
    "100 Mds €",
    undefined,
    null,
    "",
    "hello skelz",
  ];

  for (const [index, value] of [
    -100_000_000_000,
    -9_999_999,
    -1000,
    0,
    100,
    10_000,
    1_000_000,
    100_000_000_000,
    undefined,
    null,
    "",
    "hello skelz",
  ].entries()) {
    test(`${value} : ${formatCurrency(value)} - ${expected[index]}`, () => {
      expect(formatCurrency(value)).toBe(expected[index]);
    });
  }
});

describe("Check escapeString", () => {
  test("Success", () => {
    expect(escapeString("ksdn'fk'jdnsfㅤé")).toBe("ksdn-fk-jdnsf-e");
  });
});

describe("Check removeSpecialChars", () => {
  test("Success", () => {
    expect(removeSpecialChars("ksㅤdn'fk'jdnsfㅤé")).toBe("ksㅤdn'fk'jdnsfㅤe");
  });
});

describe("Check formatFirstNames", () => {
  test("Success", () => {
    expect(formatFirstNames("Xavier, marie, Erwan", ", ")).toStrictEqual({
      prenom: "Xavier",
      prenoms: "Xavier, Marie, Erwan",
    });
    expect(formatFirstNames("Xavier marie Erwan", " ")).toStrictEqual({
      prenom: "Xavier",
      prenoms: "Xavier, Marie, Erwan",
    });
    expect(formatFirstNames("", ", ")).toStrictEqual({
      prenom: "",
      prenoms: "",
    });
    expect(formatLastName("Monnier")).toStrictEqual("MONNIER");
    expect(formatLastName("")).toStrictEqual("");
  });
});

describe("Check formatDate", () => {
  // Browsers east of UTC parsed date-times without a time zone on the
  // previous day: run in such a time zone whatever the machine's
  const initialTimeZone = process.env.TZ;
  beforeAll(() => {
    process.env.TZ = "Asia/Tokyo";
  });
  afterAll(() => {
    process.env.TZ = initialTimeZone;
  });

  test("Date-time without a time zone keeps its date in any time zone", () => {
    expect(formatDate("2025-12-06T00:30:00")).toBe("06/12/2025");
    expect(formatDate("2025-12-06T23:59:59.123")).toBe("06/12/2025");
    expect(formatDateLong("2025-12-06T00:30")).toBe("6 décembre 2025");
  });

  test("Date and date-time with a time zone", () => {
    expect(formatDate("2025-12-06")).toBe("06/12/2025");
    expect(formatDate("2025-12-05T23:30:00Z")).toBe("05/12/2025");
    expect(formatDate("2025-12-06T00:30:00+01:00")).toBe("05/12/2025");
  });
});

describe("Check formatAge", () => {
  // Browsers west of UTC read the first day of a month as the previous
  // month: run in such a time zone whatever the machine's
  const initialTimeZone = process.env.TZ;
  beforeAll(() => {
    process.env.TZ = "America/Martinique";
  });
  afterAll(() => {
    process.env.TZ = initialTimeZone;
  });

  test("Age is computed from the given date", () => {
    const now = new Date("2026-12-22T08:00:00Z");
    expect(formatAge("2001-08-23", now)).toBe("25 ans");
    expect(formatAge("2025-12-01", now)).toBe("1 an");
    expect(formatAge("2026-09-01", now)).toBe("3 mois");
    expect(formatAge("2026-12-01", now)).toBeUndefined();
  });

  test("Age does not depend on the time zone", () => {
    expect(formatAge("2026-09-01", new Date("2026-12-15T12:00:00Z"))).toBe(
      "3 mois"
    );
  });
});
