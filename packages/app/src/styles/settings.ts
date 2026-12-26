import { StyleSheet as RNStyleSheet } from "react-native";
import { StyleSheet } from "react-native-unistyles";
import { BORDER_WIDTH } from "@/styles/theme";

export const SETTINGS_CARD_BORDER_WIDTH = BORDER_WIDTH[1];

export const settingsStyles = StyleSheet.create((theme) => ({
  section: {
    marginBottom: theme.spacing[6],
  },
  sectionHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: theme.spacing[3],
    marginLeft: theme.spacing[1],
  },
  sectionHeaderTitle: {
    color: theme.colors.foregroundMuted,
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.normal,
  },
  card: {
    backgroundColor: theme.colors.surface1,
    borderRadius: theme.borderRadius.lg,
    borderWidth: SETTINGS_CARD_BORDER_WIDTH,
    borderColor: theme.colors.border,
    overflow: "hidden",
  },
  phoneCard: {
    backgroundColor: theme.colors.surface1,
    borderRadius: 20,
    overflow: "hidden",
  },
  phoneTitle: {
    fontSize: theme.fontSize.base,
    fontWeight: theme.fontWeight.medium,
    color: theme.colors.foregroundMuted,
  },
  phoneHeading: {
    marginLeft: theme.spacing[4],
    marginRight: theme.spacing[4],
    marginBottom: theme.spacing[2],
  },
  phoneDivider: {
    marginHorizontal: theme.spacing[4],
    height: RNStyleSheet.hairlineWidth,
    backgroundColor: theme.colors.border,
  },
  rowBorder: {
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  rowError: {
    color: theme.colors.statusDanger,
    fontSize: theme.fontSize.sm,
    marginTop: theme.spacing[1],
  },
}));
