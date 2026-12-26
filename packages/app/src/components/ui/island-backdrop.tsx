import { useCallback, useId, useImperativeHandle, useRef, type Ref } from "react";
import { StyleSheet as RNStyleSheet, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { StyleSheet } from "react-native-unistyles";
import { hexColorWithAlpha } from "@/utils/color";
import { FLOATING_CHROME_BORDER_WIDTH } from "./floating-control";
import { FrostLayer } from "./frost";
import type { FrostTargetRef } from "./frost-context";
import type { PillTone } from "./pill-surface-model";

// Touch feedback changes the light on the rim, never the frame or its menu anchors.
// The caller observes touches without claiming the responder from a nested control.
export function useIslandLight() {
  const ref = useRef<() => void>(null);
  const illuminate = useCallback(() => ref.current?.(), []);
  return { ref, illuminate };
}

interface IslandBackdropProps {
  ref?: Ref<() => void>;
  target?: FrostTargetRef | null;
  tone?: PillTone;
  floating?: boolean;
  /** A pill at rest in the header fades into its shared island while scrolling. */
  progress?: SharedValue<number> | null;
  /** A host with a transparent layout border needs the backdrop to reach its outside edge. */
  outset?: boolean;
}

/** Blur only an explicit sibling target. Stationary header controls use a tinted fill. */
export function IslandBackdrop({
  ref,
  target,
  tone = "raised",
  floating = true,
  progress,
  outset = true,
}: IslandBackdropProps) {
  const reduced = useReducedMotion();
  const light = useSharedValue(0);
  useImperativeHandle(
    ref,
    () => () => {
      if (reduced) return;
      light.set(withSequence(withTiming(1, { duration: 95 }), withTiming(0, { duration: 290 })));
    },
    [light, reduced],
  );
  const flash = useAnimatedStyle(() => ({ opacity: light.get() }), [light]);
  const fade = useAnimatedStyle(() => ({ opacity: progress ? 1 - progress.get() : 1 }), [progress]);
  const primary = tone === "primary";
  const neutral = floating ? styles.tint : styles.inlineTint;
  return (
    <Animated.View
      pointerEvents="none"
      accessible={false}
      style={[outset ? frame.outset : RNStyleSheet.absoluteFill, fade]}
    >
      <View style={[styles.shell, floating ? styles.lift : styles.rest]}>
        <View style={styles.clip}>
          {target ? (
            <FrostLayer target={target} surface={primary ? "primary" : "pill"} />
          ) : (
            <View style={primary ? styles.accent : neutral} />
          )}
          <IslandShine subtle={primary || !floating} />
        </View>
        <View style={styles.rim} />
        <Animated.View style={[RNStyleSheet.absoluteFill, flash]}>
          <View style={styles.glint} />
        </Animated.View>
      </View>
    </Animated.View>
  );
}

function IslandShine({ subtle }: { subtle: boolean }) {
  const id = `island-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <View style={subtle ? styles.subtleShine : styles.shine}>
      <Svg width="100%" height="100%" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id={id} x1="0%" y1="0%" x2="16%" y2="100%">
            <Stop offset={0} stopColor="#fff" stopOpacity={1} />
            <Stop offset={0.55} stopColor="#fff" stopOpacity={0} />
            <Stop offset={1} stopColor="#fff" stopOpacity={0.24} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

const frame = RNStyleSheet.create({
  outset: { position: "absolute", inset: -FLOATING_CHROME_BORDER_WIDTH },
});

const styles = StyleSheet.create((theme) => {
  const rounded = { ...StyleSheet.absoluteFill, borderRadius: theme.borderRadius.full };
  return {
    shell: { flex: 1, borderRadius: theme.borderRadius.full },
    clip: { ...rounded, overflow: "hidden" },
    lift: {
      boxShadow:
        theme.colorScheme === "dark"
          ? "0 4px 14px rgba(0,0,0,0.32)"
          : "0 3px 11px rgba(0,0,0,0.11)",
    },
    rest: {
      boxShadow:
        theme.colorScheme === "dark" ? "0 1px 4px rgba(0,0,0,0.18)" : "0 1px 4px rgba(0,0,0,0.065)",
    },
    tint: { ...StyleSheet.absoluteFill, backgroundColor: theme.colors.surface2 },
    accent: { ...StyleSheet.absoluteFill, backgroundColor: theme.colors.accent },
    shine: { ...StyleSheet.absoluteFill, opacity: theme.colorScheme === "dark" ? 0.1 : 0.64 },
    subtleShine: { ...StyleSheet.absoluteFill, opacity: 0.11 },
    // Inline controls sit on a solid toolbar. Let that surface supply the color even
    // while a detached drawer misses native theme updates.
    inlineTint: { ...StyleSheet.absoluteFill, backgroundColor: "rgba(142,142,152,0.15)" },
    rim: {
      ...rounded,
      borderWidth: FLOATING_CHROME_BORDER_WIDTH,
      borderColor: hexColorWithAlpha(
        theme.colors.foreground,
        theme.colorScheme === "dark" ? 0.1 : 0.075,
      ),
      borderTopColor:
        theme.colorScheme === "dark" ? "rgba(255,255,255,0.24)" : "rgba(255,255,255,0.94)",
    },
    glint: {
      ...rounded,
      borderWidth: FLOATING_CHROME_BORDER_WIDTH,
      borderColor:
        theme.colorScheme === "dark" ? "rgba(255,255,255,0.22)" : "rgba(255,255,255,0.95)",
      backgroundColor:
        theme.colorScheme === "dark" ? "rgba(255,255,255,0.045)" : "rgba(255,255,255,0.22)",
    },
  };
});
