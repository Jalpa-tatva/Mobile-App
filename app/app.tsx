/**
 * Welcome to the main entry point of the app.
 * This file bootstraps the entire application.
 */

import "./I18n";
import "./Utils/IgnoreWarnings";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  StatusBar,
  LogBox,
  StyleSheet,
  AppState,
  AppStateStatus,
  BackHandler,
} from "react-native";

// Navigation
import { NavigationContainerRef } from "@react-navigation/native";
import notifee, { EventType } from "@notifee/react-native";
import messaging from "@react-native-firebase/messaging";
import {
  SafeAreaProvider,
  SafeAreaView,
  initialWindowMetrics,
} from "react-native-safe-area-context";
import { enableScreens } from "react-native-screens";
import {
  RootNavigator,
  useNavigationPersistence,
  setRootNavigation,
  useBackButtonHandler,
  canExit,
} from "./Navigation";

// Context & Store
import Provider from "./Context/Store/Store";

// UI & Theme
import FlashMessage from "react-native-flash-message";
import { color } from "./Theme";
import { SecurityWarningModal } from "./Components";

// Utils & Constants
import * as storage from "./Utils/Storage";
import { NAVIGATION_PERSISTENCE_KEY } from "./Constants";
import { content } from "./Utils/String";
import { useRedux } from "./Redux/hooks";
import { chat } from "./Redux/Reducer/ChatReducer";
import { groups as setGroups } from "./Redux/Reducer/GroupsReducer";
import {
  checkAndHandleInitialNotification,
  handleNavigation,
  setPendingNotification,
} from "./Utils/PushnotificationsHelper";
import {
  checkDeviceSecurity,
  DeviceSecurityResult,
} from "./Utils/DeviceSecurity";
import { resetLoginUserCredentials } from "./Utils/Keychain";
import { store, persistor } from "./Redux/Store/store";

// Enable native screen rendering
enableScreens();

// Suppress all log warnings
LogBox.ignoreAllLogs();

function App() {
  const navigationRef = useRef<NavigationContainerRef<any> | null>(null);
  const [isNavigationReady, setIsNavigationReady] = useState(false);
  const [securityResult, setSecurityResult] =
    useState<DeviceSecurityResult | null>(null);
  const [isSecurityCheckComplete, setIsSecurityCheckComplete] = useState(false);
  const [isSecurityModalVisible, setIsSecurityModalVisible] = useState(false);
  const hasAcknowledgedSecurityRisk = useRef(false);

  const isDeviceBlocked =
    !__DEV__ && securityResult !== null && !securityResult.isSecure;

  const { groups } = content;
  const { dispatches } = useRedux([groups.dispatch]);

  const runSecurityCheck = useCallback(async () => {
    try {
      const result = await checkDeviceSecurity();
      setSecurityResult(result);

      if (!result.isSecure) {
        if (!__DEV__) {
          void resetLoginUserCredentials();
          store.dispatch({ type: "RESET_APP" });
          void persistor.purge();
          setIsSecurityModalVisible(true);
        } else if (!hasAcknowledgedSecurityRisk.current) {
          setIsSecurityModalVisible(true);
        }
      }
    } catch {
      if (!__DEV__) {
        setSecurityResult({
          isSecure: false,
          isJailBroken: false,
          hookDetected: false,
          isOnExternalStorage: false,
          canMockLocation: false,
          isDebugged: false,
          adbEnabled: false,
          integrityCheckFailed: true,
          riskLevel: "critical",
          threats: ["Unable to verify device integrity"],
        });
        void resetLoginUserCredentials();
        store.dispatch({ type: "RESET_APP" });
        void persistor.purge();
        setIsSecurityModalVisible(true);
      }
    } finally {
      setIsSecurityCheckComplete(true);
    }
  }, []);

  useEffect(() => {
    void runSecurityCheck();

    const subscription = AppState.addEventListener(
      "change",
      (nextAppState: AppStateStatus) => {
        if (nextAppState === "active") {
          void runSecurityCheck();
        }
      },
    );

    return () => {
      subscription.remove();
    };
  }, [runSecurityCheck]);

  setRootNavigation(navigationRef);
  useBackButtonHandler(navigationRef, canExit);

  const { initialNavigationState, onNavigationStateChange } =
    useNavigationPersistence(storage, NAVIGATION_PERSISTENCE_KEY);

  const onScreenNotification = useCallback(
    (notify: any) => {
      notify?.messageId && dispatches(chat(notify));
    },
    [dispatches],
  );

  // useEffect(() => {
  //   setIsSecurityModalVisible(true) // for testing
  // },[])

  const dispatchGroupsData = useCallback(
    (data: any) => {
      dispatches(setGroups(data));
    },
    [dispatches],
  );

  const silentNotification = useCallback((fromss?: any) => {
    const screen = globalThis.screenName;
    console.log("Received foreground message screen", screen);

    return (
      fromss === screen ||
      (["Activity", "ActivityReaction"].includes(fromss ?? "") &&
        screen === "Activity") ||
      (["Messages", "MessagesReaction"].includes(fromss ?? "") &&
        screen === "MessageDetail")
    );
  }, []);

  const onNavigationReady = useCallback(() => {
    setIsNavigationReady(true);
    if (navigationRef.current) {
      void checkAndHandleInitialNotification(
        navigationRef.current,
        dispatchGroupsData,
      );
    }
  }, [dispatchGroupsData]);

  useEffect(() => {
    const unsubscribeFCM = messaging().onMessage(async (remoteMessage) => {
      const { notification, data } = remoteMessage;
      const fromss = data?.fromss;
      console.log("Received foreground message:", remoteMessage);
      const foreground = silentNotification(fromss);
      console.log("Received foreground message:0", foreground);
      // Only show notification if not silent
      // await notifee.createChannel({
      //   id: "epione",
      //   name: "epione",
      //   importance: AndroidImportance.HIGH,
      // });

      if (fromss && !foreground) {
        console.log("Received foreground message:123", remoteMessage);
        await notifee.displayNotification({
          title: notification?.title || "",
          body: notification?.body || "",
          android: {
            channelId: "epione",
            pressAction: {
              id: "default",
            },
            sound: "default",
            smallIcon: "ic_launcher", // must exist
          },
          ios: {
            sound: "default",
          },
          data: {
            ...data,
          },
        });

        // Ensure channel exists
      } else {
        onScreenNotification(remoteMessage);
      }
    });

    // 2. FCM App Opened from Background Handler
    const unsubscribeOpenedApp = messaging().onNotificationOpenedApp(
      (remoteMessage) => {
        if (navigationRef.current && isNavigationReady) {
          handleNavigation(
            remoteMessage,
            navigationRef.current,
            dispatchGroupsData,
          );
        } else {
          setPendingNotification(remoteMessage);
        }
      },
    );

    // 3. Notifee Foreground Press Handler
    const unsubscribeNotifeeForeground = notifee.onForegroundEvent(
      ({ type, detail }) => {
        if (type === EventType.PRESS && detail.notification) {
          if (__DEV__) {
            console.log(
              "Notification pressed in foreground (Notifee id):",
              detail.notification?.id,
            );
          }
          if (navigationRef.current && isNavigationReady) {
            handleNavigation(
              detail.notification,
              navigationRef.current,
              dispatchGroupsData,
            );
          } else {
            setPendingNotification(detail.notification);
          }
        }
      },
    );

    return () => {
      unsubscribeFCM();
      unsubscribeOpenedApp();
      unsubscribeNotifeeForeground();
    };
  }, [
    isNavigationReady,
    silentNotification,
    onScreenNotification,
    dispatchGroupsData,
  ]);

  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <SafeAreaView
        edges={["top"]}
        style={style.wrapper}
      >
        <StatusBar backgroundColor={color.secondary} barStyle="light-content" />
        <Provider>
          {isSecurityCheckComplete && !isDeviceBlocked && (
            <RootNavigator
              ref={navigationRef}
              initialState={initialNavigationState}
              onStateChange={onNavigationStateChange}
              onReady={onNavigationReady}
            />
          )}
          <FlashMessage position="bottom" autoHide />
          <SecurityWarningModal
            visible={isSecurityModalVisible || isDeviceBlocked}
            threats={securityResult?.threats}
            canBypass={__DEV__}
            onExit={() => {
              BackHandler.exitApp();
            }}
            onAcknowledge={
              __DEV__
                ? () => {
                    hasAcknowledgedSecurityRisk.current = true;
                    setIsSecurityModalVisible(false);
                  }
                : undefined
            }
          />
        </Provider>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

export default App;

const style = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: color.secondary,
  },
});
