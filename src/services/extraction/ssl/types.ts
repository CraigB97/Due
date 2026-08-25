import type { PeerCertificate } from "node:tls";

export type HostnameValidationResult =
  | {
      ok: true;
      hostname: string;
      source: string;
    }
  | {
      ok: false;
      message: string;
    };

export type PublicDnsResolutionResult =
  | {
      ok: true;
      addresses: string[];
      hostname: string;
      source: string;
    }
  | {
      ok: false;
      message: string;
    };

export type CertificateConnectionResult =
  | {
      ok: true;
      certificate: PeerCertificate;
    }
  | {
      ok: false;
      message: string;
    };

export type SslCertificateDetails = {
  domain: string;
  issuer: string;
  subject: string;
  validFrom: string;
  validFromIso: string;
  validUntil: string;
  validUntilIso: string;
  daysRemaining: number;
};
