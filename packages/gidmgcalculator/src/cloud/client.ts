import { check, merge, type Save } from "./save";
import { PERSISTED_DATA_VERSION } from "@/constants/config";

type Account = {
  id?: string;
  name?: string;
  accountsEnabled?: boolean;
  revision: number;
  data?: Save;
  recoverable?: boolean;
};
export let account: Account = { revision: 0 };
export let status = "Local saves";
let replacing = false;
export function reloadAccount() {
  replacing = true;
  location.reload();
}
let prefix = "",
  timer: number | undefined,
  busy = false,
  paused = false;
const keys = {
  workspace: "calculator-workspace-v1",
  spreadsheet: "calculator-spreadsheet",
  settings: "storage:settings",
};
export function databaseEnabled() {
  return !!prefix;
}

// Local workspace keys stay unchanged. Each account tracks its own backup revision.
const ownerKey = "calculator-backup-owner";
function syncKey(key: "dirty" | "revision") {
  return databaseEnabled() ? scoped(key) : "local-backup:" + account.id + ":" + key;
}

function ownsLocalSave() {
  const owner = localStorage.getItem(ownerKey);
  return !owner || owner === account.id;
}

function prefersDatabase(id: string) {
  return localStorage.getItem("save-destination:" + id) === "database";
}

export async function switchDestination() {
  if (!account.id) return;
  if (busy) throw Error("Sync in progress. Try again shortly.");
  if (!window.dispatchEvent(new Event("flush-spreadsheet", { cancelable: true }))) {
    throw Error("Save the spreadsheet before switching.");
  }
  if (databaseEnabled() && storage.getItem("dirty")) {
    await sync("auto");
    if (storage.getItem("dirty"))
      throw Error("Database changes are pending. Resolve sync before switching.");
  }
  localStorage.setItem("save-destination:" + account.id, databaseEnabled() ? "local" : "database");
  reloadAccount();
}

export function scoped(key: string) {
  return prefix + key;
}
function announce(message: string) {
  status = message;
  window.dispatchEvent(new Event("cloud-status"));
}
export function read(base = prefix): Save {
  const get = (key: string) => localStorage.getItem(base + key) ?? undefined;
  const raw = JSON.parse(get("persist:database") ?? "{}");
  const { _persist, ...db } = Object.fromEntries(
    Object.entries(raw).map(([key, v]) => [key, JSON.parse(String(v))]),
  );
  const settings = get(keys.settings);
  if (settings && JSON.parse(settings).state.persistUserData === false)
    throw Error("Enable browser database saving before syncing.");
  return check({
    version: _persist?.version ?? PERSISTED_DATA_VERSION,
    database: raw.userChars
      ? (db as Save["database"])
      : {
          userChars: [],
          userWps: [],
          userArts: [],
          userSetups: [],
          chosenChar: -1,
          chosenSetupID: 0,
        },
    settings,
    workspace: get(keys.workspace),
    spreadsheet: get(keys.spreadsheet),
  });
}
function install(data: Save, revision: number) {
  const entries = Object.entries({
    ...check(data).database,
    _persist: { version: data.version, rehydrated: true },
  });
  const updates = new Map<string, string | null>([
    [
      scoped("persist:database"),
      JSON.stringify(Object.fromEntries(entries.map(([k, v]) => [k, JSON.stringify(v)]))),
    ],
    [syncKey("revision"), String(revision)],
    [syncKey("dirty"), null],
  ]);
  if (!databaseEnabled() && account.id) updates.set(ownerKey, account.id);
  for (const [k, key] of Object.entries(keys)) {
    updates.set(scoped(key), data[k as keyof typeof keys] ?? null);
  }
  // Undo partial restores if the browser runs out of space midway through.
  const previous = new Map<string, string | null>();
  function write(key: string, value: string | null) {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  }
  try {
    for (const [key, value] of updates) {
      const before = localStorage.getItem(key);
      write(key, value);
      previous.set(key, before);
    }
    sessionStorage.removeItem(scoped(keys.spreadsheet));
  } catch (error) {
    for (const [key, value] of [...previous].reverse()) write(key, value);
    throw error;
  }
}
async function fetchAccount(backup = false): Promise<Account> {
  const response = await fetch("/api/save" + (backup ? "?backup" : ""), {
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw Error("Cloud unavailable");
  return response.json();
}
export async function retrySignInCheck() {
  const current = await fetchAccount();
  if (current.id) return reloadAccount();
  account = current;
  announce("Local saves");
}

export async function prepare() {
  try {
    account = await fetchAccount();
    if (!account.id) {
      sessionStorage.removeItem("calculator-account");
      return;
    }
    sessionStorage.setItem("calculator-account", account.id);
    if (!prefersDatabase(account.id)) {
      const revision = Number(localStorage.getItem(syncKey("revision")));
      if (!ownsLocalSave() || revision !== account.revision) {
        paused = true;
        announce("Local saves · backup paused · review in Account");
        return;
      }
      const local = read();
      const db = local.database;
      const hasBuilds =
        local.workspace ||
        local.spreadsheet ||
        db.userChars.length ||
        db.userWps.length ||
        db.userArts.length ||
        db.userSetups.length;
      if (localStorage.getItem(syncKey("dirty")) || (!revision && hasBuilds)) changed();
      else announce(revision ? "Local saves · backed up" : "Local saves · backup ready");
      return;
    }
    prefix = "account:" + account.id + ":";
    const dirty = localStorage.getItem(syncKey("dirty"));
    const rev = Number(localStorage.getItem(syncKey("revision")));
    if (dirty && rev !== account.revision) {
      paused = true;
      announce("Cloud changed · review in Account");
      return;
    }
    if (
      !dirty &&
      account.data &&
      (rev !== account.revision || !localStorage.getItem(scoped("persist:database")))
    ) {
      install(account.data, account.revision);
    }
    announce(account.revision ? "Cloud saved" : "Cloud ready");
    if (dirty) changed();
  } catch {
    if (account.id) {
      paused = true;
      announce("Could not load cloud data. Sync paused.");
      return;
    }
    const id = sessionStorage.getItem("calculator-account");
    if (id) {
      if (prefersDatabase(id)) prefix = "account:" + id + ":";
      account = { id, revision: 0 };
      account.revision = Number(localStorage.getItem(syncKey("revision")));
    }
    announce("Cloud unavailable · saved locally");
  }
}
const idleDelay = 10_000;
let lastActivity = 0;

function noteActivity() {
  lastActivity = Date.now();
}

function uploadWhenIdle() {
  const remaining = lastActivity + idleDelay - Date.now();
  if (remaining > 0) {
    timer = window.setTimeout(uploadWhenIdle, remaining);
    return;
  }
  timer = undefined;
  if (localStorage.getItem(syncKey("dirty"))) void sync("auto");
}

function changed() {
  if (!account.id) return;
  localStorage.setItem(syncKey("dirty"), String(Date.now()) + Math.random());
  if (paused) return;
  noteActivity();
  announce("Saved locally, sync pending");
  if (timer === undefined) timer = window.setTimeout(uploadWhenIdle, idleDelay);
}

export const storage = {
  getItem: (key: string) => localStorage.getItem(scoped(key)),
  setItem(key: string, value: string) {
    if (replacing || storage.getItem(key) === value) return;
    localStorage.setItem(scoped(key), value);
    if (key !== "persist:root") changed();
  },
  removeItem(key: string) {
    if (replacing || storage.getItem(key) === null) return;
    localStorage.removeItem(scoped(key));
    changed();
  },
};
export type Action = "auto" | "merge" | "restore" | "pull" | "combine" | "push";
export async function sync(action: Action) {
  if (busy) {
    if (action === "auto") changed();
    else announce("Sync in progress. Try again shortly.");
    return;
  }
  if (!account.id || (paused && action === "auto")) return;
  if (action === "auto" && !databaseEnabled()) {
    if (
      !ownsLocalSave() ||
      Number(localStorage.getItem(syncKey("revision"))) !== account.revision
    ) {
      paused = true;
      announce("Local saves · backup paused · review in Account");
      return;
    }
    localStorage.setItem(ownerKey, account.id);
  }
  busy = true;
  window.clearTimeout(timer);
  timer = undefined;
  try {
    if (
      action !== "auto" &&
      !window.dispatchEvent(new Event("flush-spreadsheet", { cancelable: true }))
    ) {
      throw Error("Could not save spreadsheet changes.");
    }
    const dirty = localStorage.getItem(syncKey("dirty"));
    if (action === "auto") announce("Syncing...");
    const current = action === "auto" ? account : await fetchAccount(action === "restore");
    if (current.id !== account.id) throw Error("Session changed. Reload to continue.");
    if (action === "pull") {
      if (!current.data) throw Error("No cloud save yet.");
      if (dirty !== localStorage.getItem(syncKey("dirty")))
        throw Error("Local edits changed. Try again.");
      install(current.data, current.revision);
      reloadAccount();
      return;
    } else {
      let data = read();
      if (action === "merge" || action === "combine") {
        if (current.data) data = merge(current.data, data);
        if (action === "merge") data = merge(data, read(""));
      }
      if (action === "restore") {
        if (!current.data) throw Error("No backup available.");
        data = check(current.data);
      }
      const response = await fetch("/api/save", {
        method: "PUT",
        signal: AbortSignal.timeout(20000),
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: account.id,
          revision: current.revision,
          data,
          manual: action !== "auto",
        }),
      });
      if (response.status === 409) {
        paused = true;
        throw Error("Cloud changed · review in Account");
      }
      if (response.status === 401 || response.status === 403 || response.status === 413)
        paused = true;
      if (!response.ok)
        throw Error(
          response.status === 413 ? "Save exceeds 8 MB" : "Sync failed · retry in Account",
        );
      const { revision } = await response.json();
      if (!databaseEnabled()) localStorage.setItem(ownerKey, account.id);
      account = { ...account, data, revision, recoverable: revision > 1 };
    }
    if (dirty !== localStorage.getItem(syncKey("dirty"))) {
      if (action !== "auto") {
        paused = true;
        throw Error("Local edits pending · review in Account");
      }
      localStorage.setItem(syncKey("revision"), String(account.revision));
      changed();
      return;
    }
    localStorage.removeItem(syncKey("dirty"));
    if (action !== "auto" && action !== "push") {
      localStorage.removeItem(syncKey("revision"));
      paused = true;
      replacing = true;
      location.reload();
      return;
    }
    localStorage.setItem(syncKey("revision"), String(account.revision));
    paused = false;
    announce(databaseEnabled() ? "Cloud saved" : "Local saves · backed up");
  } catch (error) {
    announce(error instanceof Error ? error.message : "Sync failed");
    if (!paused && localStorage.getItem(syncKey("dirty")) && timer === undefined) {
      timer = window.setTimeout(uploadWhenIdle, 30000);
    }
  } finally {
    busy = false;
  }
}
if (typeof window !== "undefined") {
  for (const event of [
    "pointermove",
    "pointerdown",
    "keydown",
    "input",
    "wheel",
    "touchmove",
    "scroll",
  ]) {
    window.addEventListener(event, noteActivity, { capture: true, passive: true });
  }
  window.addEventListener("online", () => {
    if (localStorage.getItem(syncKey("dirty"))) changed();
  });
}
