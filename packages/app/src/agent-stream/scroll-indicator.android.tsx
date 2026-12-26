import { useEffect, type ReactNode } from "react";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { PressMotion } from "@/components/ui/control-motion";

// Keep the Android native view attached through both transitions (Reanimated #8422).
export function ScrollIndicator({ visible, children }: { visible: boolean; children: ReactNode }) {
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.78);
  useEffect(() => {
    opacity.set(withTiming(visible ? 1 : 0, { duration: visible ? 155 : 120 }));
    scale.set(
      visible
        ? withSpring(1, { stiffness: 320, damping: 17, mass: 0.7 })
        : withTiming(0.82, { duration: 135 }),
    );
  }, [visible, opacity, scale]);
  const style = useAnimatedStyle(
    () => ({
      opacity: opacity.get(),
      transform: [{ translateY: (1 - opacity.get()) * 7 }, { scale: scale.get() }],
    }),
    [opacity, scale],
  );
  return (
    <Animated.View
      pointerEvents={visible ? "box-none" : "none"}
      importantForAccessibility={visible ? "auto" : "no-hide-descendants"}
      style={style}
    >
      <PressMotion>{children}</PressMotion>
    </Animated.View>
  );
}
