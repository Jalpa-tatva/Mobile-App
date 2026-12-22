import React, { useCallback, useEffect, useState } from "react";
import { View, FlatList, RefreshControl, BackHandler } from "react-native";

// import external libraries
import I18n from "i18n-js";
import Snackbar from "react-native-snackbar";
import moment from "moment";
import { useFocusEffect, useRoute } from "@react-navigation/native";

// import custom function
import { Loader, EmptyView, LoadMore, Header } from "@app/Components/index";
import { getActivityList } from "@app/Services/Api/Groups";
import { CommentItem } from "./CommentItem";
import { useRedux } from "@app/Redux/hooks";
import useAppNavigation from "@app/Navigation/navigation";
import { translate } from "@app/I18n";
import { GROUP_DETAILS } from "@app/Constants";

// import custom styling & utils
import { Full, Body, styles } from "../styles";
import { color } from "@app/Theme/index";
import commonStyle from "@app/Theme/commonStyle";
import { getDeviceTimeZone } from "@app/Utils/CommonFunction";
import { content } from "@app/Utils/String";
import { chat } from "@app/Redux/Reducer/ChatReducer";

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
  commentCount?: string;
  id?: string;
}

/**
 * ActivitiesScreen component
 */
export const Comment: React.FC<{
  reload?: boolean;
  setReload?: any;
}> = ({ reload, setReload }) => {
  const route = useRoute<any>();
  const navigation = useAppNavigation();
  const { groups } = content;
  const { group_detail, map_detail, chat_detail, dispatches } = useRedux([
    groups.groupsDetail,
    groups.chatDetail,
    groups.mapDetail,
    groups.dispatch,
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
  const [refreshing] = useState(false);
  const [endReachedMomentum, setEndReachedMomentum] = useState(true);
  const [totalRecords, setTotalRecords] = useState(0);

  useEffect(() => {
    activityApiCall();
  }, []);

  useFocusEffect(
    useCallback(() => {// NOSONAR
      //  don't run if reload is true
      if (route?.params?.reload) return;

      //  run only if messageId exists
      if (!chat_detail?.messageId) return;

      //  safety
      if (!chat_detail?.data || !chat_detail?.notification) return;

      console.log("chat_detail ======>", chat_detail);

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
          activityApiCallNotification();
          return;
        }

        let updatedList = [...cloneData];

        const index = updatedList.findIndex(
          (item) => String(item.id) === String(idToMatch),
        );

        if (index !== -1) {
          const updatedItem = { ...updatedList[index] };
          console.log("updatedItem record", updatedItem);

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
          console.log("exists record", exists);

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
          if (reactions[selectedEmojiId]) {// NOSONAR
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
    }, [chat_detail?.messageId, route?.params?.reload]),
  );
  useEffect(() => {
    if (route?.params?.reload) {
      onRefresh();
      route?.params?.setReload(false);
    }
  }, [route?.params?.reload]);

  const listFooterComponent = () => {
    return isMoreLoader ? <LoadMore animating={isMoreLoader} /> : null;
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
  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        dispatches(chat({}));
        navigation.goBack();
        return true;
      };

      const subscription = BackHandler.addEventListener(
        "hardwareBackPress",
        onBackPress,
      );

      return () => {
        // runs on blur
        dispatches(chat({}));
        subscription.remove();
      };
    }, [navigation]),
  );
  const activityApiCall = () => {
    route?.params?.setReload(false);
    setActivityList([]);
    setIsLoader(true);
    getActivityList(1, uniqueId, route?.params?.id, true)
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

  const onRefresh = () => {
    setPage(1);
    setTotalRecords(0);
    setActivityList([]);
    setEndReach(false);
    setMoreLoader(false);
    setEndReachedMomentum(false);
    activityApiCall();
  };

  // const removeItem = (id: string) => {
  //   const updateList = activityList?.filter(
  //     (activity: any) => activity.id != id,
  //   );
  //   setActivityList(updateList);
  // };

  const navigateToComment = useCallback(
    (id: string) => {
      navigation.push(GROUP_DETAILS.Comment, {
        id: id,
        reload: route?.params?.reload,
        setReload: route?.params?.setReload,
      });
    },
    [navigation],
  );

  const renderRaw = (item: ActivitiesProps) => {
    let msg = "";

    if (item?.messageText?.includes(":")) {
      msg = item.messageText
        .substring(item.messageText.indexOf(":") + 1)
        .trim();
    }

    const startDate =
      moment(Number(item?.relativeDate)).format("ddd DD MMM YYYY, hh:mm A") +
      " " +
      getDeviceTimeZone();

    return (
      <CommentItem
        publishText={item.relativeText}
        publishedByImageUrl={item.imageUrl}
        subject={msg}
        publishedBy={item.user}
        startDate={startDate}
        userId={item.uniqueId}
        replyParentId={item.id}
        commentCount={item?.commentCount}
        // removeItem={() => removeItem(item?.id ?? "")}
        onPress={() => navigateToComment(item?.id ?? "")}
        updateList={activityApiCall}
      />
    );
  };

  const leftAction = () => {
    dispatches(chat({}));
    route?.params?.setReload(true);
    navigation.goBack();
  };

  return (
    <View testID="ActivitiesScreen" style={Full}>
      <View style={styles.headerTop}>
        <Header
          title={`${translate("TabTitle.Replies")}`}
          icon={"chevron-left"}
          onPressLeft={leftAction}
          iconRight={""}
          iconRightother={""}
          onPressRight={undefined}
          onPressRightOther={undefined}
        />
      </View>
      <View style={{ ...Body, ...styles.curvBorder }}>
        {isLoader ? <Loader /> : null}
        {!isLoader && activityList.length == 0 ? (
          <EmptyView
            title={I18n.t("EmptyView.EmptyReplies")}
            onPressRefresh={() => onRefresh()}
          />
        ) : (
          <FlatList
            data={activityList}
            renderItem={({ item }) => renderRaw(item)}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={commonStyle.flatBottomSpace}
            style={commonStyle.flatRadiousStyle}
            keyExtractor={(item) => item.id}
            onEndReachedThreshold={0.1}
            onEndReached={() => (!endReach ? loadMorePage() : null)}
            onMomentumScrollBegin={() => setEndReachedMomentum(false)}
            ListFooterComponent={listFooterComponent}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
          />
        )}
      </View>
    </View>
  );
};
