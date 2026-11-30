import { TransactionRecord, ExceptionRecord, SpeedRecord } from '../types';
import { extractDateKeyIST } from './istDate';

/**
 * Permanent Historical Storage Layer (IndexedDB + localStorage sync)
 * Ensures every transaction, exception, and speed telemetry record is stored permanently
 * with its original IST date and timestamp, and previous days are NEVER overwritten.
 */

const DB_NAME = 'FreeFlowIndiaHistoricalDB';
const DB_VERSION = 1;

const STORE_TRANSACTIONS = 'transactions';
const STORE_EXCEPTIONS = 'exceptions';
const STORE_SPEED_RECORDS = 'speedRecords';

function isIndexedDBAvailable(): boolean {
  return typeof window !== 'undefined' && 'indexedDB' in window && window.indexedDB !== null;
}

function openHistoricalDB(): Promise<IDBDatabase | null> {
  if (!isIndexedDBAvailable()) return Promise.resolve(null);

  return new Promise((resolve) => {
    try {
      const request = window.indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_TRANSACTIONS)) {
          const txnStore = db.createObjectStore(STORE_TRANSACTIONS, { keyPath: 'transactionId' });
          txnStore.createIndex('dateIst', 'dateIst', { unique: false });
          txnStore.createIndex('timestamp', 'timestamp', { unique: false });
        }
        if (!db.objectStoreNames.contains(STORE_EXCEPTIONS)) {
          const excStore = db.createObjectStore(STORE_EXCEPTIONS, { keyPath: 'exceptionId' });
          excStore.createIndex('dateIst', 'dateIst', { unique: false });
          excStore.createIndex('timestamp', 'timestamp', { unique: false });
        }
        if (!db.objectStoreNames.contains(STORE_SPEED_RECORDS)) {
          const spdStore = db.createObjectStore(STORE_SPEED_RECORDS, { keyPath: 'recordId' });
          spdStore.createIndex('dateIst', 'dateIst', { unique: false });
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function readAllFromStore<T>(db: IDBDatabase, storeName: string): Promise<T[]> {
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(storeName, 'readonly');
      const store = tx.objectStore(storeName);
      const req = store.getAll();
      req.onsuccess = () => resolve((req.result as T[]) || []);
      req.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });
}

function putRecordsInStore<T>(db: IDBDatabase, storeName: string, records: T[]): Promise<void> {
  if (records.length === 0) return Promise.resolve();
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      for (const rec of records) {
        store.put(rec);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

function clearStore(db: IDBDatabase, storeName: string): Promise<void> {
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

/**
 * Ensures every transaction has an explicit canonical dateIst field without altering its original timestamp
 */
export function normalizeTransactionRecord(txn: TransactionRecord): TransactionRecord {
  const dateIst = extractDateKeyIST(txn.timestamp, txn.dateIst);
  return txn.dateIst === dateIst ? txn : { ...txn, dateIst };
}

/**
 * Ensures every exception has an explicit canonical dateIst field without altering its original timestamp
 */
export function normalizeExceptionRecord(exc: ExceptionRecord): ExceptionRecord {
  const dateIst = extractDateKeyIST(exc.timestamp, exc.dateIst);
  return exc.dateIst === dateIst ? exc : { ...exc, dateIst };
}

/**
 * Deduplicates and merges two arrays of records by key, preferring newer updates while never losing older dates
 */
export function mergeTransactionsPermanent(
  primary: TransactionRecord[],
  archived: TransactionRecord[]
): TransactionRecord[] {
  const map = new Map<string, TransactionRecord>();
  for (const item of archived) {
    const norm = normalizeTransactionRecord(item);
    map.set(norm.transactionId, norm);
  }
  for (const item of primary) {
    const norm = normalizeTransactionRecord(item);
    map.set(norm.transactionId, norm);
  }
  return Array.from(map.values()).sort((a, b) => (b.timestamp || '').localeCompare(a.timestamp || ''));
}

export function mergeExceptionsPermanent(
  primary: ExceptionRecord[],
  archived: ExceptionRecord[]
): ExceptionRecord[] {
  const map = new Map<string, ExceptionRecord>();
  for (const item of archived) {
    const norm = normalizeExceptionRecord(item);
    map.set(norm.exceptionId, norm);
  }
  for (const item of primary) {
    const norm = normalizeExceptionRecord(item);
    map.set(norm.exceptionId, norm);
  }
  return Array.from(map.values()).sort((a, b) => (b.timestamp || '').localeCompare(a.timestamp || ''));
}

export function mergeSpeedRecordsPermanent(
  primary: SpeedRecord[],
  archived: SpeedRecord[]
): SpeedRecord[] {
  const map = new Map<string, SpeedRecord>();
  for (const item of archived) {
    map.set(item.recordId, item);
  }
  for (const item of primary) {
    map.set(item.recordId, item);
  }
  return Array.from(map.values()).sort((a, b) => (b.timestamp || '').localeCompare(a.timestamp || ''));
}

/**
 * Loads all permanently archived records from IndexedDB
 */
export async function loadHistoricalArchive(): Promise<{
  transactions: TransactionRecord[];
  exceptions: ExceptionRecord[];
  speedRecords: SpeedRecord[];
}> {
  const db = await openHistoricalDB();
  if (!db) {
    return { transactions: [], exceptions: [], speedRecords: [] };
  }
  const [transactions, exceptions, speedRecords] = await Promise.all([
    readAllFromStore<TransactionRecord>(db, STORE_TRANSACTIONS),
    readAllFromStore<ExceptionRecord>(db, STORE_EXCEPTIONS),
    readAllFromStore<SpeedRecord>(db, STORE_SPEED_RECORDS)
  ]);
  db.close();
  return { transactions, exceptions, speedRecords };
}

/**
 * Upserts transactions permanently into IndexedDB without erasing other dates
 */
export async function persistTransactionsToArchive(transactions: TransactionRecord[]): Promise<void> {
  const db = await openHistoricalDB();
  if (!db) return;
  await putRecordsInStore(db, STORE_TRANSACTIONS, transactions.map(normalizeTransactionRecord));
  db.close();
}

/**
 * Upserts exceptions permanently into IndexedDB without erasing other dates
 */
export async function persistExceptionsToArchive(exceptions: ExceptionRecord[]): Promise<void> {
  const db = await openHistoricalDB();
  if (!db) return;
  await putRecordsInStore(db, STORE_EXCEPTIONS, exceptions.map(normalizeExceptionRecord));
  db.close();
}

/**
 * Upserts speed records permanently into IndexedDB
 */
export async function persistSpeedRecordsToArchive(speedRecords: SpeedRecord[]): Promise<void> {
  const db = await openHistoricalDB();
  if (!db) return;
  await putRecordsInStore(db, STORE_SPEED_RECORDS, speedRecords);
  db.close();
}

/**
 * Explicitly clears IndexedDB archive only when user intentionally clicks Reset Seed Data
 */
export async function clearHistoricalArchive(): Promise<void> {
  const db = await openHistoricalDB();
  if (!db) return;
  await Promise.all([
    clearStore(db, STORE_TRANSACTIONS),
    clearStore(db, STORE_EXCEPTIONS),
    clearStore(db, STORE_SPEED_RECORDS)
  ]);
  db.close();
}
