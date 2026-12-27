import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { it, expect, vi } from "vitest";
import { page } from "vitest/browser";
import { CoreRegistriesProvider } from "@/core-actions/testing";
import Settings from "lucide-react-native/icons/settings";
import { CompactNavigation } from "./compact-navigation";
import { CompactSettingsTitle } from "./compact";
import { SettingsCard, SettingsRow, SettingsSection, SettingsSelect } from "./index";

it("aligns compact section headings and rows without repeating the page title", ({
  onTestFinished,
}) => {
  const container = document.body.appendChild(document.createElement("div"));
  container.style.width = "328px";
  const root = createRoot(container);
  onTestFinished(() => {
    act(() => root.unmount());
    container.remove();
  });
  act(() =>
    root.render(
      <CompactSettingsTitle.Provider value="General">
        <SettingsSection title="General">
          <SettingsCard>
            <SettingsRow label="Language" testID="simple" />
            <SettingsRow label="Privacy" hint="Shown on this device" testID="hinted" />
          </SettingsCard>
        </SettingsSection>
        <SettingsSection title="More" testID="more">
          <SettingsCard>
            <SettingsRow label="Version" testID="version" />
          </SettingsCard>
        </SettingsSection>
      </CompactSettingsTitle.Provider>,
    ),
  );
  expect(container.textContent).not.toContain("General");
  expect(container.textContent).toContain("More");
  const box = (id: string) =>
    container.querySelector('[data-testid="' + id + '"]')!.getBoundingClientRect();
  expect(box("simple").height).toBe(56);
  expect(box("hinted").height).toBeGreaterThanOrEqual(72);
  const heading = container.querySelector('[data-testid="more"]')!.firstElementChild!;
  expect(heading.getBoundingClientRect().left - box("version").left).toBe(16);
});

it("keeps new host sections reachable and groups only the available compact settings", ({
  onTestFinished,
}) => {
  const container = document.body.appendChild(document.createElement("div"));
  const root = createRoot(container);
  onTestFinished(() => {
    act(() => root.unmount());
    container.remove();
  });
  const onSelect = vi.fn();
  const items = ["providers", "projects", "usage", "future-section"].map((id) => ({
    id,
    labelKey: "settings.sections.general",
    icon: Settings,
  }));
  act(() =>
    root.render(
      <CompactSettingsTitle.Provider value="Settings">
        <CompactNavigation host items={items} selected="usage" onSelect={onSelect} />
      </CompactSettingsTitle.Provider>,
    ),
  );
  const buttons = Array.from(
    container.querySelectorAll<HTMLElement>('[data-testid^="settings-host-section-"]'),
  );
  expect(buttons.map((row) => row.dataset.testid)).toEqual([
    "settings-host-section-providers",
    "settings-host-section-usage",
    "settings-host-section-projects",
    "settings-host-section-future-section",
  ]);
  expect(container.childElementCount).toBe(3);
  act(() => buttons[3]!.click());
  expect(onSelect).toHaveBeenCalledExactlyOnceWith("future-section");
});

function canClick(element: Element): boolean {
  const { left, top, width, height } = element.getBoundingClientRect();
  return element.contains(document.elementFromPoint(left + width / 2, top + height / 2));
}

it("lets users scroll to the last settings option and select it", async ({ onTestFinished }) => {
  vi.stubGlobal("React", React);
  const container = document.body.appendChild(document.createElement("div"));
  const root = createRoot(container);
  onTestFinished(() => {
    act(() => root.unmount());
    container.remove();
    vi.unstubAllGlobals();
  });
  const options = Array.from({ length: 40 }, (_, index) => ({
    label: `Language ${index + 1}`,
    value: String(index),
  }));
  const onValueChange = vi.fn();
  act(() =>
    root.render(
      <CoreRegistriesProvider>
        <SettingsSelect
          label="Listening language"
          value="0"
          options={options}
          onValueChange={onValueChange}
        />
      </CoreRegistriesProvider>,
    ),
  );
  await page.getByRole("button", { name: "Listening language: Language 1" }).click();
  const middle = page.getByText("Language 10", { exact: true });
  const last = page.getByText("Language 40", { exact: true });
  await expect.poll(() => canClick(middle.element())).toBe(true);
  expect(canClick(last.element())).toBe(false);
  await middle.wheel({ delta: { y: 2_000 } });
  await expect.poll(() => canClick(last.element())).toBe(true);
  await last.click();
  expect(onValueChange).toHaveBeenCalledExactlyOnceWith("39");
});
