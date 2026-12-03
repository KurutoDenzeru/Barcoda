import { afterEach, describe, expect, it, vi } from "vitest";
import { downloadBlob } from "@/lib/utils";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("downloadBlob", () => {
  it("attaches the link, clicks it, removes it, and revokes the URL", () => {
    vi.useFakeTimers();

    const click = vi.fn<() => void>();
    const remove = vi.fn<() => void>();
    const link = {
      href: "",
      download: "",
      click,
      remove,
    };
    const appendChild = vi.fn<(node: unknown) => void>();
    const createElement = vi.fn<(tag: string) => object>(() => link);
    const createObjectURL = vi.fn<(blob: Blob) => string>(() => "blob:test");
    const revokeObjectURL = vi.fn<(url: string) => void>();

    vi.stubGlobal("document", {
      createElement,
      body: { appendChild },
    });
    vi.stubGlobal("URL", { createObjectURL, revokeObjectURL });

    const blob = new Blob(["test"], { type: "image/png" });
    downloadBlob(blob, "test.png");

    expect(createElement).toHaveBeenCalledWith("a");
    expect(appendChild).toHaveBeenCalledWith(link);
    expect(link.href).toBe("blob:test");
    expect(link.download).toBe("test.png");
    expect(click).toHaveBeenCalledOnce();
    expect(remove).toHaveBeenCalledOnce();
    expect(revokeObjectURL).not.toHaveBeenCalled();

    vi.runAllTimers();
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:test");
  });
});
