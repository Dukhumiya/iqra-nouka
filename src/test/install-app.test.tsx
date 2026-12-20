import { act, fireEvent, render, screen, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { InstallApp } from "@/components/kid/InstallApp";

afterEach(cleanup);

describe("home-screen installation", () => {
  it("provides manual instructions without a browser install prompt", () => {
    render(<InstallApp />);
    expect(screen.getByText("ইনস্টল করার নিয়ম")).toBeVisible();
    expect(screen.queryByRole("button", { name: "ফোনে অ্যাপটি রাখুন" })).not.toBeInTheDocument();
    // The steps are on the page at once, with nothing to open first.
    expect(screen.getByRole("tab", { name: "অ্যান্ড্রয়েড" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByText("Chrome-এ সাইটটি খুলুন।")).toBeVisible();
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    fireEvent.click(screen.getByRole("tab", { name: "আইফোন / আইপ্যাড" }));
    expect(screen.getByText("Safari-তে সাইটটি খুলুন।")).toBeVisible();
    expect(screen.getAllByRole("listitem")).toHaveLength(4);
    expect(screen.getByText(/preview এর ভেতরে ইনস্টল হয় না/)).toBeVisible();
  });

  it("opens the iPhone steps first on an iPhone", () => {
    vi.spyOn(navigator, "userAgent", "get").mockReturnValue(
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1",
    );
    render(<InstallApp />);
    expect(screen.getByRole("tab", { name: "আইফোন / আইপ্যাড" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    vi.restoreAllMocks();
  });

  it("opens a browser prompt only after the parent clicks, and clears a dismissed prompt", async () => {
    render(<InstallApp />);
    const prompt = vi.fn().mockResolvedValue(undefined);
    const event = Object.assign(new Event("beforeinstallprompt", { cancelable: true }), {
      prompt,
      userChoice: Promise.resolve({ outcome: "dismissed" }),
    });
    act(() => {
      window.dispatchEvent(event);
    });
    expect(event.defaultPrevented).toBe(true);
    expect(prompt).not.toHaveBeenCalled();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "ফোনে অ্যাপটি রাখুন" }));
    });
    expect(prompt).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("button", { name: "ফোনে অ্যাপটি রাখুন" })).not.toBeInTheDocument();
    expect(screen.getByText("ইনস্টল করার নিয়ম")).toBeInTheDocument();
  });

  it("hides installation controls after the browser reports installation", () => {
    render(<InstallApp />);
    act(() => {
      window.dispatchEvent(new Event("appinstalled"));
    });
    expect(screen.queryByRole("region", { name: "অ্যাপ ইনস্টল" })).not.toBeInTheDocument();
  });
});
