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
export function applyingCloudSave() {
  return replacing;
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
function install(data: Save) {
  const entries = Object.entries({
    ...check(data).database,
    _persist: { version: data.version, rehydrated: true },
  });
  localStorage.setItem(
    scoped("persist:database"),
    JSON.stringify(Object.fromEntries(entries.map(([k, v]) => [k, JSON.stringify(v)]))),
  );
  for (const [k, key] of Object.entries(keys)) {
    const value = data[k as keyof typeof keys];
    if (value) localStorage.setItem(scoped(key), value);
    else localStorage.removeItem(scoped(key));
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
export async function prepare() {
  try {
    account = await fetchAccount();
    if (!account.id) {
      sessionStorage.removeItem("calculator-account");
      return;
    }
    prefix = "account:" + account.id + ":";
    sessionStorage.setItem("calculator-account", account.id);
    const dirty = localStorage.getItem(scoped("dirty"));
    const rev = Number(localStorage.getItem(scoped("revision")));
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
      install(account.data);
      localStorage.setItem(scoped("revision"), String(account.revision));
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
      account = { id, revision: Number(localStorage.getItem("account:" + id + ":revision")) };
      prefix = "account:" + id + ":";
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
  if (localStorage.getItem(scoped("dirty"))) void sync("auto");
}

function changed() {
  if (!account.id) return;
  localStorage.setItem(scoped("dirty"), String(Date.now()) + Math.random());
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
  busy = true;
  window.clearTimeout(timer);
  timer = undefined;
  try {
    const dirty = localStorage.getItem(scoped("dirty"));
    if (action === "auto") announce("Syncing...");
    const current = action === "auto" ? account : await fetchAccount(action === "restore");
    if (current.id !== account.id) throw Error("Session changed. Reload to continue.");
    if (action === "pull") {
      if (!current.data) throw Error("No cloud save yet.");
      check(current.data);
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
      if (!response.ok)
        throw Error(
          response.status === 413 ? "Save exceeds 8 MB" : "Sync failed · retry in Account",
        );
      const { revision } = await response.json();
      account = { ...account, data, revision, recoverable: revision > 1 };
    }
    if (dirty !== localStorage.getItem(scoped("dirty"))) {
      if (action !== "auto") {
        paused = true;
        throw Error("Local edits pending · review in Account");
      }
      localStorage.setItem(scoped("revision"), String(account.revision));
      changed();
      return;
    }
    localStorage.removeItem(scoped("dirty"));
    if (action !== "auto" && action !== "push") {
      localStorage.removeItem(scoped("revision"));
      paused = true;
      replacing = true;
      location.reload();
      return;
    }
    localStorage.setItem(scoped("revision"), String(account.revision));
    paused = false;
    announce("Cloud saved");
  } catch (error) {
    announce(error instanceof Error ? error.message : "Sync failed");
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
    if (localStorage.getItem(scoped("dirty"))) changed();
  });
}
