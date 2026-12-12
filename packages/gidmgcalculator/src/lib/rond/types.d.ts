import "@/components/domain";

declare module "@/components/domain" {
  interface DefaultImageFallbackProps {
    className?: string;
    type: "character" | "weapon" | "artifact" | "unknown";
  }
}
