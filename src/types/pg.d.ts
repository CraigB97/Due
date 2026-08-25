declare module "pg" {
  export class Pool {
    constructor(config: {
      connectionString: string;
      max?: number;
      ssl?: { rejectUnauthorized: boolean };
    });

    query<T extends Record<string, unknown> = Record<string, unknown>>(
      text: string,
      values?: unknown[],
    ): Promise<{ rows: T[] }>;
  }
}
