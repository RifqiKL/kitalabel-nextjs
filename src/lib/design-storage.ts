import { designDocumentSchema, type DesignDocument } from "@/models/design-studio";

const DB_NAME = "kitalabel-design-studio";
const STORE = "drafts";
const KEY = "current";

function openDatabase(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, 1);
        request.onupgradeneeded = () => request.result.createObjectStore(STORE);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
        request.onblocked = () => reject(new Error("Penyimpanan browser sedang diblokir."));
    });
}

async function transaction<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
    const db = await openDatabase();
    try {
        return await new Promise<T>((resolve, reject) => {
            const tx = db.transaction(STORE, mode);
            const request = action(tx.objectStore(STORE));
            tx.oncomplete = () => resolve(request.result);
            tx.onerror = () => reject(tx.error ?? request.error);
            tx.onabort = () => reject(tx.error ?? new Error("Penyimpanan dibatalkan."));
        });
    } finally {
        db.close();
    }
}

let writes: Promise<void> = Promise.resolve();

export async function loadDraft(): Promise<DesignDocument | null> {
    const value = await transaction<unknown>("readonly", (store) => store.get(KEY));
    if (value === undefined) return null;
    return designDocumentSchema.parse(value);
}

export function saveDraft(document: DesignDocument): Promise<void> {
    const write = writes.catch(() => undefined).then(async () => {
        await transaction("readwrite", (store) => store.put(document, KEY));
    });
    writes = write;
    return write;
}
