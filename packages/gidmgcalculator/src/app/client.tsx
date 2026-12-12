"use client";

import { prepare } from "@/cloud/client";
import dynamic from "next/dynamic";
import { ThemeProvider } from "next-themes";
import type { ReactNode } from "react";

const Application = dynamic(
  async () => {
    await prepare();
    return import("../application-client");
  },
  {
    ssr: false,
    loading: () => (
      <div role="status" className="flex min-h-screen items-center justify-center">
        Loading calculator…
      </div>
    ),
  },
);

export default function ClientWorkspace({ children }: { children?: ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
      <Application>{children}</Application>
    </ThemeProvider>
  );
}
