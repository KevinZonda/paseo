import { useMemo, useCallback, type ComponentType, type ReactNode } from "react";
import { View, type PressableStateCallbackType } from "react-native";
import { PressHighlight } from "@/components/ui/press-highlight";
import { useTranslation } from "react-i18next";
import { StyleSheet, withUnistyles } from "react-native-unistyles";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import { AppearanceText as Text } from "@/appearance/text";
import { densityIconProps } from "@/styles/density";
import { settingsStyles } from "@/styles/settings";
import { SettingsCard } from "./index";

export function CompactNavigationGroup({
  label,
  actions,
  children,
}: {
  label?: string;
  actions: boolean;
  children: ReactNode;
}) {
  return (
    <View style={settingsStyles.section}>
      {label ? (
        <Text style={[settingsStyles.phoneTitle, settingsStyles.phoneHeading]}>{label}</Text>
      ) : null}
      <View style={styles.cards}>
        {actions ? <SettingsCard>{children}</SettingsCard> : children}
      </View>
    </View>
  );
}

// Group only entries the settings screen has already made available. New sections
// stay visible in the last card without another list of routes to keep in sync.
function cardIndex(id: string, host: boolean) {
  if (!host) return id === "general" || id === "hosts" ? 0 : 1;
  switch (id) {
    case "providers":
    case "agent-profiles":
    case "tools":
    case "usage":
      return 0;
    case "projects":
    case "workspaces":
    case "voice":
    case "terminals":
      return 1;
    default:
      return 2;
  }
}

type Icon = ComponentType<{ size: number; color: string }>;

export function CompactNavigation<T extends string>({
  host = false,
  items,
  selected,
  onSelect,
}: {
  host?: boolean;
  items: readonly { id: T; labelKey: string; icon: Icon }[];
  selected: T | null;
  onSelect: (id: T) => void;
}) {
  const { t } = useTranslation();
  const groups = useMemo(() => {
    const cards = new Map<number, { item: (typeof items)[number]; onPress: () => void }[]>();
    for (const item of items) {
      const index = cardIndex(item.id, host);
      const rows = cards.get(index) ?? [];
      rows.push({ item, onPress: () => onSelect(item.id) });
      cards.set(index, rows);
    }
    return [...cards].sort(([a], [b]) => a - b);
  }, [items, host, onSelect]);
  return groups.map(([key, rows]) => (
    <SettingsCard key={key}>
      {rows.map(({ item: { id, labelKey, icon }, onPress }) => (
        <ThemedRow
          key={id}
          testID={(host ? "settings-host-section-" : "settings-section-") + id}
          label={t(labelKey)}
          icon={icon}
          selected={selected === id}
          onPress={onPress}
          uniProps={rowColors}
        />
      ))}
    </SettingsCard>
  ));
}

const rowColors = densityIconProps("md", (theme) => ({
  foreground: theme.colors.foreground,
  muted: theme.colors.foregroundMuted,
  chevron: theme.colors.foregroundExtraMuted,
  chevronSize: theme.iconSize.md,
}));

const ThemedRow = withUnistyles(function NavigationRow({
  icon: RowIcon,
  label,
  selected,
  testID,
  onPress,
  size,
  foreground,
  muted,
  chevron,
  chevronSize,
}: ReturnType<typeof rowColors> & {
  icon: Icon;
  label: string;
  selected: boolean;
  testID: string;
  onPress: () => void;
}) {
  const state = useMemo(() => ({ selected }), [selected]);
  const rowStyle = useCallback(
    ({ hovered }: PressableStateCallbackType & { hovered?: boolean }) => [
      styles.row,
      hovered && styles.hovered,
      selected && styles.selected,
    ],
    [selected],
  );
  return (
    <PressHighlight
      accessibilityRole="button"
      accessibilityState={state}
      onPress={onPress}
      testID={testID}
      highlightStyle={styles.selected}
      style={rowStyle}
    >
      <RowIcon size={size} color={selected ? foreground : muted} />
      <Text style={styles.label} numberOfLines={1}>
        {label}
      </Text>
      <ChevronRight size={chevronSize} color={chevron} />
    </PressHighlight>
  );
});

const styles = StyleSheet.create((theme) => ({
  cards: { gap: theme.spacing[3] },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: theme.spacing[1],
    gap: theme.spacing[3],
    minHeight: 56,
    paddingHorizontal: theme.spacing[4],
    backgroundColor: theme.colors.surface1,
  },
  hovered: { backgroundColor: theme.colors.surfaceSidebarHover },
  selected: { backgroundColor: theme.colors.surfaceSidebarSelected },
  label: {
    flex: 1,
    color: theme.colors.foreground,
    fontWeight: theme.fontWeight.normal,
    fontSize: theme.fontSize.lg,
  },
}));
