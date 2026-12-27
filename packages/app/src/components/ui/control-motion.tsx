import { useCallback, useLayoutEffect, useMemo, useRef, type ReactNode } from "react";
import {
  Platform,
  StyleSheet as RNStyleSheet,
  View,
  type PressableStateCallbackType,
} from "react-native";
import { StyleSheet } from "react-native-unistyles";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from "react-native-reanimated";

const RELEASE = { damping: 18, stiffness: 360, mass: 0.65 };

// Observe touches without claiming the responder from a button, menu or drag gesture.
function useControlPress(scale: number) {
  const pressure = useSharedValue(0);
  const down = useCallback(() => {
    pressure.set(withTiming(1, { duration: 85 }));
  }, [pressure]);
  const release = useCallback(() => {
    // A short tap can start and end in the same frame. Let the downstroke register first.
    pressure.set(withDelay(48, withSpring(0, RELEASE)));
  }, [pressure]);
  const style = useAnimatedStyle(
    () => ({
      transform: [{ scale: 1 - (1 - scale) * pressure.get() }],
    }),
    [pressure, scale],
  );
  return {
    style,
    handlers: { onTouchStart: down, onTouchEnd: release, onTouchCancel: release },
  };
}

export function PressMotion(props: { children: ReactNode; scale?: number }) {
  return Platform.OS === "android" ? <TouchMotion {...props} /> : props.children;
}

function TouchMotion({ children, scale = 0.94 }: { children: ReactNode; scale?: number }) {
  const press = useControlPress(scale);
  return (
    <Animated.View pointerEvents="box-none" {...press.handlers} style={press.style}>
      {children}
    </Animated.View>
  );
}

type ButtonState = PressableStateCallbackType & { open?: boolean };
export type ButtonContent = ReactNode | ((state: ButtonState) => ReactNode);

// RoundButtonFace owns the pressed fill on Android.
export function roundButtonPressed(pressed: boolean | undefined) {
  return Platform.OS !== "android" && Boolean(pressed);
}

// Keep the Pressable, its hit slop and any menu anchor stationary. Pressability owns
// cancellation, disabled state and the minimum press duration for quick taps.
export function roundButtonContent(children: ButtonContent, active = false) {
  if (Platform.OS !== "android") return children;
  return (state: ButtonState) => (
    <RoundButtonFace pressed={state.pressed} highlighted={active || state.open || state.hovered}>
      {typeof children === "function" ? children(state) : children}
    </RoundButtonFace>
  );
}

export function RoundButtonFace({
  pressed,
  highlighted = false,
  backdrop,
  children,
}: {
  pressed: boolean;
  highlighted?: boolean;
  backdrop?: ReactNode;
  children: ReactNode;
}) {
  const reduced = useReducedMotion();
  const pressure = useSharedValue(pressed ? 1 : 0);
  useLayoutEffect(() => {
    pressure.set(pressed ? withTiming(1, { duration: 85 }) : withSpring(0, RELEASE));
  }, [pressed, pressure]);
  const face = useAnimatedStyle(
    () => ({ transform: [{ scale: reduced ? 1 : 1 - 0.08 * pressure.get() }] }),
    [pressure, reduced],
  );
  const wash = useAnimatedStyle(
    () => ({ opacity: highlighted ? 0 : Math.max(0, Math.min(1, pressure.get())) }),
    [pressure, highlighted],
  );
  return (
    <Animated.View pointerEvents="none" style={[roundStyles.face, face]}>
      {backdrop}
      <Animated.View style={[RNStyleSheet.absoluteFill, wash]}>
        <View style={roundFill.highlight} />
      </Animated.View>
      {children}
    </Animated.View>
  );
}

const roundStyles = RNStyleSheet.create({
  face: { ...RNStyleSheet.absoluteFill, alignItems: "center", justifyContent: "center" },
});

const roundFill = StyleSheet.create((theme) => ({
  highlight: {
    flex: 1,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.interactionHighlight,
    borderTopWidth: RNStyleSheet.hairlineWidth,
    borderTopColor:
      theme.colorScheme === "dark" ? "rgba(255,255,255,0.28)" : "rgba(255,255,255,0.9)",
  },
}));

export function useActionMotion(action: string, button: ReactNode) {
  return useMemo(
    () =>
      Platform.OS === "android" ? <ActionMotion action={action}>{button}</ActionMotion> : button,
    [action, button],
  );
}

// Keep a single action and accessibility node, even during rapid voice/send/stop changes.
export function ActionMotion({ children, action }: { children: ReactNode; action: string }) {
  return (
    <PressMotion>
      <ActionFace key={action}>{children}</ActionFace>
    </PressMotion>
  );
}

// A new action must paint its first frame at the entry scale, even if JS is busy.
function ActionFace({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  const progress = useSharedValue(reduced ? 1 : 0);
  useLayoutEffect(() => {
    progress.set(withSpring(1, RELEASE));
  }, [progress]);
  const style = useAnimatedStyle(
    () => ({
      opacity: Math.min(1, 0.36 + progress.get() * 0.78),
      transform: [{ scale: 0.72 + progress.get() * 0.28 }],
    }),
    [progress],
  );
  return (
    <Animated.View pointerEvents="box-none" style={style}>
      {children}
    </Animated.View>
  );
}

export function DisclosureArrow({
  children,
  expanded,
  up = false,
  closedIcon,
}: {
  children: ReactNode;
  expanded: boolean;
  up?: boolean;
  closedIcon?: ReactNode;
}) {
  const progress = useSharedValue(expanded ? 1 : 0);
  useLayoutEffect(() => {
    progress.set(withTiming(expanded ? 1 : 0, { duration: 185 }));
  }, [expanded, progress]);
  // Tool rows keep their original symbol while closed. Sidebar rows always show the arrow.
  const swap = closedIcon != null;
  const direction = up ? -90 : 90;
  const style = useAnimatedStyle(
    () => ({
      opacity: swap ? progress.get() : 1,
      transform: [{ rotate: `${direction * progress.get()}deg` }],
    }),
    [direction, progress, swap],
  );
  const iconStyle = useAnimatedStyle(
    () => ({
      opacity: 1 - progress.get(),
      transform: [{ scale: 1 - progress.get() * 0.25 }],
    }),
    [progress],
  );
  return (
    <>
      {swap ? (
        <Animated.View pointerEvents="none" style={[{ position: "absolute" }, iconStyle]}>
          {closedIcon}
        </Animated.View>
      ) : null}
      <Animated.View pointerEvents="none" style={style}>
        {children}
      </Animated.View>
    </>
  );
}

// The list owns row heights and scroll anchoring. Animate the paint after layout, never the height.
function RevealContent({ children, expanded }: { children: ReactNode; expanded: boolean }) {
  const reduced = useReducedMotion();
  const progress = useSharedValue(reduced ? 1 : 0);
  const last = useRef(expanded);
  useLayoutEffect(() => {
    if (reduced) return;
    if (last.current !== expanded) progress.set(0);
    last.current = expanded;
    progress.set(withTiming(1, { duration: 170 }));
  }, [expanded, progress, reduced]);
  const style = useAnimatedStyle(
    () => ({
      opacity: 0.35 + 0.65 * progress.get(),
      transform: [{ translateY: -4 * (1 - progress.get()) }],
    }),
    [progress],
  );
  return <Animated.View style={style}>{children}</Animated.View>;
}

export function DisclosureContent(props: { children: ReactNode; expanded: boolean }) {
  if (!props.children || Platform.OS !== "android") return props.children;
  return <RevealContent {...props} />;
}
