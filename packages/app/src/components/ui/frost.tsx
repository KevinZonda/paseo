import { View, type ViewProps } from "react-native";
import type { FrostLayerProps } from "./frost-context";

export const FrostTarget = View;

export function FrostLayer(_props: FrostLayerProps) {
  return null;
}

export function SidebarFrostTarget({
  children,
}: ViewProps & { target: FrostLayerProps["target"] | null }) {
  return children;
}
