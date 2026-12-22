import React, { useEffect } from "react";
import { View, Image, Text } from "react-native";

// import external libraries
import { CommonActions, useRoute } from "@react-navigation/native";

// import custom function & component
import { GROUP_DETAILS, MESSAGE, MODULES, STACK } from "../../../Constants";
import { splashScreenAssets } from "../../../../Assets/images";
import I18n from "i18n-js";
import { NotificationListener } from "@app/Utils/PushnotificationsHelper";
import { resetUserCredential } from "@app/Components/Biometric/Biometric";

// import custom styling & utils
import {
  full,
  splashWrapper,
  bottomContainer,
  splashIconStyle,
  splashBottomStyle,
  logoContainer,
  JustTitle,
} from "./style";
import ShowImage from "@app/Components/FastImage/ShowImage";
import { content } from "@app/Utils/String";
import { useRedux } from "@app/Redux/hooks";
import useAppNavigation from "@app/Navigation/navigation";
import { chat } from "@app/Redux/Reducer/ChatReducer";
import { groups } from "@app/Redux/Reducer/GroupsReducer";
import { tabStatus } from "@app/Redux/Reducer/ActiveTabReducer";
import Foregroundhandler from "@app/Utils/ForegroundHandler";

/**
 *  SplashScreen Component
 */
export const SplashScreen: React.FC = () => {
  const { login_detail, dispatches } = useRedux([
    content?.groups.dispatch,
    content?.groups.loginDetail,
  ]);

  const navigation = useAppNavigation();
  const route: any = useRoute();

  let initial = route?.params?.initial;

  let notification = route?.params?.notification;

  let initial2 = route?.params?.initial2;

  const onScreenNotification = (notify: any) => {
    notify?.data && dispatches(chat(notify));
  };

  const groupsData = (data: any) => {
    data && dispatches(groups(data));
  };

  const checkLoginSession = () => {
    const is_Login = login_detail?.isLogedIn;
    //  safe notification parsing (important for notifee)
    const data =
      notification?.data ||
      notification?.notification?.data ||
      notification?.data?.item;

    if (is_Login) {
      /* ---------------- MESSAGE FLOW ---------------- */
      if (data?.fromss === "Messages" || data?.fromss === "MessagesReaction") {
        setTimeout(() => {
          navigation.navigate(MESSAGE.messageDetail, {
            imageUrl: data?.imageUrl,
            conversationid: data?.uniqueId,
            title: data?.title,
            message_id: data?.messageId,
            emoji_id: data?.emojiId,
            isGroup: data.isGroupMessage,

            profileDetail: {
              country: data?.country,
              title: data?.title,
              email: data?.email,
              description: data?.description,
              mobile_no: data?.mobile_no,
            },
          });
        }, 1500);

        return;
      }
      const navigateToGroupDetails = (notificationData: typeof data) => {
        const fromMap: Record<string, string> = {
          Activities: "Activities",
          issue: "Issues",
          Event: "Events",
        };

        const from =
          fromMap[notificationData?.fromss] ?? notificationData?.fromss;

        navigation.dispatch(
          CommonActions.reset({
            index: 0,
            routes: [
              {
                name: MODULES.GroupDetailsScreen,
                params: {
                  uniqueId: notificationData?.uniqueId,
                  canEditInfo: notificationData?.canEditInfo,
                  privacyType: notificationData?.privacyType,
                  title: notificationData?.title,
                  imageUrl: notificationData?.image200Url,
                  documentsCount: notificationData?.documentsCount,
                  videosCount: notificationData?.videosCount,
                  sensorsCount: notificationData?.sensorsCount,
                  fromss: from,
                  issueTabs:
                    notificationData?.issueTabs === "GROUP_DETAILS.OpenIssue"
                      ? GROUP_DETAILS.OpenIssue
                      : GROUP_DETAILS.ClosedIssue,
                },
              },
            ],
          }),
        );
      };
      /* ---------------- GROUP / ISSUE FLOW ---------------- */
      setTimeout(() => {
        // Navigate to group details for notification flows
        if ((initial || initial2) && data) {
          navigateToGroupDetails(data);
          return;
        }

        // Default app navigation
        navigation.replace(STACK.RootStack);
      }, 1500);
    } else {
      /* ---------------- NOT LOGGED IN ---------------- */
      setTimeout(() => {
        navigation.replace(MODULES.Login);
      }, 1500);
    }
  };

  useEffect(() => {
    checkLoginSession();
  }, []);

  useEffect(() => {
    void resetKeychainDetail();
    NotificationListener(navigation, onScreenNotification, groupsData);
    dispatches(
      tabStatus({
        id: "groups",
        selected: false,
        title: I18n.t("AppDrawer.Home"),
        icon: "home",
      }),
    );

    return () => {};
  }, []);

  const resetKeychainDetail = async () => {
    await resetUserCredential();
  };

  return (
    <View testID="SplashScreen" style={full}>
      <Foregroundhandler />
      <View style={splashWrapper}>
        <View style={logoContainer}>
          <ShowImage
            imageStyle={splashIconStyle}
            source={splashScreenAssets.splashIconEpiOne}
            resizeMode="contain"
          />
        </View>

        <View>
          <Text style={JustTitle}>{I18n.t("AppDrawer.appName")}</Text>
        </View>
      </View>

      <View style={bottomContainer}>
        <Image
          source={splashScreenAssets.splashBottomImage}
          style={splashBottomStyle}
          resizeMode="contain"
        />
      </View>
    </View>
  );
};
