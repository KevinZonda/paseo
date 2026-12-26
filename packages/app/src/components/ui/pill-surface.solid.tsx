import { HeaderPillProgress } from "@/components/floating-header/island-progress";
import { FrostLayer } from "./frost";
import { FloatingFrostTarget } from "./frost-context";
import { forwardRef, useContext } from "react";
import { StyleSheet as RNStyleSheet, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  type SharedValue,
  type AnimatedStyle,
} from "react-native-reanimated";
import { StyleSheet } from "react-native-unistyles";
import type { ViewStyle } from "react-native";
import { FLOATING_CHROME_BORDER_WIDTH, floatingChrome } from "./floating-control";
import type { PillGroupProps, PillSurfaceProps, PillTone } from "./pill-surface-model";

/**
 * Shared outer-aligned active highlight overlay rendered by both solid and glass `PillSurface`
 * implementations. Both surfaces reserve `FLOATING_CHROME_BORDER_WIDTH` on their box border so the
 * negative inset aligns the highlight flush to the outer pill edge.
 */
export function PillHighlightOverlay({
  animatedStyle,
}: {
  animatedStyle: AnimatedStyle<ViewStyle>;
}) {
  return (
    <Animated.View pointerEvents="none" style={[rnStyles.edgeOverlay, animatedStyle]}>
      <View style={styles.highlightFill} />
    </Animated.View>
  );
}

function HeaderPillFill({ progress }: { progress: SharedValue<number> }) {
  const fade = useAnimatedStyle(() => ({ opacity: 1 - progress.get() }));
  return (
    <Animated.View pointerEvents="none" style={[rnStyles.edgeOverlay, fade]}>
      <View style={[styles.surface, styles.inline, styles.fill]} />
    </Animated.View>
  );
}

function usePillBackdrop(floating: boolean, elevated: boolean, pressed: boolean, tone: PillTone) {
  const target = useContext(FloatingFrostTarget);
  const progress = useContext(HeaderPillProgress);
  if (pressed) return null;
  if (floating && !elevated && target) {
    return {
      style: styles.glass,
      layer: <FrostLayer target={target} surface={tone === "primary" ? "primary" : "pill"} />,
    };
  }
  if (!floating && tone === "raised" && progress) {
    return { style: styles.transparent, layer: <HeaderPillFill progress={progress} /> };
  }
  return null;
}

/** Solid pill surface backed by `floatingChrome(theme)`, used off iOS and on iOS < 26. */
export const SolidPillSurface = forwardRef<View, PillSurfaceProps>(function SolidPillSurface(
  {
    children,
    tone = "raised",
    floating = true,
    elevated = false,
    pressed = false,
    pressedOverlayStyle,
    highlightedOverlayStyle,
    disabled = false,
    pointerEvents,
    style,
    testID,
  },
  ref,
) {
  const showPressed = pressed && !disabled;
  const backdrop = usePillBackdrop(floating, elevated, showPressed, tone);
  return (
    <View
      ref={ref}
      pointerEvents={pointerEvents}
      style={[
        styles.surface,
        tone === "primary" && styles.primary,
        backdrop?.style,
        elevated && floating && styles.elevated,
        !floating && styles.inline,
        showPressed && (tone === "primary" ? styles.primaryPressed : styles.pressed),
        disabled && styles.disabled,
        style,
      ]}
      testID={testID}
    >
      {backdrop?.layer}
      {pressedOverlayStyle ? (
        <Animated.View pointerEvents="none" style={[rnStyles.edgeOverlay, pressedOverlayStyle]}>
          <View
            style={
              tone === "primary" ? styles.primaryPressedOverlayFill : styles.pressedOverlayFill
            }
          />
        </Animated.View>
      ) : null}
      {highlightedOverlayStyle ? (
        <PillHighlightOverlay animatedStyle={highlightedOverlayStyle} />
      ) : null}
      {children}
    </View>
  );
});

/** Plain `View` fallback for `PillGroup`, shared by non-iOS platforms and iOS < 26. */
export const SolidPillGroup = forwardRef<View, PillGroupProps>(function SolidPillGroup(
  { children, pointerEvents, style, testID },
  ref,
) {
  return (
    <View ref={ref} pointerEvents={pointerEvents} style={style} testID={testID}>
      {children}
    </View>
  );
});

const rnStyles = RNStyleSheet.create({
  edgeOverlay: {
    position: "absolute",
    top: -FLOATING_CHROME_BORDER_WIDTH,
    left: -FLOATING_CHROME_BORDER_WIDTH,
    right: -FLOATING_CHROME_BORDER_WIDTH,
    bottom: -FLOATING_CHROME_BORDER_WIDTH,
  },
});

const styles = StyleSheet.create((theme) => ({
  surface: {
    ...floatingChrome(theme),
  },
  transparent: { backgroundColor: "transparent", borderColor: "transparent" },
  fill: { flex: 1 },
  glass: { backgroundColor: "transparent", borderColor: theme.colors.borderFocus },
  primary: {
    backgroundColor: theme.colors.accent,
    borderColor: theme.colors.accent,
  },
  elevated: {
    ...theme.shadow.md,
  },
  inline: {
    boxShadow: "none",
    shadowOpacity: 0,
    shadowRadius: 0,
    shadowOffset: { width: 0, height: 0 },
    elevation: 0,
  },
  pressed: {
    backgroundColor: theme.colors.surface3,
  },
  primaryPressed: {
    backgroundColor: theme.colors.accentBright,
    borderColor: theme.colors.accentBright,
  },
  pressedOverlayFill: {
    flex: 1,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.surface3,
    borderWidth: FLOATING_CHROME_BORDER_WIDTH,
    borderColor: theme.colors.border,
  },
  primaryPressedOverlayFill: {
    flex: 1,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.accentBright,
    borderWidth: FLOATING_CHROME_BORDER_WIDTH,
    borderColor: theme.colors.accentBright,
  },
  highlightFill: {
    flex: 1,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.surface4,
    borderWidth: 1.5,
    borderColor: theme.colors.borderFocus,
  },
  disabled: {
    opacity: theme.opacity[50],
  },
}));
