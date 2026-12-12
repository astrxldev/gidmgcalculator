"use client";
import dynamic from "next/dynamic";
export const Setups = dynamic(() => import("@/screens/MySetups"), { ssr: false });
export const Artifacts = dynamic(() => import("@/screens/MyArtifacts"), { ssr: false });
export const Weapons = dynamic(() => import("@/screens/MyWeapons"), { ssr: false });
export const Characters = dynamic(() => import("@/screens/MyCharacters"), { ssr: false });
export const Enka = dynamic(() => import("@/screens/EnkaImport"), { ssr: false });
