import React from "react";
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SegmentedControl } from "./segmented-control";

afterEach(cleanup);

describe("SegmentedControl", () => {
  it("marks the selected segment via aria-selected in the default variant", () => {
    const { getByTestId } = render(
      <SegmentedControl
        testID="mode-picker"
        value="form"
        onValueChange={vi.fn()}
        options={[
          { value: "form", label: "Form", testID: "mode-form" },
          { value: "uri", label: "URI", testID: "mode-uri" },
        ]}
      />,
    );

    expect(getByTestId("mode-form").getAttribute("aria-selected")).toBe("true");
    expect(getByTestId("mode-uri").getAttribute("aria-selected")).toBe("false");
  });

  it("calls onValueChange only when clicking an enabled unselected segment", () => {
    const onValueChange = vi.fn();
    const { getByTestId } = render(
      <SegmentedControl
        testID="mode-picker"
        value="form"
        onValueChange={onValueChange}
        options={[
          { value: "form", label: "Form", testID: "mode-form" },
          { value: "uri", label: "URI", testID: "mode-uri" },
          { value: "ssh", label: "SSH", testID: "mode-ssh", disabled: true },
        ]}
      />,
    );

    fireEvent.click(getByTestId("mode-form"));
    expect(onValueChange).not.toHaveBeenCalled();

    fireEvent.click(getByTestId("mode-ssh"));
    expect(onValueChange).not.toHaveBeenCalled();

    fireEvent.click(getByTestId("mode-uri"));
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenCalledWith("uri");
  });

  it("keeps the sliding selection aligned after a rapid change and resize", async () => {
    const onValueChange = vi.fn();
    const narrow = { width: 300 };
    const wide = { width: 362 };
    const control = (value: string | null, style: React.CSSProperties) => (
      <div style={style}>
        <SegmentedControl
          testID="track"
          sliding
          fill
          value={value}
          onValueChange={onValueChange}
          options={["off", "soft", "strong"].map((id) => ({ value: id, label: id, testID: id }))}
        />
      </div>
    );
    const view = render(control(null, narrow));
    expect(view.getByTestId("track").childElementCount).toBe(3);
    view.rerender(control("soft", narrow));
    const thumb = view.getByTestId("track").firstElementChild!.firstElementChild!;
    function checkThumb(item: string) {
      const button = view.getByTestId(item);
      const frame = button.getBoundingClientRect();
      const indicator = thumb.getBoundingClientRect();
      expect(button.getAttribute("aria-selected")).toBe("true");
      expect(indicator.width).toBeGreaterThan(0);
      expect(Math.abs(indicator.left - frame.left)).toBeLessThan(1);
      expect(Math.abs(indicator.right - frame.right)).toBeLessThan(1);
    }
    await waitFor(() => checkThumb("soft"));
    fireEvent.click(view.getByTestId("strong"));
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("strong");
    view.rerender(control("off", narrow));
    view.rerender(control("strong", wide));
    await waitFor(() => checkThumb("strong"));
  });

  it("marks aria-selected and selects segments in the pills variant", () => {
    const onValueChange = vi.fn();
    const onOptionLayout = vi.fn();
    const { getByTestId } = render(
      <SegmentedControl
        variant="pills"
        size="sm"
        testID="filter-tabs"
        value="all"
        onValueChange={onValueChange}
        onOptionLayout={onOptionLayout}
        options={[
          { value: "all", label: "All", testID: "tab-all" },
          { value: "actions", label: "Actions", testID: "tab-actions" },
        ]}
      />,
    );

    const selected = getByTestId("tab-all");
    const unselected = getByTestId("tab-actions");

    expect(selected.getAttribute("aria-selected")).toBe("true");
    expect(unselected.getAttribute("aria-selected")).toBe("false");

    fireEvent.click(unselected);
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenCalledWith("actions");
  });
});
