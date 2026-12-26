import { StyleSheet, type ViewStyle } from "react-native";
import Animated, {
  useAnimatedStyle,
  type SharedValue,
  type AnimatedStyle,
} from "react-native-reanimated";
import { EdgeFade } from "@/components/ui/edge-fade";
import { FLOATING_RAIL } from "@/components/ui/floating-control";
import { FrostLayer } from "@/components/ui/frost";
import type { FrostTargetRef } from "@/components/ui/frost-context";
import { compactHeaderInnerHeight } from "@/constants/layout";
import { useViewportSnapshot } from "@/shell-layout/viewport-context";

interface HeaderIslandProps {
  target: FrostTargetRef;
  pressStyle: AnimatedStyle<ViewStyle>;
  progress: SharedValue<number>;
  headerHeight: number;
}

// Animate only the backdrop. Both lines of text and all hit targets stay in place.
export function HeaderIsland({ target, progress, headerHeight, pressStyle }: HeaderIslandProps) {
  const rowHeight = compactHeaderInnerHeight(useViewportSnapshot().fontScale);
  const topBand = Math.max(0, headerHeight - rowHeight);
  const height = rowHeight + 4;
  const fadeHeight = headerHeight + 20;
  const shape = useAnimatedStyle(() => {
    const p = progress.get();
    const inset = FLOATING_RAIL * p * (2 - p);
    return {
      left: inset,
      right: inset,
      opacity: Math.min(1, p * 1.5),
    };
  });
  return (
    <>
      <EdgeFade
        edge="top"
        solidFraction={(topBand + 8) / fadeHeight}
        backdrop="surface0"
        style={[styles.status, { height: fadeHeight }]}
      />
      <Animated.View
        pointerEvents="none"
        style={[styles.island, { height, borderRadius: height / 2 }, shape, pressStyle]}
      >
        <FrostLayer target={target} surface="pill" />
      </Animated.View>
    </>
  );
}

const styles = StyleSheet.create({
  status: { position: "absolute", left: 0, right: 0, top: 0 },
  island: {
    position: "absolute",
    bottom: -2,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(128,128,128,0.22)",
    borderTopColor: "rgba(255,255,255,0.23)",
    boxShadow: "0 3px 12px rgba(0,0,0,0.12)",
  },
});
