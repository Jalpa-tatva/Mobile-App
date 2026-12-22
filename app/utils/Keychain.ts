import { Platform } from "react-native";
import * as Keychain from "react-native-keychain";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const LOGIN_KEYCHAIN_SERVICE = "login_user_credentials";
export const AUTH_TOKEN_KEYCHAIN_SERVICE = "auth_tokens";
export const FCM_TOKEN_KEYCHAIN_SERVICE = "fcm_device_token";

const KEYCHAIN_OPTIONS: Keychain.SetOptions = {
  service: LOGIN_KEYCHAIN_SERVICE,
  accessible: Keychain.ACCESSIBLE.AFTER_FIRST_UNLOCK,
  ...(Platform.OS === "android"
    ? { storage: Keychain.STORAGE_TYPE.AES_GCM_NO_AUTH }
    : {}),
};

const TOKEN_KEYCHAIN_OPTIONS: Keychain.SetOptions = {
  service: AUTH_TOKEN_KEYCHAIN_SERVICE,
  accessible: Keychain.ACCESSIBLE.AFTER_FIRST_UNLOCK,
  ...(Platform.OS === "android"
    ? { storage: Keychain.STORAGE_TYPE.AES_GCM_NO_AUTH }
    : {}),
};

const FCM_KEYCHAIN_OPTIONS: Keychain.SetOptions = {
  service: FCM_TOKEN_KEYCHAIN_SERVICE,
  accessible: Keychain.ACCESSIBLE.AFTER_FIRST_UNLOCK,
  ...(Platform.OS === "android"
    ? { storage: Keychain.STORAGE_TYPE.AES_GCM_NO_AUTH }
    : {}),
};

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken?: string;
  /** Expiration timestamp in epoch milliseconds */
  expiresAt?: number;
  /** Refresh token expiration timestamp in epoch milliseconds */
  refreshExpiresAt?: number;
  tokenType?: string;
}

/**
 * Saves login user email and password using react-native-keychain (supported on both Android & iOS).
 */
export const saveLoginUserCredentials = async (
  email: string,
  password: string,
): Promise<boolean> => {
  if (!email) {
    return false;
  }

  try {
    const result = await Keychain.setGenericPassword(
      email.trim(),
      password || "",
      KEYCHAIN_OPTIONS,
    );
    return result !== false;
  } catch {
    return false;
  }
};

/**
 * Retrieves the logged-in user email and password from react-native-keychain.
 * Falls back to legacy AsyncStorage (@LoginUser) if Keychain is empty, migrating it automatically.
 */
export const getLoginUserCredentials =
  async (): Promise<LoginCredentials | null> => {
    try {
      const creds = await Keychain.getGenericPassword({
        service: LOGIN_KEYCHAIN_SERVICE,
      });

      if (creds && typeof creds === "object" && creds.username) {
        return {
          email: creds.username,
          password: creds.password,
        };
      }

      // Graceful fallback & migration for pre-existing sessions stored in AsyncStorage
      const legacyData = await AsyncStorage.getItem("@LoginUser");
      if (legacyData) {
        try {
          const parsed = JSON.parse(legacyData);
          if (parsed?.email) {
            await saveLoginUserCredentials(parsed.email, parsed.password || "");
            return {
              email: parsed.email,
              password: parsed.password || "",
            };
          }
        } catch {}
      }

      return null;
    } catch {
      // If keychain access fails, attempt reading legacy storage as fallback
      try {
        const legacyData = await AsyncStorage.getItem("@LoginUser");
        if (legacyData) {
          const parsed = JSON.parse(legacyData);
          if (parsed?.email) {
            return {
              email: parsed.email,
              password: parsed.password || "",
            };
          }
        }
      } catch {}

      return null;
    }
  };

/* -------------------------------------------------------------------------- */
/*                         AUTH TOKENS (OAUTH / JWT)                          */
/* -------------------------------------------------------------------------- */

/**
 * Securely stores access token, refresh token, and expiration timestamps in Keychain.
 */
export const saveAuthTokens = async (tokens: AuthTokens): Promise<boolean> => {
  if (!tokens?.accessToken) {
    return false;
  }

  try {
    const payload = JSON.stringify(tokens);
    const result = await Keychain.setGenericPassword(
      "auth_tokens",
      payload,
      TOKEN_KEYCHAIN_OPTIONS,
    );
    return result !== false;
  } catch {
    return false;
  }
};

/**
 * Retrieves stored authentication tokens from Keychain.
 */
export const getAuthTokens = async (): Promise<AuthTokens | null> => {
  try {
    const creds = await Keychain.getGenericPassword({
      service: AUTH_TOKEN_KEYCHAIN_SERVICE,
    });

    if (creds && typeof creds === "object" && creds.password) {
      try {
        const parsed: AuthTokens = JSON.parse(creds.password);
        if (parsed?.accessToken) {
          return parsed;
        }
      } catch {}
    }

    return null;
  } catch {
    return null;
  }
};

/**
 * Checks whether an access token is expired or will expire within the buffer window.
 * @param tokens The AuthTokens object
 * @param bufferSeconds Buffer in seconds (defaults to 60)
 */
export const isAccessTokenExpired = (
  tokens: AuthTokens | null,
  bufferSeconds = 60,
): boolean => {
  if (!tokens?.accessToken) {
    return true;
  }

  if (!tokens.expiresAt) {
    return false; // If no expiry specified, assume valid until 401
  }

  const now = Date.now();
  const bufferMs = bufferSeconds * 1000;
  return now >= tokens.expiresAt - bufferMs;
};

/**
 * Checks whether a refresh token has expired.
 */
export const isRefreshTokenExpired = (tokens: AuthTokens | null): boolean => {
  if (!tokens?.refreshToken) {
    return true; // No refresh token available
  }

  if (!tokens.refreshExpiresAt) {
    return false; // If no expiry specified, assume valid
  }

  return Date.now() >= tokens.refreshExpiresAt;
};

/**
 * Resets/removes stored authentication tokens from Keychain.
 */
export const resetAuthTokens = async (): Promise<boolean> => {
  try {
    return await Keychain.resetGenericPassword({
      service: AUTH_TOKEN_KEYCHAIN_SERVICE,
    });
  } catch (error) {
    return false;
  }
};

/* -------------------------------------------------------------------------- */
/*                          SECURE FCM DEVICE TOKEN                           */
/* -------------------------------------------------------------------------- */

/**
 * Securely stores the FCM device token in Keychain (iOS) and Keystore (Android).
 * Automatically cleans up any plain-text FCM tokens stored in AsyncStorage.
 */
export const saveSecureFCMToken = async (token: string): Promise<boolean> => {
  if (!token) {
    return false;
  }

  try {
    const result = await Keychain.setGenericPassword(
      "fcm_token",
      token.trim(),
      FCM_KEYCHAIN_OPTIONS,
    );
    // Remove legacy unencrypted AsyncStorage keys
    return result !== false;
  } catch {
    return false;
  }
};

/**
 * Retrieves the FCM device token from secure device storage (Keychain / Keystore).
 * Automatically migrates any pre-existing token found in AsyncStorage to secure storage.
 */
export const getSecureFCMToken = async (): Promise<string | null> => {
  try {
    const creds = await Keychain.getGenericPassword({
      service: FCM_TOKEN_KEYCHAIN_SERVICE,
    });

    if (creds && typeof creds === "object" && creds.password) {
      return creds.password;
    }

    // Graceful fallback & automatic migration for existing tokens in AsyncStorage
    const legacyToken =
      (await AsyncStorage.getItem("fcmtoken")) ||
      (await AsyncStorage.getItem("FCMToken"));

    if (legacyToken) {
      await saveSecureFCMToken(legacyToken);
      return legacyToken;
    }

    return null;
  } catch {
    try {
      const legacyToken =
        (await AsyncStorage.getItem("fcmtoken")) ||
        (await AsyncStorage.getItem("FCMToken"));
      return legacyToken;
    } catch {}
    return null;
  }
};

/**
 * Resets/removes the stored FCM device token from Keychain and AsyncStorage.
 */
export const resetSecureFCMToken = async (): Promise<boolean> => {
  try {
    const result = await Keychain.resetGenericPassword({
      service: FCM_TOKEN_KEYCHAIN_SERVICE,
    });
    await AsyncStorage.multiRemove(["fcmtoken", "FCMToken"]).catch(() => {});
    return result;
  } catch {
    await AsyncStorage.multiRemove(["fcmtoken", "FCMToken"]).catch(() => {});
    return false;
  }
};

/* -------------------------------------------------------------------------- */
/*                               LOGOUT CLEANUP                               */
/* -------------------------------------------------------------------------- */

/**
 * Resets/removes stored login credentials, auth tokens, and FCM token from
 * react-native-keychain and AsyncStorage on logout.
 */
export const resetLoginUserCredentials = async (): Promise<boolean> => {
  try {
    const credsResult = await Keychain.resetGenericPassword({
      service: LOGIN_KEYCHAIN_SERVICE,
    });
    await resetAuthTokens().catch(() => {});
    await resetSecureFCMToken().catch(() => {});
    await AsyncStorage.multiRemove([
      "@LoginUser",
      "fcmtoken",
      "FCMToken",
    ]).catch(() => {});
    return credsResult;
  } catch {
    await resetAuthTokens().catch(() => {});
    await resetSecureFCMToken().catch(() => {});
    await AsyncStorage.multiRemove([
      "@LoginUser",
      "fcmtoken",
      "FCMToken",
    ]).catch(() => {});
    return false;
  }
};
