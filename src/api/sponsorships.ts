import api from "./axios";

export interface SponsorPackage {
  key: string;
  name: string;
  what: string;
  price: number;
}

export const sponsorshipsApi = {
  packages: (): Promise<{ packages: SponsorPackage[]; maxSeats: number }> =>
    api.get("/api/sponsorships/packages").then((r) => r.data),
  checkout: (input: {
    package: string;
    seats: number;
    organisation: string;
    contactName: string;
    email: string;
    phone: string;
  }): Promise<{ reference: string; authorizationUrl: string; amount: number }> =>
    api.post("/api/sponsorships/checkout", input).then((r) => r.data),
  verify: (reference: string): Promise<{ status: string; seats: number; organisation: string; email: string }> =>
    api.get(`/api/sponsorships/verify/${encodeURIComponent(reference)}`).then((r) => r.data),
};
