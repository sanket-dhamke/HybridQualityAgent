import { sql } from "../db";
import { requireVisitorId } from "../visitor";

export type DemoRecord = Record<string, unknown>;

const MAX_RECORDS = 250;
const MAX_VISITORS = 200;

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
  const visitorId = requireVisitorId();
  const rows = await sql<StoreRow>(
    "select adapter, records from demo_adapter_store where visitor_id = $1 and adapter = $2",
    [visitorId, adapter],
  );
  return asRecords(rows[0]?.records);
}

export async function saveRecords(adapter: string, records: DemoRecord[]): Promise<void> {
  const visitorId = requireVisitorId();
  const clipped = records.slice(0, MAX_RECORDS);
  await sql(
    `insert into demo_adapter_store (visitor_id, adapter, records, updated_at)
     values ($1, $2, $3::jsonb, now())
     on conflict (visitor_id, adapter) do update set records = excluded.records, updated_at = now()`,
    [visitorId, adapter, JSON.stringify(clipped)],
  );
  await sql(
    `delete from demo_adapter_store
     where visitor_id in (
       select visitor_id from (
         select visitor_id, row_number() over (order by max(updated_at) desc) as rn
         from demo_adapter_store
         group by visitor_id
       ) ranked
       where rn > $1
     )`,
    [MAX_VISITORS],
  );
}
