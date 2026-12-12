import { Suspense, type ReactNode } from "react";
import Application from "../client";
export default function Workspace({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div role="status">Loading…</div>}>
      <Application>{children}</Application>
    </Suspense>
  );
}
