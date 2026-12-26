import { useContext, useLayoutEffect, useState } from "react";
import { View, type ViewProps } from "react-native";
import { BlurTargetView, BlurView } from "expo-blur";
import { StyleSheet, withUnistyles } from "react-native-unistyles";
import { COMPOSER_CORNER_RADIUS, COMPOSER_BORDER_WIDTH } from "@/composer/input/toolbar-rails";
import { resolveLayoutValue } from "./control-sizing";
import { hexColorWithAlpha } from "@/utils/color";
import type { Theme } from "@/styles/theme";
import { FrostPreference, supportsFrost, type FrostLayerProps } from "./frost-context";

// Keep the target mounted across preference changes so lists and text editors retain state.
export const FrostTarget = supportsFrost ? BlurTargetView : View;

export function SidebarFrostTarget({
  children,
  target,
}: ViewProps & { target: FrostLayerProps["target"] | null }) {
  if (!supportsFrost) return children;
  return (
    <BlurTargetView ref={target ?? undefined} style={styles.list}>
      {children}
    </BlurTargetView>
  );
}

const ThemedBlur = withUnistyles(BlurView);
const tint = (theme: Theme) => ({ tint: theme.colorScheme });

/** Clip just the backdrop. Focus rings, press overlays and the editor stay outside the clip. */
export function FrostLayer({ target, surface }: FrostLayerProps) {
  const preference = useContext(FrostPreference);
  // The header occurs before its sibling target. Expo reads the target ref once on mount.
  const [ready, setReady] = useState(false);
  useLayoutEffect(() => {
    setReady(true);
  }, [target]);
  return (
    <View pointerEvents="none" accessible={false} style={[styles.clip, styles[surface]]}>
      {ready ? (
        <ThemedBlur
          blurMethod="dimezisBlurViewSdk31Plus"
          blurTarget={target}
          intensity={preference === "strong" ? 88 : 52}
          uniProps={tint}
          style={styles.fill}
        />
      ) : null}
      <View
        style={[
          styles.fill,
          surface === "composer" && styles.rim,
          styles.wash(surface, preference === "strong"),
        ]}
      />
    </View>
  );
}

const composerRadius =
  resolveLayoutValue(COMPOSER_CORNER_RADIUS, { compactLayout: true }) - COMPOSER_BORDER_WIDTH;

const styles = StyleSheet.create((theme) => ({
  list: { flex: 1, minHeight: 0 },
  clip: { ...StyleSheet.absoluteFill, overflow: "hidden" },
  fill: { ...StyleSheet.absoluteFill },
  header: { borderBottomWidth: 1, borderBottomColor: theme.colors.border },
  rim: {
    borderWidth: 1,
    borderColor: hexColorWithAlpha(theme.colors.foreground, 0.09),
    borderTopColor:
      theme.colorScheme === "dark" ? "rgba(255,255,255,0.24)" : "rgba(255,255,255,0.86)",
    borderRadius: composerRadius,
  },
  composer: {
    borderRadius: composerRadius,
  },
  pill: { borderRadius: theme.borderRadius.full },
  primary: { borderRadius: theme.borderRadius.full },
  wash: (surface: FrostLayerProps["surface"], strong: boolean) => {
    const { accent, surface0, surface2 } = theme.colors;
    const colors = { primary: accent, header: surface0, composer: surface2, pill: surface2 };
    const opacity = strong ? 0.24 : 0.43;
    return {
      backgroundColor: hexColorWithAlpha(colors[surface], surface === "primary" ? 0.84 : opacity),
    };
  },
}));
