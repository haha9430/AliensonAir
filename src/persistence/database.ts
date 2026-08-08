const DATABASE_NAME = "aliens-on-air";
const DATABASE_VERSION = 1;
export const AUTOSAVE_STORE = "autosaves";

let databasePromise: Promise<IDBDatabase> | null = null;

export const openGameDatabase = (): Promise<IDBDatabase> => {
  if (databasePromise) return databasePromise;
  if (typeof indexedDB === "undefined") return Promise.reject(new Error("IndexedDB를 사용할 수 없습니다."));

  databasePromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(AUTOSAVE_STORE)) {
        database.createObjectStore(AUTOSAVE_STORE, { keyPath: "slotId" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("데이터베이스를 열 수 없습니다."));
  });

  return databasePromise;
};

export const resetDatabaseConnectionForTests = () => {
  databasePromise = null;
};
