"use client";
import { Button as UiButton } from "@/components/ui/button";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div role="alert" className="p-6">
      <h1>Unable to load this screen</h1>
      <UiButton variant="ghost" onClick={reset}>
        Try again
      </UiButton>
    </div>
  );
}
