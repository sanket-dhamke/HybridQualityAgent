import { sql } from "../db";
import { openSecret, sealSecret } from "../secret-box";
import { requireVisitorId } from "../visitor";
import {
  normalizeSalesforceLoginHost,
  SF_LOGIN_PRODUCTION,
  type VisitorSalesforce,
} from "./salesforce-soap";

export {
  normalizeSalesforceLoginHost,
  parseSalesforceInput,
  SF_LOGIN_PRODUCTION,
  SF_LOGIN_SANDBOX,
  type VisitorSalesforce,
} from "./salesforce-soap";

export type PublicSalesforceStatus = {
  configured: boolean;
  username: string;
  loginHost: string;
};

export type SalesforceCaseMapRow = {
  index: number;
  id: string;
  number: string;
};

export async function loadVisitorSalesforceRow(): Promise<VisitorSalesforce | null> {
  const visitorId = requireVisitorId();
  const rows = await sql<{
    username: string;
    password: string;
    token: string;
    login_host: string;
  }>("select username, password, token, login_host from visitor_salesforce where visitor_id = $1", [
    visitorId,
  ]);
  const row = rows[0];
  if (!row) return null;
  let password: string;
  let token: string;
  try {
    password = await openSecret(row.password);
    token = row.token ? await openSecret(row.token) : "";
  } catch {
    return null;
  }
  const creds: VisitorSalesforce = {
    username: row.username,
    password,
    token,
    loginHost: normalizeSalesforceLoginHost(row.login_host) || SF_LOGIN_PRODUCTION,
  };
  if (!row.password.startsWith("v1:") || (row.token && !row.token.startsWith("v1:"))) {
    await saveVisitorSalesforce(creds);
  }
  return creds;
}

export async function loadSalesforceForLive(): Promise<VisitorSalesforce | null> {
  return loadVisitorSalesforceRow();
}

export async function saveVisitorSalesforce(creds: VisitorSalesforce): Promise<void> {
  const visitorId = requireVisitorId();
  const password = await sealSecret(creds.password);
  const token = creds.token ? await sealSecret(creds.token) : "";
  await sql(
    `insert into visitor_salesforce (visitor_id, username, password, token, login_host, updated_at)
     values ($1, $2, $3, $4, $5, now())
     on conflict (visitor_id) do update set
       username = excluded.username,
       password = excluded.password,
       token = excluded.token,
       login_host = excluded.login_host,
       updated_at = now()`,
    [visitorId, creds.username, password, token, creds.loginHost],
  );
}

export async function clearVisitorSalesforce(): Promise<void> {
  const visitorId = requireVisitorId();
  await sql("delete from visitor_salesforce_cases where visitor_id = $1", [visitorId]);
  await sql("delete from visitor_salesforce where visitor_id = $1", [visitorId]);
}

export function publicSalesforceStatus(creds: VisitorSalesforce | null): PublicSalesforceStatus {
  if (!creds) {
    return { configured: false, username: "", loginHost: SF_LOGIN_PRODUCTION };
  }
  return {
    configured: true,
    username: creds.username,
    loginHost: creds.loginHost,
  };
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
