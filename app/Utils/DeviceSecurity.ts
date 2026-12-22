import JailMonkey from "jail-monkey";
import { Platform } from "react-native";

export type SecurityRiskLevel = "none" | "medium" | "high" | "critical";

export interface DeviceSecurityResult {
  isSecure: boolean;
  isJailBroken: boolean;
  hookDetected: boolean;
  isOnExternalStorage: boolean;
  canMockLocation: boolean;
  isDebugged: boolean;
  adbEnabled: boolean;
  integrityCheckFailed: boolean;
  riskLevel: SecurityRiskLevel;
  threats: string[];
}

interface CheckOutcome {
  value: boolean;
  failed: boolean;
}

const runSyncBoolCheck = (fn?: () => unknown): CheckOutcome => {
  try {
    if (typeof fn !== "function") {
      return { value: false, failed: true };
    }
    return { value: Boolean(fn()), failed: false };
  } catch {
    return { value: false, failed: true };
  }
};

const runAsyncBoolCheck = async (
  fn?: () => Promise<unknown>,
): Promise<CheckOutcome> => {
  try {
    if (typeof fn !== "function") {
      return { value: false, failed: true };
    }
    return { value: Boolean(await fn()), failed: false };
  } catch {
    return { value: false, failed: true };
  }
};

const getRiskLevel = (
  isJailBroken: boolean,
  hookDetected: boolean,
  isDebugged: boolean,
  integrityCheckFailed: boolean,
  isOnExternalStorage: boolean,
): SecurityRiskLevel => {
  const hasCriticalThreat =
    isJailBroken ||
    hookDetected ||
    (!__DEV__ && (isDebugged || integrityCheckFailed));

  if (hasCriticalThreat) {
    return "critical";
  }

  if (isOnExternalStorage) {
    return "high";
  }

  return "none";
};

/**
 * Evaluates device integrity (root/jailbreak, hooking, external storage, debugger)
 * using JailMonkey and fails closed in production if integrity checks cannot run.
 */
export const checkDeviceSecurity = async (): Promise<DeviceSecurityResult> => {
  const jailBrokenCheck = runSyncBoolCheck(() => JailMonkey.isJailBroken());
  const hookCheck = runSyncBoolCheck(() => JailMonkey.hookDetected());
  const externalStorageCheck =
    Platform.OS === "android"
      ? runSyncBoolCheck(() => JailMonkey.isOnExternalStorage())
      : { value: false, failed: false };
  const mockLocationCheck = runSyncBoolCheck(() =>
    JailMonkey.canMockLocation(),
  );
  const adbCheck =
    Platform.OS === "android"
      ? runSyncBoolCheck(() => JailMonkey.AdbEnabled())
      : { value: false, failed: false };
  const debugCheck = await runAsyncBoolCheck(() => JailMonkey.isDebuggedMode());

  const isJailBroken = jailBrokenCheck.value;
  const hookDetected = hookCheck.value;
  const isOnExternalStorage = externalStorageCheck.value;
  const canMockLocation = mockLocationCheck.value;
  const adbEnabled = adbCheck.value;
  const isDebugged = debugCheck.value;
  const integrityCheckFailed =
    jailBrokenCheck.failed || hookCheck.failed || debugCheck.failed;

  const threats: string[] = [];

  if (isJailBroken) {
    threats.push(
      Platform.OS === "ios"
        ? "Jailbroken iOS environment detected"
        : "Rooted Android environment detected",
    );
  }

  if (hookDetected) {
    threats.push("Dynamic code hooking or tampering tool detected");
  }

  if (isOnExternalStorage) {
    threats.push("Application running on insecure external storage");
  }

  if (!__DEV__ && isDebugged) {
    threats.push("Active debugger attached in production");
  }

  if (!__DEV__ && integrityCheckFailed) {
    threats.push("Unable to verify device integrity");
  }

  const riskLevel = getRiskLevel(
    isJailBroken,
    hookDetected,
    isDebugged,
    integrityCheckFailed,
    isOnExternalStorage,
  );

  return {
    isSecure: threats.length === 0,
    isJailBroken,
    hookDetected,
    isOnExternalStorage,
    canMockLocation,
    isDebugged,
    adbEnabled,
    integrityCheckFailed,
    riskLevel,
    threats,
  };
};
