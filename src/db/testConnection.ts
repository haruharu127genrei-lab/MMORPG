import 'dotenv/config';
import path from 'path';
import { fileURLToPath } from 'url';
import { Pool } from 'pg';
import { createPool } from './index.ts';

export interface DbConnectionTestResult {
  ok: boolean;
  mode: 'DATABASE_URL' | 'SQL_VARS';
  database?: string;
  serverTime?: string;
  error?: string;
}

/**
 * SQLデータベースへの疎通確認を行うシンプルなテスト関数。
 * 環境変数 DATABASE_URL が設定されている場合はそちらで接続テストを行い、
 * 未設定の場合は Cloud SQL 用の SQL_* プールで疎通確認を行います。
 */
export async function testDatabaseConnection(
  databaseUrl: string | undefined = process.env.DATABASE_URL
): Promise<DbConnectionTestResult> {
  if (databaseUrl && databaseUrl.trim().length > 0) {
    const useSsl = databaseUrl.includes('sslmode=require');
    const tempPool = new Pool({
      connectionString: databaseUrl,
      ssl: useSsl ? { rejectUnauthorized: false } : undefined,
      max: 1,
      connectionTimeoutMillis: 10000,
    });

    try {
      const res = await tempPool.query<{
        server_time: Date;
        database_name: string;
      }>('SELECT NOW() AS server_time, current_database() AS database_name');
      const row = res.rows[0];
      const serverTime = row?.server_time ? String(row.server_time) : undefined;
      console.log(
        `[DB接続テスト] 接続成功 (DATABASE_URL) | DB: ${row?.database_name} | サーバー時刻: ${serverTime}`
      );
      return {
        ok: true,
        mode: 'DATABASE_URL',
        database: row?.database_name,
        serverTime,
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error(`[DB接続テスト] 接続失敗 (DATABASE_URL): ${message}`);
      return {
        ok: false,
        mode: 'DATABASE_URL',
        error: message,
      };
    } finally {
      await tempPool.end().catch(() => {});
    }
  }

  const pool = createPool();
  try {
    const res = await pool.query<{
      server_time: Date;
      database_name: string;
    }>('SELECT NOW() AS server_time, current_database() AS database_name');
    const row = res.rows[0];
    const serverTime = row?.server_time ? String(row.server_time) : undefined;
    console.log(
      `[DB接続テスト] 接続成功 (SQL_*) | DB: ${row?.database_name} | サーバー時刻: ${serverTime}`
    );
    return {
      ok: true,
      mode: 'SQL_VARS',
      database: row?.database_name,
      serverTime,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[DB接続テスト] 接続失敗 (SQL_*): ${message}`);
    return {
      ok: false,
      mode: 'SQL_VARS',
      error: message,
    };
  }
}

const currentFile = fileURLToPath(import.meta.url);
if (process.argv[1] && path.resolve(process.argv[1]) === currentFile) {
  testDatabaseConnection().then((result) => {
    process.exit(result.ok ? 0 : 1);
  });
}
