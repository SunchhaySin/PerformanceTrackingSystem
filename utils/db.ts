import { connect } from "@tidbcloud/serverless";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("Missing DATABASE_URL");

export const conn = connect({ url });

// SELECT: returns a list of rows
export async function query(sql: string, params: any[] = []): Promise<any[]> {
  const rows = await conn.execute(sql, params);
  return rows as any[];
}
// INSERT: returns the new row's id
export async function insert(sql: string, params: any[] = []): Promise<number> {
  const result: any = await conn.execute(sql, params, { fullResult: true });
  return Number(result.lastInsertId);
}

export async function transaction(work: (tx: any) => Promise<void>) {
  const tx = await conn.begin();
  try {
    await work(tx);
    await tx.commit();
  } catch (e) {
    await tx.rollback();
    throw e;
  }
}
