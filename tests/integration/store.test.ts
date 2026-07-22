import "fake-indexeddb/auto";
import { describe, expect, it } from "vitest";
import { saveReceipt } from "../../src/adapters/store";

describe("receipt storage", () => {
  it("persists an actual receipt under its completion key", async () => {
    await saveReceipt({
      workflowId: "x",
      workflowTitle: "X",
      startedAt: "a",
      finishedAt: "b",
      provider: "mock",
      events: [],
      totalCostUsd: 0,
      variables: {},
    });
    const request = indexedDB.open("prompt-orchestra");
    const db = await new Promise<IDBDatabase>((resolve) => {
      request.onsuccess = () => resolve(request.result);
    });
    const get = db.transaction("receipts").objectStore("receipts").get("b");
    const value = await new Promise<unknown>((resolve) => {
      get.onsuccess = () => resolve(get.result);
    });
    expect(value).toMatchObject({ workflowId: "x" });
  });
});
