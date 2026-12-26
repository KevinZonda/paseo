import type { ReactNode } from "react";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";

const fadeIn = FadeIn.duration(200);
const fadeOut = FadeOut.duration(200);

export function ScrollIndicator({ visible, children }: { visible: boolean; children: ReactNode }) {
  if (!visible) return null;
  return (
    <Animated.View entering={fadeIn} exiting={fadeOut}>
      {children}
    </Animated.View>
  );
}
