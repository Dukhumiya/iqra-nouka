import { act, fireEvent, render, screen, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { InstallApp } from "@/components/kid/InstallApp";

afterEach(cleanup);

describe("home-screen installation", () => {
  it("provides manual instructions without a browser install prompt", () => {
    render(<InstallApp />);
    expect(screen.getByText("ইনস্টল করার নিয়ম")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "অ্যাপ ইনস্টল করুন" })).not.toBeInTheDocument();
  });

  it("opens a browser prompt only after the parent clicks, and clears a dismissed prompt", async () => {
    render(<InstallApp />);
    const prompt = vi.fn().mockResolvedValue(undefined);
    const event = Object.assign(new Event("beforeinstallprompt", { cancelable: true }), {
      prompt,
      userChoice: Promise.resolve({ outcome: "dismissed" }),
    });
    act(() => { window.dispatchEvent(event); });
    expect(event.defaultPrevented).toBe(true);
    expect(prompt).not.toHaveBeenCalled();
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "অ্যাপ ইনস্টল করুন" })); });
    expect(prompt).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("button", { name: "অ্যাপ ইনস্টল করুন" })).not.toBeInTheDocument();
    expect(screen.getByText("ইনস্টল করার নিয়ম")).toBeInTheDocument();
  });

  it("hides installation controls after the browser reports installation", () => {
    render(<InstallApp />);
    act(() => { window.dispatchEvent(new Event("appinstalled")); });
    expect(screen.queryByRole("region", { name: "অ্যাপ ইনস্টল" })).not.toBeInTheDocument();
  });
});