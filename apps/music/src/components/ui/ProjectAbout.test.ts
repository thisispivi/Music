import { mount } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";

import { i18n } from "@/i18n";

import ProjectAbout from "./ProjectAbout.vue";

describe("ProjectAbout", () => {
  it("names the author and opens every link in a new tab, saying so", () => {
    vi.stubGlobal("__APP_VERSION__", "1.2.3");
    const about = mount(ProjectAbout, { global: { plugins: [i18n] } });

    expect(about.text()).toContain("Andrea Piras (Pivi)");
    expect(about.text()).toContain("v1.2.3");
    const links = about.findAll("a");
    expect(links.map((link) => link.attributes("href"))).toContain(
      "https://linktree.pivi.dev/",
    );
    for (const link of links) {
      expect(link.attributes("target")).toBe("_blank");
      expect(link.find(".sr-only").exists()).toBe(true);
    }
  });

  it("opens the dialog from its button and closes on a press outside", async () => {
    vi.stubGlobal("__APP_VERSION__", "1.2.3");
    const showModal = vi.fn();
    const close = vi.fn();
    HTMLDialogElement.prototype.showModal = showModal;
    HTMLDialogElement.prototype.close = close;
    const about = mount(ProjectAbout, { global: { plugins: [i18n] } });

    await about.get("button.chip").trigger("click");

    expect(showModal).toHaveBeenCalledOnce();
    await about.get(".about__body").trigger("mousedown");
    expect(close).not.toHaveBeenCalled();
    await about.get("dialog").trigger("mousedown");
    expect(close).toHaveBeenCalledOnce();
  });
});
