import { sql } from "../db";

export type DemoRecord = Record<string, unknown>;

type StoreRow = {
  adapter: string;
  records: DemoRecord[] | string;
};

function asRecords(value: DemoRecord[] | string | null | undefined): DemoRecord[] {
  if (Array.isArray(value)) {
    return value.filter((row) => row && typeof row === "object");
  }
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value) as unknown;
      if (Array.isArray(parsed)) {
        return parsed.filter((row) => row && typeof row === "object") as DemoRecord[];
      }
    } catch {
      return [];
    }
  }
  return [];
}

export async function loadRecords(adapter: string): Promise<DemoRecord[]> {
  const rows = await sql<StoreRow>(
    "select adapter, records from demo_adapter_store where adapter = $1",
    [adapter],
  );
  return asRecords(rows[0]?.records);
}

export async function saveRecords(adapter: string, records: DemoRecord[]): Promise<void> {
  await sql(
    `insert into demo_adapter_store (adapter, records, updated_at)
     values ($1, $2::jsonb, now())
     on conflict (adapter) do update set records = excluded.records, updated_at = now()`,
    [adapter, JSON.stringify(records)],
  );
}
