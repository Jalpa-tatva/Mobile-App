import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  View,
  TouchableOpacity,
  Text,
  BackHandler,
  Keyboard,
} from "react-native";

// import external libraries
import I18n from "i18n-js";
import Snackbar from "react-native-snackbar";

// import custom function
import { Loader, EmptyView, LoadMore } from "@app/Components/index";
import { getActivityList, postActivityEmoji } from "@app/Services/Api/Groups";
import { ActivitiesItem } from "./ActivitiesItem";

// import custom styling & utils
import { Full, Body, styles } from "./styles";
import { color, fontSize } from "@app/Theme/index";
import moment from "moment";
import { getDeviceTimeZone, showErrorMessage } from "@app/Utils/CommonFunction";
import { useRedux } from "@app/Redux/hooks";
import { content } from "@app/Utils/String";
import { useFocusEffect, useRoute } from "@react-navigation/native";
import useAppNavigation from "@app/Navigation/navigation";
import { GROUP_DETAILS } from "@app/Constants";
import BottomSheet, {
  BottomSheetModal,
  BottomSheetView,
} from "@gorhom/bottom-sheet";
import { translate } from "@app/I18n";
import ReactMessages from "./ReactMessages/ReactMessages";
import { KeyboardAwareFlatList } from "react-native-keyboard-aware-scroll-view";

/**
 *  Activities Props
 */
export interface ActivitiesProps {
  relativeText: string;
  imageUrl: string;
  user: string;
  messageText: string;
  originalImageUrl: string;
  relativeDate?: string;
  uniqueId?: string;
  id?: string;
  commentCount?: string;
  reactions?: any;
  profile?: any;
}

/**
 * ActivitiesScreen component
 */
export const ActivitiesScreen: React.FC<{
  reload?: boolean;
  setReload: any;
}> = ({ reload, setReload }) => {
  const route = useRoute<any>();
  const [isReply, setReply] = useState(false);
  const [emojiUser, setEmojiUser] = useState([]);
  const { groups } = content;
  const { group_detail, map_detail, chat_detail, login_detail } = useRedux([
    groups.groupsDetail,
    groups.chatDetail,
    groups.mapDetail,
    groups.loginDetail,
  ]);
  const uniqueId =
    route?.params?.isType == "maps"
      ? map_detail?.uniqueId
      : group_detail.uniqueId;

  const [activityList, setActivityList] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [isMoreLoader, setMoreLoader] = useState(false);
  const [isLoader, setIsLoader] = useState(false);
  const [endReach, setEndReach] = useState(false);
  const [endReachedMomentum, setEndReachedMomentum] = useState(true);
  const [totalRecords, setTotalRecords] = useState(0);
  const navigation = useAppNavigation();
  const [visible, setVisible] = useState(false);
  const [openUserList, setOpenUserList] = useState(false);
  const [commentId, setCommentId] = useState("0");
  const bottomSheetRef = useRef<BottomSheetModal>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeProfile, setActiveProfile] = useState<any>();
  const [indexEmoji, setIndexEmoji] = useState(-1);

  const snapPoints = useMemo(
    () => [
      fontSize(50) +
        fontSize(
          activeProfile?.usersCount > 1
            ? activeProfile?.usersCount * 110
            : activeProfile?.usersCount * 120,
        ),
    ],
    [activeProfile?.usersCount],
  );

  const handleSheetChange = useCallback((index) => {
    console.log("handleSheetChange", index);
  }, []);

  useEffect(() => {
    onRefresh();
    const focus = navigation.addListener("focus", () => {
      globalThis.screenName = "Activity";
      const backHandler = BackHandler.addEventListener(
        "hardwareBackPress",
        backAction,
      );

      return () => backHandler.remove();
    });

    return focus;
  }, []);
  const backAction = () => {
    navigation.goBack();
    return true;
  };

  const showUsers = (react: any) => {
    const userImage =
      typeof react?.profileImageUrl === "string"
        ? react.profileImageUrl
        : login_detail?.userImageUrl ?? "";
    let parsedReactions: any = {};
    if (activeProfile?.emojiUser) {
      try {
        parsedReactions =
          typeof activeProfile.emojiUser === "string"
            ? JSON.parse(activeProfile.emojiUser)
            : activeProfile.emojiUser;
      } catch {
        parsedReactions = {};
      }
    }

   void reactMessage(
      react?.emoji?.id,
      commentId,
      activeProfile?.profile,
      login_detail?.user_name,
      userImage,
      parsedReactions,
    );
    setOpenUserList(false);
  };

  useEffect(() => {
    if (reload) {
      onRefresh();
      setReload(false);
    }
  }, [reload]);

  useFocusEffect(
    useCallback(() => { // NOSONAR
      //  don't run if reload is true
      if (reload) return;

      //  run only if messageId exists
      if (!chat_detail?.messageId) return;

      //  safety
      if (!chat_detail?.data || !chat_detail?.notification) return;

      let cloneData: any = activityList;
      let notifyData = chat_detail?.data;
      let fromss = notifyData?.fromss;

      if (!fromss) return;

      let message = chat_detail?.notification?.body;
      let title = chat_detail?.notification?.title;

      const username = title?.split(" has posted")[0] || "";
      const messageTxt = `${username} @${notifyData?.title}: ${message}`;

      if (fromss === "Activity") {
        const idToMatch = notifyData?.replyParentId;

        if (!idToMatch) return;

        if (idToMatch == 0) {
          onActivityRefresh();
          return;
        }

        let updatedList = [...cloneData];

        const index = updatedList.findIndex(
          (item) => String(item.id) === String(idToMatch),
        );

        if (index !== -1) {
          const updatedItem = { ...updatedList[index] };

          const currentCount = Number.parseInt(
            updatedItem.commentCount || "0",
            10,
          );
          updatedItem.commentCount = String(currentCount + 1);

          updatedList[index] = updatedItem;

          const [item] = updatedList.splice(index, 1);
          updatedList.unshift(item);
        } else {
          const exists = updatedList.some(
            (item) => String(item.id) === String(idToMatch),
          );

          if (!exists && idToMatch == "0") {
            const newMsg = {
              recordNumber: Math.floor(Math.random() * 20),
              recordName: "message",
              id: idToMatch,
              subject: "Individual message",
              messageText: messageTxt,
              user: username,
              relativeText: "moment ago",
              profile: notifyData?.title,
              uniqueId: notifyData?.uniqueId,
              imageUrl: notifyData?.imageUrl,
              relativeDate: Date.now().toString(),
            };

            updatedList.unshift(newMsg);
          }
        }

        setActivityList(updatedList);
      } else if (fromss === "ActivityReaction") {
        const {
          messageId = "",
          emojiId = 1,
          username: userName = "Guest",
          imageUrl: image = "",
        } = notifyData || {};
        console.log("NOTIFYData", notifyData, activityList[0]);

        if (!messageId) return;

        const selectedEmojiId = emojiId.toString();

        let messageObj: any = cloneData.find(
          (item: any) => item?.id === messageId,
        );

        if (!messageObj) return;

        let reactions =
          messageObj?.reactions &&
          Object.keys(messageObj?.reactions)?.length > 0
            ? JSON.parse(messageObj.reactions)
            : {};

        const userCurrentReaction = Object.keys(reactions).find((key) =>
          reactions[key]?.users?.some((user) => user.name === userName),
        );

        if (userCurrentReaction) {
          if (userCurrentReaction === selectedEmojiId) {
            reactions[selectedEmojiId].users = reactions[
              selectedEmojiId
            ].users.filter((u) => u.name !== userName);

            reactions[selectedEmojiId].count -= 1;

            if (reactions[selectedEmojiId].count === 0) {
              delete reactions[selectedEmojiId];
            }
          } else {
            if (reactions[userCurrentReaction]) {
              reactions[userCurrentReaction].users = reactions[
                userCurrentReaction
              ].users.filter((u) => u.name !== userName);

              reactions[userCurrentReaction].count -= 1;

              if (reactions[userCurrentReaction].count === 0) {
                delete reactions[userCurrentReaction];
              }
            }

            if (reactions[selectedEmojiId]) {
              reactions[selectedEmojiId].count += 1;
              reactions[selectedEmojiId].users.push({
                name: userName,
                profileImageUrl: image,
                enteredTime: moment().format("YYYY-MM-DD HH:mm:ss.SSS"),
              });
            } else {
              reactions[selectedEmojiId] = {
                count: 1,
                users: [
                  {
                    name: userName,
                    profileImageUrl: image,
                    enteredTime: moment().format("YYYY-MM-DD HH:mm:ss.SSS"),
                  },
                ],
              };
            }
          }
        } else {
          if (reactions[selectedEmojiId]) { // NOSONAR
            reactions[selectedEmojiId].count += 1;
            reactions[selectedEmojiId].users.push({
              name: userName,
              profileImageUrl: image,
              enteredTime: moment().format("YYYY-MM-DD HH:mm:ss.SSS"),
            });
          } else {
            reactions[selectedEmojiId] = {
              count: 1,
              users: [
                {
                  name: userName,
                  profileImageUrl: image,
                  enteredTime: moment().format("YYYY-MM-DD HH:mm:ss.SSS"),
                },
              ],
            };
          }
        }

        const updatedData: any = activityList.map((item: any) => {
          if (item.id === messageId) {
            return { ...item, reactions: JSON.stringify(reactions) };
          }
          return item;
        });

        setActivityList(updatedData);
      }
    }, [chat_detail?.messageId, reload]),
  );

  const reactMessage = async (
    emoji: string,
    id: string,
    profile: string,
    userName: string,
    image: string,
    reactions: any = {},
  ) => { // NOSONAR
    const selectedEmojiId = emoji?.toString() ?? "";
    const safeImage = typeof image === "string" ? image : "";

    // Check if reactions is a string (e.g., from server response), parse it first
    if (typeof reactions === "string") {
      try {
        reactions = JSON.parse(reactions);
      } catch {
        reactions = {}; // Fallback to empty object if parsing fails
      }
    }

    // Initialize reactions object if it's not an object or if it's an empty array
    if (
      !reactions ||
      typeof reactions !== "object" ||
      Array.isArray(reactions)
    ) {
      reactions = {};
    }

    // Check if the user has already reacted
    const userCurrentReaction = Object.keys(reactions).find((key) =>
      reactions[key]?.users?.some((user) => user.name === userName),
    );

    if (userCurrentReaction) {
      // User has reacted with an emoji before
      if (userCurrentReaction === selectedEmojiId) {
        // User is reacting with the same emoji again, remove the reaction
        if (reactions[selectedEmojiId]) {
          reactions[selectedEmojiId].users = reactions[
            selectedEmojiId
          ].users.filter((u) => u.name !== userName);
          reactions[selectedEmojiId].count -= 1;
          if (reactions[selectedEmojiId]?.users?.length === 0) {
            delete reactions[selectedEmojiId];
          }
        }
      } else {
        // Remove user from the previous emoji
        if (reactions[userCurrentReaction]) {
          reactions[userCurrentReaction].users = reactions[
            userCurrentReaction
          ].users.filter((u) => u.name !== userName);
          reactions[userCurrentReaction].count -= 1;
          if (reactions[userCurrentReaction]?.users?.length === 0) {
            delete reactions[userCurrentReaction];
          }
        }

        // Add user to the new emoji
        if (reactions[selectedEmojiId]) {
          reactions[selectedEmojiId].count += 1;
          reactions[selectedEmojiId].users.push({
            name: userName,
            profileImageUrl: safeImage,
            enteredTime: moment().format("YYYY-MM-DD HH:mm:ss.SSS"),
          });
        } else {
          // If emoji doesn't exist, create a new entry
          reactions[selectedEmojiId] = {
            count: 1,
            users: [
              {
                name: userName,
                profileImageUrl: safeImage,
                enteredTime: moment().format("YYYY-MM-DD HH:mm:ss.SSS"),
              },
            ],
          };
        }
      }
    } else {
      // User hasn't reacted before, add the reaction
      if (reactions[selectedEmojiId]) { // NOSONAR
        // If emoji already exists, increment the count and add user
        reactions[selectedEmojiId].count += 1;
        reactions[selectedEmojiId].users.push({
          name: userName,
          profileImageUrl: safeImage,
          enteredTime: moment().format("YYYY-MM-DD HH:mm:ss.SSS"),
        });
      } else {
        // If emoji doesn't exist, create a new entry
        reactions[selectedEmojiId] = {
          count: 1,
          users: [
            {
              name: userName,
              profileImageUrl: safeImage,
              enteredTime: moment().format("YYYY-MM-DD HH:mm:ss.SSS"),
            },
          ],
        };
      }
    }

    try {
      setIsLoading(true);

      // Send the request to the server
      const res = await postActivityEmoji(
        id,
        emoji,
        userCurrentReaction === selectedEmojiId,
        profile,
      );
      console.log("eresponse of messageReact", res);

      if (res?.data?.[0]?.objectList?.length > 0) {
        const updatedData: any = activityList.map((item: any) => {
          if (item.id === id) {
            return { ...item, reactions: JSON.stringify(reactions) };
          }
          return item;
        });
        setIsLoading(false);
        setVisible(false);
        setActivityList(updatedData);
      } else {
        showErrorMessage("Unexpected server response");
        setIsLoading(false);
      }
    } catch {
      setIsLoading(false);
      showErrorMessage("Error sending reaction to server:");
    }
  };

  const activityApiCallNotification = () => {
    getActivityList(1, uniqueId)
      .then((res) => {
        setIsLoader(false);

        const apiList = res?.data?.[0]?.objectList || [];

        if (apiList.length > 0) {
          const firstItem = apiList[0]; //  only 0 index item

          setActivityList((prevList) => {
            // avoid duplicate
            const exists = prevList.some(
              (item) => String(item.id) === String(firstItem.id),
            );

            if (exists) {
              return prevList; // already present → do nothing
            }

            //  add only first item at top
            return [firstItem, ...prevList];
          });
        }
      })
      .catch((err) => {
        setIsLoader(false);

        Snackbar.show({
          text: I18n.t("EmptyView.somethingWentWrong"),
          duration: Snackbar.LENGTH_LONG,
          backgroundColor: color.palette.lightGreen,
          textColor: color.palette.white,
          numberOfLines: 5,
        });
      });
  };

  const activityApiCall = () => {
    setReload(false);
    setActivityList([]);
    setIsLoader(true);
    getActivityList(1, uniqueId)
      .then((res) => {
        setIsLoader(false);

        if (res.data && res.data.length > 0) {
          if (res.data[0].objectList && res.data[0].objectList.length > 0) {
            setTotalRecords(res.data[0].status.total);
            setActivityList(res.data[0].objectList);
          } else {
            setActivityList([]);
          }
        } else {
          setActivityList([]);
        }
      })
      .catch((err) => {
        setIsLoader(false);
        setActivityList([]);
        Snackbar.show({
          text: I18n.t("EmptyView.somethingWentWrong"),
          duration: Snackbar.LENGTH_LONG,
          backgroundColor: color.palette.lightGreen,
          textColor: color.palette.white,
          numberOfLines: 5,
        });
      });
  };

  const loadMoreData = (page: number) => {
    setMoreLoader(true);
    setEndReach(false);
    getActivityList(page, uniqueId)
      .then((res) => {
        if (res.data && res.data.length > 0) {
          if (res.data[0].objectList && res.data[0].objectList.length > 0) {
            let groupObjectList = res.data[0].objectList;
            setActivityList(
              page === 1
                ? groupObjectList
                : [...activityList, ...groupObjectList],
            );
            setMoreLoader(false);
          } else {
            setMoreLoader(false);
            setEndReach(true);
          }
        } else {
          setMoreLoader(false);
          setEndReach(true);
        }
      })
      .catch((err) => {
        setIsLoader(false);
      });
  };

  const loadMorePage = () => {
    if (!endReachedMomentum && totalRecords > activityList.length) {
      const pageData = page + 1;
      setPage(pageData);
      setMoreLoader(true);
      setEndReach(false);
      loadMoreData(pageData);
      setEndReachedMomentum(true);
    }
  };

  const onActivityRefresh = () => {
    setOpenUserList(false);
    setCommentId("0");
    setPage(1);
    setTotalRecords(0);
    setEndReach(false);
    setMoreLoader(false);
    setEndReachedMomentum(false);
    activityApiCallNotification();
  };

  const onRefresh = () => {
    setOpenUserList(false);
    setCommentId("0");
    setPage(1);
    setTotalRecords(0);
    setActivityList([]);
    setEndReach(false);
    setMoreLoader(false);
    setEndReachedMomentum(false);
    activityApiCall();
  };

  const navigateToComment = useCallback(
    (id: string) => {
      navigation.push(GROUP_DETAILS.Comment, {
        id: id,
        reload: reload, 
        setReload: setReload,
      });
    },
    [navigation],
  );

  const renderRaw = (item: ActivitiesProps) => {
    const pattern = new RegExp(String.raw`${item?.profile}:\s*(.*)$`);

    const match = pattern.exec(item?.messageText ?? "");
    const result = match?.[1]?.trim() ?? "";

    const startDate =
      moment(Number(item?.relativeDate)).format("ddd DD MMM YYYY, hh:mm A") +
      " " +
      getDeviceTimeZone();

    return (
      <ActivitiesItem
        publishText={item.relativeText}
        publishedByImageUrl={item.imageUrl}
        subject={result}
        setOpenUserList={setOpenUserList}
        publishedBy={item.user}
        startDate={startDate}
        userId={item.uniqueId}
        replyParentId={item.id}
        commentCount={item?.commentCount}
        onPress={() => navigateToComment(item?.id ?? "")}
        updateList={activityApiCall}
        setVisible={setVisible}
        visible={visible}
        id={item?.id}
        setCommentId={setCommentId}
        commentId={commentId}
        emojiUser={item?.reactions}
        onSelectionUser={onSelectionUser}
        reactMessage={reactMessage}
        isLoading={isLoading}
        setIsLoading={setIsLoading}
        setReply={setReply}
        removeAction={removeAction}
        isReply={isReply}
      />
    );
  };

  const onSelectionUser = useCallback(
    (props: {
      users: [];
      profile: string;
      emojiUser: any;
      profileImage: string;
    }) => {
      setActiveProfile({
        profile: props.profile,
        emojiUser: props?.emojiUser,
        profileImage: props?.profileImage,
        usersCount: Number(props?.users?.length),
      });

      setEmojiUser(props?.users);
      setIndexEmoji(1);
      setVisible(false);
      setReply(false);
      setOpenUserList(true);
      bottomSheetRef?.current?.expand();
    },
    [],
  );

  const removeAction = () => {
    setVisible(false);
    setOpenUserList(false);
    setReply(false);
    Keyboard.dismiss();
  };

  const listFooterComponent = () => {
    return isMoreLoader ? <LoadMore animating={isMoreLoader} /> : null;
  };

  return (
    <View testID="ActivitiesScreen" style={Full}>
      <View style={{ ...Body, ...styles.margeTop }}>
        {isLoader ? <Loader /> : null}
        {!isLoader && activityList.length == 0 ? (
          <EmptyView
            title={I18n.t("EmptyView.EmptyActivities")}
            onPressRefresh={() => onRefresh()}
          />
        ) : (
          <KeyboardAwareFlatList
            data={activityList}
            renderItem={({ item, index }) => renderRaw(item)}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            enableAutomaticScroll={true}
            enableOnAndroid={true}
            viewIsInsideTabBar={true}
            extraScrollHeight={80}
            extraHeight={80}
            keyboardOpeningTime={0}
            keyboardShouldPersistTaps="handled"
            onEndReachedThreshold={0.1}
            onEndReached={() => (!endReach ? loadMorePage() : null)}
            onMomentumScrollBegin={() => setEndReachedMomentum(false)}
            ListFooterComponent={listFooterComponent}
          />
        )}
      </View>

      {emojiUser && emojiUser?.length > 0 && openUserList && (
        <BottomSheet
          ref={bottomSheetRef}
          index={indexEmoji}
          snapPoints={snapPoints}
          onChange={handleSheetChange}
          enablePanDownToClose={true}
          backgroundStyle={styles.sheetContainer}
        >
          <BottomSheetView style={styles.fullFlex}>
            <View style={styles.sheetHeader}>
              <Text style={styles.closeLabel}>
                {translate("common.all")} {emojiUser?.length}
              </Text>
            </View>
            <View style={styles.fullFlex}>
              <ReactMessages
                data={emojiUser}
                loginUser={login_detail.user_name}
                commentId={commentId}
                reactMessage={(react: any) => showUsers(react)}
              />
            </View>
            <TouchableOpacity
              style={styles.closeContainer}
              onPress={() => bottomSheetRef.current?.close()}
            >
              <Text style={styles.closeLabel}>{translate("common.close")}</Text>
            </TouchableOpacity>
          </BottomSheetView>
        </BottomSheet>
      )}
    </View>
  );
};
