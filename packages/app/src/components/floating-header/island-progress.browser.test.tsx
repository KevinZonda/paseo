import { renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { makeMutable } from "react-native-reanimated";
import { describe, expect, it } from "vitest";
import { HeaderScrollProgress, headerIslandProgress, useHeaderScroll } from "./island-progress";

describe("header island", () => {
  it("tracks the first 40dp of travel and clamps overscroll", () => {
    expect([-10, 0, 20, 40, 800].map(headerIslandProgress)).toEqual([0, 0, 0.5, 1, 1]);
  });

  it("only follows the active conversation and restores its position on return", () => {
    const progress = makeMutable(0);
    const metrics = { current: { offsetY: 340 } };
    const { result, rerender, unmount } = renderHook(
      (active: boolean) => useHeaderScroll(active, metrics),
      {
        initialProps: true,
        wrapper: ({ children }: { children: ReactNode }) => (
          <HeaderScrollProgress.Provider value={progress}>{children}</HeaderScrollProgress.Provider>
        ),
      },
    );
    expect(progress.get()).toBe(1);
    metrics.current.offsetY = 20;
    result.current();
    expect(progress.get()).toBe(0.5);
    rerender(false);
    expect(progress.get()).toBe(0);
    metrics.current.offsetY = 10;
    result.current();
    expect(progress.get()).toBe(0);
    rerender(true);
    expect(progress.get()).toBe(0.25);
    unmount();
    expect(progress.get()).toBe(0);
  });
});
