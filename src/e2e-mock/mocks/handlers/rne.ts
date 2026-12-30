import { HttpResponse, type HttpResponseResolver } from "msw/http";
import type { IRNEProxyResponse } from "#/clients/api-proxy/rne/types";

const dirigeants: IRNEProxyResponse["dirigeants"] = [
  {
    nom: "Le Moine",
    nomUsage: "",
    prenom: "Élodie, Anne",
    dateNaissancePartial: "1978-04",
    role: "Présidente",
    estDemissionnaire: false,
    dateDemission: null,
  },
  {
    nom: "Le Moine",
    nomUsage: "",
    prenom: "Élodie",
    dateNaissancePartial: "1983-09",
    role: "Directrice",
    estDemissionnaire: false,
    dateDemission: null,
  },
  {
    nom: "Le Moine",
    nomUsage: "",
    prenom: "Élodie",
    dateNaissancePartial: "1983-09",
    role: "Secrétaire générale",
    estDemissionnaire: true,
    dateDemission: "2024-03-04",
  },
  {
    nom: "Durand",
    nomUsage: "",
    prenom: "Paul",
    dateNaissancePartial: "1971-02",
    role: "Trésorier",
    estDemissionnaire: true,
    dateDemission: "2023-11-20",
  },
  {
    denomination: "HOLDING TEMOIN",
    siren: "990000069",
    natureJuridique: "SAS",
    role: "Administrateur",
    estDemissionnaire: false,
    dateDemission: null,
  },
  {
    denomination: "AUDIT TEMOIN",
    siren: "990000077",
    natureJuridique: "SAS",
    role: "Commissaire aux comptes titulaire",
    estDemissionnaire: false,
    dateDemission: null,
  },
];

export const rneDefaultHandler: HttpResponseResolver = ({ request }) => {
  const siren = new URL(request.url).pathname.split("/").pop();
  switch (siren) {
    case "908595879":
    case "990000010":
    case "990000044":
      return HttpResponse.json({ dirigeants, observations: [] });
    case "990000028":
      return HttpResponse.json({ dirigeants: [], observations: [] });
    case "990000036":
      return new HttpResponse(null, { status: 503 });
    default:
      return HttpResponse.json({});
  }
};

export const rneObservationsFallbackHandler: HttpResponseResolver = ({
  request: _request,
}) => HttpResponse.json([]);
