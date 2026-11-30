import { randomInt } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { BlobError, get, put } from '@vercel/blob';
import {
  orderFileSchema,
  storedOrderSchema,
  type StoredOrder,
} from '@/shared/schemas/order';

// Local dev keeps a single-process JSON file. Production on Vercel has no
// durable disk, so each order is a private blob when BLOB_READ_WRITE_TOKEN
// is set. The file holds personal data and stays out of git.

const directory = path.join(process.cwd(), 'data');
const filePath = path.join(directory, 'orders.json');

type OrderFile = { orders: StoredOrder[] };
type OrderDraft = Omit<StoredOrder, 'id' | 'createdAt'>;

const emptyFile: OrderFile = { orders: [] };

let tail: Promise<void> = Promise.resolve();

function withLock<T>(task: () => Promise<T>): Promise<T> {
  const run = tail.then(task, task);
  tail = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

export function appendOrder(draft: OrderDraft): Promise<StoredOrder> {
  if (usesBlobStore()) return appendBlobOrder(draft);
  return withLock(async () => {
    const file = await readOrders();
    const order = storedOrderSchema.parse({
      ...draft,
      id: createOrderId(file.orders),
      createdAt: new Date().toISOString(),
    });
    await writeOrders(
      orderFileSchema.parse({ orders: [...file.orders, order] }),
    );
    return order;
  });
}

export async function findOrder(id: string): Promise<StoredOrder | null> {
  if (!/^[1-9]\d{7}$/.test(id)) return null;
  if (usesBlobStore()) return findBlobOrder(id);
  const file = await readOrders();
  return file.orders.find((order) => order.id === id) ?? null;
}

function usesBlobStore(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

function orderPath(id: string): string {
  return `orders/${id}.json`;
}

async function appendBlobOrder(draft: OrderDraft): Promise<StoredOrder> {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const id = String(randomInt(10_000_000, 100_000_000));
    const order = storedOrderSchema.parse({
      ...draft,
      id,
      createdAt: new Date().toISOString(),
    });
    try {
      await put(orderPath(id), JSON.stringify(order), {
        access: 'private',
        addRandomSuffix: false,
        allowOverwrite: false,
        contentType: 'application/json',
      });
      return order;
    } catch (error) {
      if (await isTakenId(id, error)) continue;
      throw error;
    }
  }
  throw new Error('Could not allocate order id');
}

async function findBlobOrder(id: string): Promise<StoredOrder | null> {
  const result = await get(orderPath(id), {
    access: 'private',
    useCache: false,
  });
  if (!result || result.statusCode !== 200 || !result.stream) return null;

  const raw = await new Response(result.stream).text();
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error('Order store is not valid JSON');
  }
  return storedOrderSchema.parse(parsed);
}

async function isTakenId(id: string, error: unknown): Promise<boolean> {
  if (error instanceof BlobError && /already exists/i.test(error.message)) {
    return true;
  }
  try {
    return (await findBlobOrder(id)) !== null;
  } catch {
    return false;
  }
}

function createOrderId(orders: StoredOrder[]): string {
  const taken = new Set(orders.map((order) => order.id));
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const id = String(randomInt(10_000_000, 100_000_000));
    if (!taken.has(id)) return id;
  }
  throw new Error('Could not allocate order id');
}

async function readOrders(): Promise<OrderFile> {
  let raw: string;
  try {
    raw = await readFile(filePath, 'utf8');
  } catch (error) {
    if (isMissingFile(error)) return emptyFile;
    throw error;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error('Order store is not valid JSON');
  }
  return orderFileSchema.parse(parsed);
}

async function writeOrders(file: OrderFile): Promise<void> {
  await mkdir(directory, { recursive: true });
  const tempPath = path.join(directory, `orders.${process.pid}.tmp`);
  await writeFile(tempPath, `${JSON.stringify(file, null, 2)}\n`, 'utf8');
  await rename(tempPath, filePath);
}

function isMissingFile(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === 'ENOENT'
  );
}
