(function registerAliensOnAirReset(global) {
  "use strict";

  const DATABASE_NAME = "aliens-on-air";
  const DATABASE_VERSION = 1;
  const AUTOSAVE_STORE = "autosaves";
  const LOCAL_STORAGE_PREFIXES = ["aliens-on-air", "aliens_on_air"];

  const openDatabase = () =>
    new Promise((resolve, reject) => {
      const request = global.indexedDB.open(DATABASE_NAME, DATABASE_VERSION);

      request.onupgradeneeded = () => {
        const database = request.result;
        if (!database.objectStoreNames.contains(AUTOSAVE_STORE)) {
          database.createObjectStore(AUTOSAVE_STORE, { keyPath: "slotId" });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error ?? new Error("게임 데이터베이스를 열 수 없습니다."));
    });

  const clearAutosaves = async () => {
    const database = await openDatabase();

    try {
      await new Promise((resolve, reject) => {
        const transaction = database.transaction(AUTOSAVE_STORE, "readwrite");
        transaction.objectStore(AUTOSAVE_STORE).clear();
        transaction.oncomplete = () => resolve();
        transaction.onerror = () =>
          reject(transaction.error ?? new Error("자동 저장 데이터를 초기화할 수 없습니다."));
        transaction.onabort = () =>
          reject(transaction.error ?? new Error("자동 저장 데이터 초기화가 중단되었습니다."));
      });
    } finally {
      database.close();
    }
  };

  const clearGameLocalStorage = () => {
    const keysToRemove = [];

    for (let index = 0; index < global.localStorage.length; index += 1) {
      const key = global.localStorage.key(index);
      if (key && LOCAL_STORAGE_PREFIXES.some((prefix) => key.startsWith(prefix))) {
        keysToRemove.push(key);
      }
    }

    keysToRemove.forEach((key) => global.localStorage.removeItem(key));
  };

  global.resetAliensOnAirGame = async () => {
    if (!global.indexedDB) {
      throw new Error("이 브라우저에서는 IndexedDB를 사용할 수 없습니다.");
    }

    await clearAutosaves();
    clearGameLocalStorage();

    return {
      database: DATABASE_NAME,
      resetAt: new Date().toISOString(),
    };
  };
})(globalThis);
