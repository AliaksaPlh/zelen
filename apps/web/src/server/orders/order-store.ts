import { randomInt } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import {
  orderFileSchema,
  storedOrderSchema,
  type StoredOrder,
} from '@/shared/schemas/order';

// Single-process JSON file for the MVP. Restart keeps the file; deleting it
// drops orders. Do not run this store on more than one server instance.
// The file holds personal data and stays out of git.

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
  const file = await readOrders();
  return file.orders.find((order) => order.id === id) ?? null;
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
