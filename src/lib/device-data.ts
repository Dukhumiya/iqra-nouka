import { clearProgress } from "@/lib/progress";
import { resetSettings } from "@/lib/settings";

/** Removes everything this app saved on the device (stars and choices) and nothing else. */
export function clearDeviceData(): void {
  clearProgress();
  resetSettings();
}
