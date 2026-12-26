import { cleanup, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ScrollIndicator } from "@/agent-stream/scroll-indicator.android";
import { ActionMotion, DisclosureArrow, RoundButtonFace } from "./control-motion";

afterEach(cleanup);

const TOOL_GLYPH = <span>tool</span>;

describe("Android control motion", () => {
  it("animates only the pressed face and restores it on cancellation and rapid re-press", async () => {
    const pair = (pressed: boolean) => (
      <>
        <RoundButtonFace pressed={pressed}>
          <span>tabs</span>
        </RoundButtonFace>
        <RoundButtonFace pressed={false}>
          <span>menu</span>
        </RoundButtonFace>
      </>
    );
    const view = render(pair(false));
    const tabs = view.getByText("tabs").parentElement!;
    const menu = view.getByText("menu").parentElement!;
    const wash = tabs.firstElementChild!;
    const scale = (face: HTMLElement) => new DOMMatrix(getComputedStyle(face).transform).a;
    expect(getComputedStyle(wash).opacity).toBe("0");
    view.rerender(pair(true));
    await waitFor(() => expect(getComputedStyle(wash).opacity).toBe("1"));
    expect(scale(tabs)).toBeCloseTo(0.92);
    expect(scale(menu)).toBe(1);
    view.rerender(pair(false));
    view.rerender(pair(true));
    view.rerender(pair(false));
    await waitFor(() => expect(scale(tabs)).toBe(1));
    expect(getComputedStyle(wash).opacity).toBe("0");
    expect(view.getByText("tabs").parentElement).toBe(tabs);
  });

  it("keeps the scroll indicator attached and settles on the latest visibility", async () => {
    const indicator = (visible: boolean) => (
      <ScrollIndicator visible={visible}>
        <button type="button">Jump</button>
      </ScrollIndicator>
    );
    const view = render(indicator(false));
    const button = view.getByText("Jump");
    const layer = view.container.firstElementChild!;
    expect(getComputedStyle(layer).pointerEvents).toBe("none");
    view.rerender(indicator(true));
    view.rerender(indicator(false));
    view.rerender(indicator(true));
    await waitFor(() => expect(getComputedStyle(layer).opacity).toBe("1"));
    view.rerender(indicator(false));
    expect(getComputedStyle(layer).pointerEvents).toBe("none");
    await waitFor(() => expect(getComputedStyle(layer).opacity).toBe("0"));
    expect(view.getByText("Jump")).toBe(button);
  });

  it("never leaves an old composer action clickable and preserves the current action on edits", () => {
    const handlers = { voice: vi.fn(), send: vi.fn(), stop: vi.fn() };
    const action = (name: keyof typeof handlers) => (
      <ActionMotion action={name}>
        <button type="button" onClick={handlers[name]}>
          {name}
        </button>
      </ActionMotion>
    );
    const view = render(action("voice"));
    view.rerender(action("send"));
    const send = view.getByRole("button");
    view.rerender(action("send"));
    expect(view.getByRole("button")).toBe(send);
    view.rerender(action("stop"));
    view.getByRole("button").click();
    expect(handlers.stop).toHaveBeenCalledTimes(1);
    expect(handlers.send).not.toHaveBeenCalled();
    expect(handlers.voice).not.toHaveBeenCalled();
  });

  it("restores the original tool icon after an interrupted expansion", async () => {
    const icon = (expanded: boolean) => (
      <DisclosureArrow expanded={expanded} closedIcon={TOOL_GLYPH}>
        <span>arrow</span>
      </DisclosureArrow>
    );
    const view = render(icon(false));
    const symbol = view.getByText("tool").parentElement!;
    const arrow = view.getByText("arrow").parentElement!;
    view.rerender(icon(true));
    await waitFor(() => expect(getComputedStyle(symbol).opacity).toBe("0"));
    view.rerender(icon(false));
    view.rerender(icon(true));
    view.rerender(icon(false));
    await waitFor(() => expect(getComputedStyle(arrow).opacity).toBe("0"));
    expect(getComputedStyle(symbol).opacity).toBe("1");
  });
});
