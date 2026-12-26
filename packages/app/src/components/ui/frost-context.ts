import { createContext, useContext, useRef, type RefObject } from "react";
import { Platform, type View } from "react-native";
import type { AppSettings } from "@/hooks/use-settings";

export type FrostTargetRef = RefObject<View | null>;
export const supportsFrost = Platform.OS === "android" && Platform.Version >= 31;
export const FrostPreference = createContext<AppSettings["androidGlass"]>("off");
export const FloatingFrostTarget = createContext<FrostTargetRef | null>(null);
export const ComposerFrostTarget = createContext<FrostTargetRef | null>(null);
export const ComposerOverlap = createContext(0);

export function useFrostTarget(enabled: boolean) {
  const ref = useRef<View>(null);
  const preference = useContext(FrostPreference);
  return enabled && preference !== "off" ? ref : null;
}

export interface FrostLayerProps {
  target: FrostTargetRef;
  surface: "header" | "composer" | "pill" | "primary";
}
