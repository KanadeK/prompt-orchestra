import type { Receipt } from "../core/types";

const DB = "prompt-orchestra";
const STORE = "receipts";
export async function saveReceipt(receipt: Receipt): Promise<void> {
  if (!("indexedDB" in globalThis)) return;
  await new Promise<void>((resolve, reject) => {
    const request = indexedDB.open(DB, 1);
    request.onupgradeneeded = () =>
      request.result.createObjectStore(STORE, { keyPath: "finishedAt" });
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const transaction = request.result.transaction(STORE, "readwrite");
      transaction.objectStore(STORE).put(receipt);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    };
  });
}
