import { frenchLongDateToIso } from "./parse-french-date";

describe("frenchLongDateToIso", () => {
  test("Converts French long dates to ISO", () => {
    expect(frenchLongDateToIso("6 février 2012")).toBe("2012-02-06");
    expect(frenchLongDateToIso("18 avril 2011")).toBe("2011-04-18");
    expect(frenchLongDateToIso("1er mars 2010")).toBe("2010-03-01");
    expect(frenchLongDateToIso("9\u00a0décembre\u00a02008")).toBe("2008-12-09");
    expect(frenchLongDateToIso(" 23 Août 2014 ")).toBe("2014-08-23");
  });

  test("Keeps other dates unchanged", () => {
    expect(frenchLongDateToIso("2020-11-19")).toBe("2020-11-19");
    expect(frenchLongDateToIso("")).toBe("");
    expect(frenchLongDateToIso("6 brumaire 2012")).toBe("6 brumaire 2012");
  });
});
