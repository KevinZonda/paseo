import { createContext, useContext, useId, type ReactNode } from "react";
import { View } from "react-native";
import { useSharedValue } from "react-native-reanimated";
import { StyleSheet } from "react-native-unistyles";
import { Portal, PortalHost } from "@gorhom/portal";
import { WINDOW_OVERLAY_HOST_DATASET } from "@/components/desktop/titlebar-drag-region";
import { useRetainedPanelActive } from "@/components/retained-panel";
import { FrostTarget } from "@/components/ui/frost";
import { useFrostTarget } from "@/components/ui/frost-context";
import { useControlPress } from "@/components/ui/control-motion";
import { EdgeFade } from "@/components/ui/edge-fade";
import { useCenterChromeLayout } from "@/shell-layout/provider";
import { HeaderIsland } from "./header-island";
import { HeaderPillProgress, HeaderScrollProgress } from "./island-progress";

const OverlayClearanceContext = createContext(0);
const OverlayHostContext = createContext<string | null>(null);

/** Keep status overlays above the fade without lifting the scrolling content. */
export function FloatingHeaderOverlay({ children }: { children: ReactNode }) {
  const hostName = useContext(OverlayHostContext);
  const active = useRetainedPanelActive();
  if (!hostName) return children;
  return active ? <Portal hostName={hostName}>{children}</Portal> : null;
}

/** Clearance for stationary overlays inside this layout, measured to the header bottom. */
export function useFloatingHeaderOverlayClearance(): number {
  return useContext(OverlayClearanceContext);
}

/** How far the fade runs past the header's bottom edge, so content dissolves instead of clipping. */
const FADE_OVERHANG = 48;

interface FloatingHeaderLayoutProps {
  header: ReactNode;
  /** Float only when the content supports visual-top clearance. */
  floating: boolean;
  /** Optional explicit deterministic header height; defaults to `ShellLayout.center.chrome.headerHeight`. */
  headerHeight?: number;
  children: (topOverlayInset: number) => ReactNode;
}

/**
 * Stacks a header above content, or floats it over the content behind a fade. Children keep the
 * same tree position in both modes, so toggling `floating` never remounts them.
 * Header height is owned authoritatively by `ShellLayout` so mount and rotation never bounce from 0.
 */
export function FloatingHeaderLayout({
  header,
  floating,
  headerHeight: headerHeightProp,
  children,
}: FloatingHeaderLayoutProps) {
  const target = useFrostTarget(floating);
  const progress = useSharedValue(0);
  const press = useControlPress(0.984);
  const island = target ? progress : null;
  const overlayHostName = useId();
  const centerChrome = useCenterChromeLayout();
  const resolvedHeaderHeight = headerHeightProp ?? centerChrome.headerHeight;
  const overlayClearance = floating ? resolvedHeaderHeight : 0;

  return (
    <View style={styles.root}>
      {/* Keep `header` at one tree position across floating <-> in-flow transitions so crossing
          600pt never unmounts WorkspaceCenter's header host or tab-switcher state. */}
      <View style={floating ? styles.overlay : styles.inFlowHeader} pointerEvents="box-none">
        {floating && !target ? (
          <EdgeFade edge="top" solidFraction={0} backdrop="surface0" style={styles.fade} />
        ) : null}
        <View
          {...(target ? press.handlers : null)}
          testID={floating ? "floating-header" : undefined}
          collapsable={false}
          style={floating && !target ? styles.header : undefined}
          pointerEvents="box-none"
        >
          {target ? (
            <HeaderIsland
              pressStyle={press.style}
              target={target}
              progress={progress}
              headerHeight={resolvedHeaderHeight}
            />
          ) : null}
          <HeaderPillProgress.Provider value={island}>{header}</HeaderPillProgress.Provider>
        </View>
      </View>
      <FrostTarget ref={target ?? undefined} style={styles.content}>
        <OverlayClearanceContext.Provider value={overlayClearance}>
          <OverlayHostContext.Provider value={floating ? overlayHostName : null}>
            <HeaderScrollProgress.Provider value={island}>
              {children(overlayClearance)}
            </HeaderScrollProgress.Provider>
          </OverlayHostContext.Provider>
        </OverlayClearanceContext.Provider>
      </FrostTarget>
      <View
        style={styles.statusOverlay}
        dataSet={WINDOW_OVERLAY_HOST_DATASET}
        pointerEvents="box-none"
      >
        <PortalHost name={overlayHostName} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  root: {
    flex: 1,
    minHeight: 0,
  },
  inFlowHeader: {
    flexShrink: 0,
    zIndex: 1,
  },
  content: {
    flex: 1,
    minHeight: 0,
    zIndex: 0,
  },
  statusOverlay: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 2,
  },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1,
    // The fade's tail lives inside the overlay so Android does not clip it.
    paddingBottom: FADE_OVERHANG,
  },
  fade: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: FADE_OVERHANG,
  },
  header: {
    backgroundColor: theme.colors.surface0,
  },
}));
