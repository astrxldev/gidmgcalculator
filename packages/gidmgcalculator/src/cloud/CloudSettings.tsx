import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  databaseEnabled,
  switchDestination,
  reloadAccount,
  retrySignInCheck,
  account,
  status,
  read,
  sync,
  type Action,
} from "./client";
import type { Save } from "./save";

function subscribe(callback: () => void) {
  window.addEventListener("cloud-status", callback);
  return () => window.removeEventListener("cloud-status", callback);
}
export function useCloudStatus() {
  return useSyncExternalStore(
    subscribe,
    () => status,
    () => "Local saves",
  );
}
export function CloudStatus() {
  return useCloudStatus();
}
function counts(save?: Save) {
  const db = save?.database;
  return [db?.userChars.length, db?.userWps.length, db?.userArts.length, db?.userSetups.length].map(
    (n) => n ?? 0,
  );
}
export function AccountDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (!value) onClose();
      }}
    >
      <DialogContent className="max-h-[90dvh] overflow-y-auto p-5 sm:max-w-md">
        <AccountPanel />
      </DialogContent>
    </Dialog>
  );
}
function AccountPanel() {
  const state = useCloudStatus();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [preview] = useState<Save | undefined>(() => {
    if (account.id) {
      try {
        const guest = read("");
        if (guest.workspace || guest.spreadsheet || counts(guest).some(Boolean)) return guest;
      } catch {
        return undefined;
      }
    }
  });
  async function run(fn: () => Promise<void>) {
    setPending(true);
    setMessage("");
    try {
      await fn();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Try again later.");
    } finally {
      setPending(false);
    }
  }
  const [register, setRegister] = useState(false);
  async function auth(form?: HTMLFormElement) {
    const values = form && new FormData(form);
    const email = String(values?.get("email") ?? "").trim();
    const password = String(values?.get("password") ?? "");
    const path = !form ? "sign-out" : register ? "sign-up/email" : "sign-in/email";
    const response = await fetch("/api/auth/" + path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form ? { email, password, ...(register ? { name: email } : {}) } : {}),
    });
    if (!response.ok) {
      if (response.status === 429) throw Error("Too many attempts. Try again later.");
      if (!form) throw Error("Could not sign out. Try again.");
      throw Error(
        register
          ? "Could not create your account. Check your email or try signing in."
          : "Could not sign in. Check your email and password.",
      );
    }
    if (form) sessionStorage.setItem("review-cloud", "1");
    else sessionStorage.removeItem("calculator-account");
    reloadAccount();
  }
  function action(label: string, key: Action, question: string) {
    return (
      <Button
        disabled={pending}
        variant={key === "merge" ? "default" : "outline"}
        onClick={() => {
          if (
            confirm(
              question +
                (key === "push" ? "" : " The calculator will reload after applying changes."),
            )
          )
            void run(() => sync(key));
        }}
      >
        {label}
      </Button>
    );
  }
  return (
    <>
      <DialogHeader className="pr-6">
        <DialogTitle className="text-lg">
          {account.id ? "Account & cloud saves" : register ? "Create account" : "Sign in"}
        </DialogTitle>
        <DialogDescription className="break-words" role="status">
          {account.id ? (
            <>
              {account.name}
              <br />
              {state}
            </>
          ) : account.accountsEnabled === false ? (
            "This server uses local saves. Cloud sign-in is disabled."
          ) : account.accountsEnabled === undefined ? (
            "Couldn?t reach the sign-in service. Your saves are still on this device."
          ) : (
            "Sync builds across devices and import your local saves."
          )}
        </DialogDescription>
      </DialogHeader>
      {account.id ? (
        <>
          <Button variant="outline" disabled={pending} onClick={() => void run(switchDestination)}>
            {databaseEnabled() ? "Switch to Local" : "Switch to Database"}
          </Button>
          <p className="text-sm text-muted-foreground">
            {databaseEnabled()
              ? "Database mode loads your account save on startup."
              : "Changes save locally first and back up to your account after 10 seconds of inactivity."}
          </p>
          {databaseEnabled() && preview && (
            <div className="grid gap-2">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr>
                    <th>Collection</th>
                    <th>Guest</th>
                    <th>Cloud</th>
                  </tr>
                </thead>
                <tbody>
                  {["Characters", "Weapons", "Artifacts", "Setups"].map((name, i) => (
                    <tr key={name}>
                      <td>{name}</td>
                      <td>{counts(preview)[i]}</td>
                      <td>{counts(account.data)[i]}</td>
                    </tr>
                  ))}
                  <tr>
                    <td>Spreadsheet</td>
                    <td>{preview.spreadsheet ? "Saved" : "None"}</td>
                    <td>{account.data?.spreadsheet ? "Saved" : "None"}</td>
                  </tr>
                </tbody>
              </table>
              <p>
                Cloud characters, workspace, spreadsheet and preferences win conflicts. Distinct
                gear and setups are added. Guest saves stay on this device.
              </p>
            </div>
          )}
          {databaseEnabled() && (
            <div className="grid gap-2">
              {action(
                "Merge local save",
                "merge",
                "Merge guest saves from this browser and account edits into your account? Cloud data wins conflicts.",
              )}
            </div>
          )}
          {!databaseEnabled() && (
            <div className="grid gap-2">
              {action(
                "Back up now",
                "push",
                "Replace the database save with the current local data?",
              )}
            </div>
          )}
          {action(
            "Load from database",
            "pull",
            "Replace this browser’s current builds, spreadsheet and settings with the database save?",
          )}
          <Button variant="ghost" disabled={pending} onClick={() => void run(() => auth())}>
            Sign out
          </Button>
        </>
      ) : (
        <>
          {account.accountsEnabled ? (
            <form
              className="grid gap-4"
              onSubmit={(event) => {
                event.preventDefault();
                const form = event.currentTarget;
                if (!pending) void run(() => auth(form));
              }}
            >
              <label className="grid gap-1">
                Email
                <Input
                  name="email"
                  type="email"
                  autoComplete="username"
                  required
                  disabled={pending}
                />
              </label>
              <label className="grid gap-1">
                Password
                <Input
                  name="password"
                  type="password"
                  autoComplete={register ? "new-password" : "current-password"}
                  required
                  minLength={8}
                  maxLength={128}
                  disabled={pending}
                />
              </label>
              {register && (
                <p className="text-xs text-muted-foreground">
                  Use 8 to 128 characters. Password reset is unavailable.
                </p>
              )}
              <div className="grid gap-1">
                <Button type="submit" disabled={pending}>
                  {pending ? "Please wait..." : register ? "Create account" : "Sign in"}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  disabled={pending}
                  onClick={() => {
                    setMessage("");
                    setRegister(!register);
                  }}
                >
                  {register ? "Back to sign in" : "Create account"}
                </Button>
              </div>
            </form>
          ) : (
            <Button variant="outline" disabled={pending} onClick={() => void run(retrySignInCheck)}>
              {pending ? "Checking?" : "Check again"}
            </Button>
          )}
        </>
      )}
      {message && (
        <p role="alert" className="text-sm text-destructive">
          {message}
        </p>
      )}
    </>
  );
}
