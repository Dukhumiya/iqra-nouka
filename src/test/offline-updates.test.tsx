import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.resetModules();
  sessionStorage.clear();
  window.history.replaceState({}, "", "/");
});

async function setup(controlled: boolean) {
  vi.stubEnv("PROD", true);
  vi.spyOn(document, "readyState", "get").mockReturnValue("complete");
  vi.stubGlobal("requestIdleCallback", (callback: () => void) => { callback(); return 1; });
  vi.stubGlobal("cancelIdleCallback", vi.fn());
  const worker = Object.assign(new EventTarget(), { state: "installing", postMessage: vi.fn() });
  const reg = Object.assign(new EventTarget(), { scope: "http://localhost:3000/", installing: worker, waiting: worker, active: null });
  const sw = Object.assign(new EventTarget(), { controller: controlled ? {} : null, register: vi.fn().mockResolvedValue(reg) });
  vi.stubGlobal("navigator", { serviceWorker: sw });
  const offline = await import("@/lib/offline");
  const Status = () => <output>{offline.useUpdateReady() ? "waiting" : "none"}</output>;
  render(<Status />);
  let stop: () => void = () => {};
  await act(async () => { stop = offline.startOffline(); });
  act(() => {
    reg.dispatchEvent(new Event("updatefound"));
    worker.state = "installed";
    worker.dispatchEvent(new Event("statechange"));
  });
  return { offline, worker, stop };
}

it("first install does not ask the family to update or tell the worker to skip waiting", async () => {
  const { worker, stop } = await setup(false);
  expect(screen.getByText("none")).toBeInTheDocument();
  expect(worker.postMessage).not.toHaveBeenCalled();
  stop();
});

it("an update waits and cannot be applied in a game, but can be applied outside it", async () => {
  const { offline, worker, stop } = await setup(true);
  expect(screen.getByText("waiting")).toBeInTheDocument();
  expect(worker.postMessage).not.toHaveBeenCalled();
  window.history.replaceState({}, "", "/games/wudu");
  offline.applyUpdate();
  expect(worker.postMessage).not.toHaveBeenCalled();
  window.history.replaceState({}, "", "/");
  offline.applyUpdate();
  expect(worker.postMessage).toHaveBeenCalledExactlyOnceWith({ type: "SKIP_WAITING" });
  stop();
});