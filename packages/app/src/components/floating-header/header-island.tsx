import { StyleSheet } from "react-native";
import Animated, { useAnimatedStyle, type SharedValue } from "react-native-reanimated";
import { EdgeFade } from "@/components/ui/edge-fade";
import { FLOATING_RAIL } from "@/components/ui/floating-control";
import { IslandBackdrop } from "@/components/ui/island-backdrop";
import type { FrostTargetRef } from "@/components/ui/frost-context";
import { compactHeaderInnerHeight } from "@/constants/layout";
import { useViewportSnapshot } from "@/shell-layout/viewport-context";

interface HeaderIslandProps {
  target: FrostTargetRef;
  progress: SharedValue<number>;
  headerHeight: number;
}

// Animate only the backdrop. Both lines of text and all hit targets stay in place.
export function HeaderIsland({ target, progress, headerHeight }: HeaderIslandProps) {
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
      <Animated.View pointerEvents="none" style={[styles.island, { height }, shape]}>
        <IslandBackdrop target={target} outset={false} />
      </Animated.View>
    </>
  );
}

const styles = StyleSheet.create({
  status: { position: "absolute", left: 0, right: 0, top: 0 },
  island: {
    position: "absolute",
    bottom: -2,
  },
});
