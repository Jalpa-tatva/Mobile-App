import messaging from "@react-native-firebase/messaging";
import notifee, { AndroidImportance, EventType } from "@notifee/react-native";
import { CommonActions } from "@react-navigation/native";
import { GROUP_DETAILS, MESSAGE, MODULES, ROLLUP, TABS } from "@app/Constants";
import moment from "moment";
import {
  checkNotifications,
  requestNotifications,
} from "react-native-permissions";
import appJson from "../../app.json";
import { Platform } from "react-native";
import { getSecureFCMToken, saveSecureFCMToken } from "./Keychain";

export const NOTIFICATION_CHANNEL_ID = appJson?.name
  ? appJson.name.toLowerCase()
  : "charlottesvilleconnected";

/* -------------------------------------------------------------------------- */
/*                             PERMISSION + TOKEN                             */
/* -------------------------------------------------------------------------- */
export let isRequestingNotificationPermission: boolean = false; //nosonar

const requestAndroidPostNotifications = async (): Promise<boolean> => {
  if (Platform.OS !== "android" || Platform.Version < 33) {
    return true;
  }

  const { status } = await checkNotifications();
  if (status === "granted") {
    return true;
  }
  if (status === "blocked") {
    return false;
  }

  const { status: newStatus } = await requestNotifications([]);
  return newStatus === "granted";
};

export const requestUserPermission = async () => {
  if (isRequestingNotificationPermission) {
    return;
  }

  isRequestingNotificationPermission = true;
  try {
    if (Platform.OS === "android") {
      const { status } = await checkNotifications();
      console.log("Notification permission status:", status);
      if (status === "granted") {
        await getFCMToken();
        return;
      }
      if (status === "blocked") {
        return;
      }

      const granted = await requestAndroidPostNotifications();
      if (granted) {
        await getFCMToken();
      }
      return;
    }

    const authStatus = await messaging().requestPermission();
    const enabled =
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL;

    if (enabled) {
      console.log("Authorization Status", authStatus);
      await getFCMToken();
    } else {
      console.log("error to register");
    }
  } finally {
    isRequestingNotificationPermission = false;
  }
};

export const getFCMToken = async (): Promise<string | null> => {
  const fcmtoken = await getSecureFCMToken().catch(() => null);
  console.log("old token", fcmtoken);

  if (fcmtoken) {
    return fcmtoken;
  }

  try {
    await messaging().registerDeviceForRemoteMessages();

    const token = await messaging().getToken();
    console.log("new token", token);

    if (token) {
      await saveSecureFCMToken(token);
      return token;
    }
  } catch (error) {
    console.log("FCM TOKEN ERROR", error);
  }

  return null;
};

/* -------------------------------------------------------------------------- */
/*                      DEDUPLICATION & PENDING QUEUE                         */
/* -------------------------------------------------------------------------- */

let lastHandledNotificationId: string | null = null;
let lastHandledTimestamp: number = 0;
let pendingNotificationPayload: any = null;

export const isDuplicateNotification = (notification: any): boolean => {
  if (!notification) return false;
  const data =
    notification.data ||
    notification.notification?.data ||
    notification.detail?.notification?.data ||
    notification;

  const id =
    data?.messageId ||
    data?.uniqueId ||
    data?.id ||
    notification?.id ||
    `${data?.fromss}_${data?.title}_${data?.body}`;

  const now = Date.now();
  if (lastHandledNotificationId === id && now - lastHandledTimestamp < 2500) {
    console.log("Suppressing duplicate notification trigger for:", id);
    return true;
  }

  lastHandledNotificationId = id;
  lastHandledTimestamp = now;
  return false;
};

export const setPendingNotification = (notification: any) => {
  if (notification) {
    if (__DEV__) {
      console.log("Queued pending notification");
    }
    pendingNotificationPayload = notification;
  }
};

export const hasPendingNotification = (): boolean => {
  return pendingNotificationPayload !== null;
};

export const processPendingNotification = (
  navigation: any,
  groupsData?: any,
) => {
  if (pendingNotificationPayload) {
    if (__DEV__) {
      console.log(
        "Processing pending notification payload after navigation ready",
      );
    }
    const payload = pendingNotificationPayload;
    pendingNotificationPayload = null;
    handleNavigation(payload, navigation, groupsData);
  }
};

/* -------------------------------------------------------------------------- */
/*                         CENTRAL NAVIGATION LOGIC                           */
/* -------------------------------------------------------------------------- */

export const handleNavigation = (
  notification: any,
  navigation: any,
  groupsData?: any,
) => {
  console.log("handleNavigation", notification);

  const data = notification?.data || notification?.notification?.data;

  if (!data) return;
  const fromMap: Record<string, string> = {
    Activities: "Activities",
    issue: "Issues",
    Event: "Events",
  };

  const from = fromMap[data.fromss] ?? data.fromss;

  let issue = data?.issue ? JSON.parse(data.issue) : "";
  let event = data?.event ? JSON.parse(data.event) : "";

  /* ---------------- EVENT NAVIGATION ---------------- */

  if (event && notification?.title?.includes("edited an event")) {
    event.startDateHead = moment(
      event.startDate.toString().slice(0, -3) * 1000,
    ).format("MMM/DD/YYYY/dddd/HH:mm a");

    navigation.navigate(TABS.Rollup, {
      screen: ROLLUP.Upcoming,
      params: { screen: MODULES.RollUpDetailsScreen },
    });

    setTimeout(() => {
      navigation.navigate(MODULES.RollUpDetailsScreen, {
        eventId: event.id,
        item: event,
        From: ROLLUP.Upcoming,
      });
    }, 1500);

    return;
  }

  /* ---------------- MESSAGE NAVIGATION ---------------- */

  if (data.fromss === "Messages" || data.fromss === "MessagesReaction") {
    navigation.navigate(MESSAGE.messageDetail, {
      imageUrl: data.imageUrl,
      conversationid: data.uniqueId,
      title: data.title,
      message_id: data.messageId,
      emoji_id: data.emojiId,
      isGroup: data.isGroupMessage,
      profileDetail: {
        country: data.country,
        title: data.title,
        email: data.email,
        description: data.description,
        mobile_no: data.mobile_no,
      },
    });
    return;
  }

  /* ---------------- ISSUE NAVIGATION ---------------- */

  if (issue && notification?.title?.includes("edited an issue")) {
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [
          {
            name: MODULES.GroupDetailsScreen,
            params: {
              uniqueId: data.uniqueId,
              fromss: from,
              issueTabs:
                data.issueTabs === "GROUP_DETAILS.OpenIssue"
                  ? GROUP_DETAILS.OpenIssue
                  : GROUP_DETAILS.ClosedIssue,
            },
          },
        ],
      }),
    );

    setTimeout(() => {
      navigation.navigate(MODULES.IssueDetailScreen, {
        item: issue,
        uniqueId: data.uniqueId,
      });
    }, 1500);

    return;
  }

  /* ---------------- DEFAULT GROUP NAVIGATION ---------------- */

  groupsData?.({
    uniqueId: data.uniqueId,
    fromss: from,
    title: data?.title,
  });

  navigation.dispatch(
    CommonActions.reset({
      index: 0,
      routes: [
        {
          name: MODULES.GroupDetailsScreen,
          params: {
            uniqueId: data.uniqueId,
            fromss: from,
          },
        },
      ],
    }),
  );
};

/* -------------------------------------------------------------------------- */
/*                   COLD LAUNCH (KILLED STATE) CHECK                          */
/* -------------------------------------------------------------------------- */

export const checkAndHandleInitialNotification = async (
  navigation: any,
  groupsData?: any,
) => {
  if (!navigation) return;

  if (hasPendingNotification()) {
    console.log("Processing queued pending notification on startup...");
    processPendingNotification(navigation, groupsData);
    return;
  }

  try {
    const fcmInitial = await messaging().getInitialNotification();
    if (fcmInitial) {
      if (__DEV__) {
        console.log(
          "App launched from Killed State via FCM getInitialNotification",
        );
      }
      handleNavigation(fcmInitial, navigation, groupsData);
      return;
    }
  } catch (error) {
    if (__DEV__) {
      console.log("Error checking FCM getInitialNotification:", error);
    }
  }

  try {
    const notifeeInitial = await notifee.getInitialNotification();
    if (notifeeInitial?.notification) {
      if (__DEV__) {
        console.log(
          "App launched from Killed State via Notifee getInitialNotification",
        );
      }
      handleNavigation(notifeeInitial.notification, navigation, groupsData);
    }
  } catch (error) {
    if (__DEV__) {
      console.log("Error checking Notifee getInitialNotification:", error);
    }
  }
};

/* -------------------------------------------------------------------------- */
/*                            LISTENERS SETUP                                 */
/* -------------------------------------------------------------------------- */

/**
 * Extracts a displayable string from a notification field without default object stringification.
 */
const toNotificationText = (
  primary?: string,
  fallback?: string | object,
): string => {
  if (typeof primary === "string" && primary) {
    return primary;
  }
  if (typeof fallback === "string") {
    return fallback;
  }
  return fallback ? JSON.stringify(fallback) : "";
};

export const onMessageListener = () => {
  return messaging().onMessage(async (remoteMessage) => {
    const { notification, data } = remoteMessage;

    await notifee.createChannel({
      id: NOTIFICATION_CHANNEL_ID,
      name: NOTIFICATION_CHANNEL_ID,
      importance: AndroidImportance.HIGH,
    });

    await notifee.displayNotification({
      title: toNotificationText(notification?.title, data?.title),
      body: toNotificationText(notification?.body, data?.body),
      android: {
        channelId: NOTIFICATION_CHANNEL_ID,
        pressAction: { id: "default" },
        smallIcon: "ic_launcher",
      },
      ios: {
        sound: "default",
      },
      data: data || {},
    });
  });
};

export const NotificationListener = (
  navigation: any,
  onNotify?: any,
  groupsData?: any,
) => {
  if (navigation) {
    void checkAndHandleInitialNotification(navigation, groupsData);
  }

  notifee.onForegroundEvent(({ type, detail }) => {
    if (type === EventType.PRESS && detail.notification) {
      if (__DEV__) {
        console.log(
          "notifee.onForegroundEvent PRESS (id):",
          detail.notification?.id,
        );
      }
      handleNavigation(detail.notification, navigation, groupsData);
    }
  });

  messaging().onTokenRefresh(async (newToken) => {
    if (newToken) {
      await saveSecureFCMToken(newToken);
    }
  });

  messaging().onNotificationOpenedApp((remoteMessage) => {
    if (__DEV__) {
      console.log(
        "messaging().onNotificationOpenedApp (id):",
        remoteMessage?.messageId,
      );
    }
    handleNavigation(remoteMessage, navigation, groupsData);
  });
};
