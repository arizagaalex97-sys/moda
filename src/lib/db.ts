import { promises as fs } from 'node:fs';
import path from 'node:path';
import initialDb from '@/data/bd.json';
import type { StoreDatabase } from '@/lib/store-types';

export * from '@/lib/store-types';

const DB_PATH = path.join(process.cwd(), 'src', 'data', 'bd.json');

export async function readDatabase(): Promise<StoreDatabase> {
  try {
    const raw = await fs.readFile(DB_PATH, 'utf-8');
    return JSON.parse(raw) as StoreDatabase;
  } catch {
    return structuredClone(initialDb) as StoreDatabase;
  }
}

export async function writeDatabase(data: StoreDatabase): Promise<StoreDatabase> {
  const nextData: StoreDatabase = {
    ...data,
    meta: {
      ...data.meta,
      updatedAt: new Date().toISOString(),
    },
  };
  await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
  await fs.writeFile(DB_PATH, JSON.stringify(nextData, null, 2), 'utf-8');
  return nextData;
}
