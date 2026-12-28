type PermissionFn = () => Promise<"granted" | "denied">;

/** iOS 13+ demands an explicit permission prompt, triggered by a tap. */
export const requestMotion = async (): Promise<boolean> => {
  const DME = window.DeviceMotionEvent as unknown as
    | { requestPermission?: PermissionFn }
    | undefined;
  if (!DME) return false;
  if (typeof DME.requestPermission === "function") {
    try {
      return (await DME.requestPermission()) === "granted";
    } catch {
      return false;
    }
  }
  return true;
};

/** Calls onShake each time the phone is shaken hard. Returns an unsubscribe. */
export const onShake = (onShakeCb: () => void, threshold = 22) => {
  let last = 0;
  const handler = (e: DeviceMotionEvent) => {
    const a = e.accelerationIncludingGravity;
    if (!a || a.x == null || a.y == null || a.z == null) return;
    const mag = Math.hypot(a.x, a.y, a.z);
    const now = Date.now();
    if (mag > threshold && now - last > 350) {
      last = now;
      onShakeCb();
    }
  };
  window.addEventListener("devicemotion", handler);
  return () => window.removeEventListener("devicemotion", handler);
};
