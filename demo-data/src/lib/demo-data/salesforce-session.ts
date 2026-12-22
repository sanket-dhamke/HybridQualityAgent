import { sql } from "../db";
import { openSecret, sealSecret } from "../secret-box";
import { requireVisitorId } from "../visitor";
import type { VisitorSalesforce } from "./salesforce-oauth";

export { parseSalesforceInput, type VisitorSalesforce } from "./salesforce-oauth";

export type PublicSalesforceStatus = {
  configured: boolean;
  loginHost: string;
};

export type SalesforceCaseMapRow = {
  index: number;
  id: string;
  number: string;
};

export async function loadVisitorSalesforceRow(): Promise<VisitorSalesforce | null> {
  const visitorId = requireVisitorId();
  const rows = await sql<{ login_host: string; client_id: string; client_secret: string }>(
    "select login_host, client_id, client_secret from visitor_salesforce_oauth where visitor_id = $1",
    [visitorId],
  );
  const row = rows[0];
  if (!row) return null;
  try {
    return {
      loginHost: row.login_host,
      clientId: await openSecret(row.client_id),
      clientSecret: await openSecret(row.client_secret),
    };
  } catch {
    return null;
  }
}

export async function loadSalesforceForLive(): Promise<VisitorSalesforce | null> {
  return loadVisitorSalesforceRow();
}

export async function saveVisitorSalesforce(creds: VisitorSalesforce): Promise<void> {
  const visitorId = requireVisitorId();
  const clientId = await sealSecret(creds.clientId);
  const clientSecret = await sealSecret(creds.clientSecret);
  await sql(
    `insert into visitor_salesforce_oauth (visitor_id, login_host, client_id, client_secret, updated_at)
     values ($1, $2, $3, $4, now())
     on conflict (visitor_id) do update set
       login_host = excluded.login_host,
       client_id = excluded.client_id,
       client_secret = excluded.client_secret,
       updated_at = now()`,
    [visitorId, creds.loginHost, clientId, clientSecret],
  );
}

export async function clearVisitorSalesforce(): Promise<void> {
  const visitorId = requireVisitorId();
  await sql("delete from visitor_salesforce_cases where visitor_id = $1", [visitorId]);
  await sql("delete from visitor_salesforce_oauth where visitor_id = $1", [visitorId]);
}

export function publicSalesforceStatus(creds: VisitorSalesforce | null): PublicSalesforceStatus {
  return { configured: creds != null, loginHost: creds?.loginHost ?? "" };
}

export async function loadSalesforceCaseMap(): Promise<Map<number, SalesforceCaseMapRow>> {
  const visitorId = requireVisitorId();
  const rows = await sql<{ demo_index: number; case_id: string; case_number: string }>(
    "select demo_index, case_id, case_number from visitor_salesforce_cases where visitor_id = $1",
    [visitorId],
  );
  const map = new Map<number, SalesforceCaseMapRow>();
  for (const row of rows) {
    map.set(Number(row.demo_index), {
      index: Number(row.demo_index),
      id: row.case_id,
      number: row.case_number,
    });
  }
  return map;
}

export async function saveSalesforceCaseRow(row: SalesforceCaseMapRow): Promise<void> {
  const visitorId = requireVisitorId();
  await sql(
    `insert into visitor_salesforce_cases (visitor_id, demo_index, case_id, case_number, updated_at)
     values ($1, $2, $3, $4, now())
     on conflict (visitor_id, demo_index) do update set
       case_id = excluded.case_id,
       case_number = excluded.case_number,
       updated_at = now()`,
    [visitorId, row.index, row.id, row.number],
  );
}

export async function deleteSalesforceCaseRow(index: number): Promise<void> {
  const visitorId = requireVisitorId();
  await sql("delete from visitor_salesforce_cases where visitor_id = $1 and demo_index = $2", [
    visitorId,
    index,
  ]);
}

export async function clearSalesforceCaseMap(): Promise<void> {
  const visitorId = requireVisitorId();
  await sql("delete from visitor_salesforce_cases where visitor_id = $1", [visitorId]);
}
