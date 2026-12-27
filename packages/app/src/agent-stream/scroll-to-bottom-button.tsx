import { useMemo } from "react";
import { Platform, View } from "react-native";
import { PressHighlight } from "@/components/ui/press-highlight";
import { useTranslation } from "react-i18next";
import { StyleSheet, withUnistyles } from "react-native-unistyles";
import ChevronDown from "lucide-react-native/icons/chevron-down";
import { CHAT_COLUMN_RAIL_DATASET } from "@/chat-rail";
import { FrostLayer } from "@/components/ui/frost";
import type { FrostTargetRef } from "@/components/ui/frost-context";
import type { Theme } from "@/styles/theme";
import { type NearBottom, useIsNearBottom } from "./near-bottom";
import { ScrollIndicator } from "./scroll-indicator";

const ThemedChevronDown = withUnistyles(ChevronDown);
const primaryColorMapping = (theme: Theme) => ({ color: theme.colors.foreground });

export function ScrollToBottomButton({
  frostTarget,
  nearBottom,
  isTimelineDetached,
  bottomOffset,
  onPress,
}: {
  frostTarget: FrostTargetRef | null;
  nearBottom: NearBottom;
  isTimelineDetached: boolean;
  bottomOffset: number;
  onPress: () => void;
}) {
  const { t } = useTranslation();
  const isNearBottom = useIsNearBottom(nearBottom);
  const containerStyle = useMemo(
    () => [stylesheet.scrollToBottomContainer, { bottom: bottomOffset }],
    [bottomOffset],
  );
  const visible = !isNearBottom || isTimelineDetached;
  if (!visible && Platform.OS !== "android") return null;
  const button = (
    <PressHighlight
      unstable_pressDelay={0}
      disabled={!visible}
      style={[stylesheet.scrollToBottomButton, frostTarget && stylesheet.frostedButton]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={t("agentStream.scrollToBottom")}
      testID="scroll-to-bottom-button"
    >
      {frostTarget ? <FrostLayer target={frostTarget} surface="pill" /> : null}
      <ThemedChevronDown size={24} uniProps={primaryColorMapping} />
    </PressHighlight>
  );
  return (
    <View style={containerStyle} dataSet={CHAT_COLUMN_RAIL_DATASET} pointerEvents="box-none">
      <ScrollIndicator visible={visible}>{button}</ScrollIndicator>
    </View>
  );
}

const stylesheet = StyleSheet.create((theme) => ({
  scrollToBottomContainer: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
  },
  frostedButton: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: theme.colors.borderFocus,
  },
  scrollToBottomButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.colors.surface2,
    alignItems: "center",
    justifyContent: "center",
    ...theme.shadow.sm,
  },
}));
