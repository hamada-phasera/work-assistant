import { openDB, type IDBPDatabase } from 'idb';
import type { ExtractedData } from '../types/extractedData';
import type { EmailDraft } from '../types/email';
import type { ScheduleEntry } from '../types/schedule';

const DB_NAME = 'work-assistant';
const DB_VERSION = 2;

interface DBSchema extends IDBDatabase {
  // 型レベルでは利用しないのでダミー
}

let dbPromise: Promise<IDBPDatabase> | null = null;

function getDb() {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('extractedData')) {
          db.createObjectStore('extractedData', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('emailDrafts')) {
          db.createObjectStore('emailDrafts', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('scheduleEntries')) {
          db.createObjectStore('scheduleEntries', { keyPath: 'id' });
        }
      },
    });
  }
  return dbPromise;
}

// 抽出データ
export async function saveExtractedData(data: ExtractedData) {
  const db = await getDb();
  await db.put('extractedData', data);
}

export async function getAllExtractedData(): Promise<ExtractedData[]> {
  const db = await getDb();
  return db.getAll('extractedData');
}

// メール
export async function saveEmailDraft(draft: EmailDraft) {
  const db = await getDb();
  await db.put('emailDrafts', draft);
}

export async function getAllEmailDrafts(): Promise<EmailDraft[]> {
  const db = await getDb();
  return db.getAll('emailDrafts');
}

// スケジュール
export async function saveScheduleEntry(entry: ScheduleEntry) {
  const db = await getDb();
  await db.put('scheduleEntries', entry);
}

export async function getAllScheduleEntries(): Promise<ScheduleEntry[]> {
  const db = await getDb();
  return db.getAll('scheduleEntries');
}

