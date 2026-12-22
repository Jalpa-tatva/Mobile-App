import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  FlatList,
  BackHandler,
  RefreshControl,
  Text,
  TouchableOpacity,
} from "react-native";

// import external libraries
import { useNavigation } from "@react-navigation/native";
import I18n from "i18n-js";
import Snackbar from "react-native-snackbar";

// import custom function & component
import { Loader, EmptyView, LoadMore } from "@app/Components/index";
import { getIndividualMessages } from "@app/Services/Api/Groups";
import { color, fontSize } from "@app/Theme/index";
import { MESSAGE } from "@app/Constants";
import { GroupItem } from "./GroupItem";

// import custom styling & utils
import {
  FULL,
  BODY,
  ActionButtonWrapper,
  actionButtonTouchStyle,
  ChatTitle,
} from "./GroupStyle";
import { styles } from "./Styles";
import { content } from "@app/Utils/String";
import { useRedux } from "@app/Redux/hooks";
import { MaterialIcons } from "@app/Utils/Icons/VectorIcons";
import { translate } from "@app/I18n";

/**
 * IndividualMessageScreen Props
 */
export interface GroupsProps {
  profile?: string;
  title: string;
  email: string;
  profileImageUrl?: string;
  lastMessage?: string;
  lastMessageDate?: string;
  uniqueId: string;
  onPress: Function;
  description: string;
}

let SearchValue = "";

/**
 * Create Custom component of children
 */

export interface ListProps {
  isLoader?: boolean;
  refreshing?: any;
  isMoreLoader?: boolean;
  setEndReachedMomentum?: Function;
  groupList?: Array<{}>;
  onRefresh?: Function;
  loadMorePage: any;
  navigation: any;
}

const RenderListing = React.memo((props: ListProps) => {
  const {
    isLoader,
    refreshing,
    isMoreLoader,
    setEndReachedMomentum,
    groupList,
    onRefresh,
    loadMorePage,
    navigation,
  } = props;

  const renderRaw = (item: GroupsProps) => {
    let upateImage = item?.profileImageUrl;
    const navigateToscreen = () => {
      navigation.navigate(MESSAGE.messageDetail, {
        imageUrl: upateImage,
        conversationid: item.profile,
        title: item.title,
        email: item?.email,
        profileDetail: item,
        isGroup: "false",
      });
    };

    return (
      <GroupItem
        imageUrl={upateImage}
        title={item?.title}
        description={item?.lastMessage}
        dateTime={item?.lastMessageDate}
        onPress={navigateToscreen}
      />
    );
  };

  const onListFooterCompo = () => {
    if (isMoreLoader) {
      return <LoadMore animating={isMoreLoader} />;
    } else {
      return null;
    }
  };

  if (!isLoader && groupList?.length == 0) {
    return (
      <EmptyView
        title={I18n.t("EmptyView.EmptyConnectiont")}
        onPressRefresh={() => onRefresh?.()}
        type={"bottom"}
      />
    );
  } else {
    return (
      <FlatList
        data={groupList}
        renderItem={({ item }: any) => renderRaw(item)}
        showsVerticalScrollIndicator={false}
        style={styles.spaceTop}
        keyExtractor={(item: any) => item.id}
        onEndReachedThreshold={0.1}
        onEndReached={() => loadMorePage()}
        onMomentumScrollBegin={() => setEndReachedMomentum?.()}
        ListFooterComponent={onListFooterCompo}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => onRefresh?.()}
          />
        }
      />
    );
  }
});

/**
 * IndividualMessageScreen component
 */

const IndividualMessageScreen: React.FC = () => {
  const { groups } = content;
  const { login_detail } = useRedux([groups.loginDetail]);

  const navigation = useNavigation<any>();

  const [groupList, setGroupList] = useState<GroupsProps[]>([]);
  const [page, setPage] = useState(1);
  const [isMoreLoader, setIsMoreLoader] = useState(false);
  const [isLoader, setIsLoader] = useState(false);
  const [endReach, setEndReach] = useState(false);
  const [refreshing] = useState(false);
  const [endReachedMomentum, setEndReachedMomentum] = useState(true);
  const [totalRecords, setTotalRecords] = useState(0);

  useEffect(() => {
    const focus = navigation.addListener("focus", () => {
      globalThis.screenName = "Individual";
      globalThis.getMessage = true;
      myGroupApiCall();
      const subscibe = BackHandler.addEventListener(
        "hardwareBackPress",
        backAction,
      );
      return () => subscibe.remove();
    });

    return focus;
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener("blur", () => {
      globalThis.getMessage = false;
      globalThis.conversationid = "";
      globalThis.screenName = "";
      const subscibe = BackHandler.addEventListener(
        "hardwareBackPress",
        backAction,
      );
      return () => subscibe.remove();
    });

    return unsubscribe;
  }, []);

  const backAction = () => {
    BackHandler.exitApp();
    return true;
  };

  /**
   * Indiavidual user message detail api call
   */
  const myGroupApiCall = () => {
    setGroupList([]);
    setIsLoader(true);
    getIndividualMessages(1, SearchValue)
      .then((res) => {
        setIsLoader(false);
        if (res.data && res.data.length > 0) {
          if (res.data[0].objectList && res.data[0].objectList.length > 0) {
            setTotalRecords(res.data[0].status.total);
            let cleanedArray: GroupsProps[] = [];

            res.data[0].objectList.forEach((val) => {
              if (val.uniqueId !== login_detail?.userUniqueId) {
                cleanedArray.push({
                  ...val,
                  uniqueId: Date.now(), // 8-character random string
                });
              }
            });

            setGroupList(cleanedArray);
          } else {
            setGroupList([]);
          }
        } else {
          setGroupList([]);
        }
      })
      .catch((err) => {
        setIsLoader(false);
        setGroupList([]);
        Snackbar.show({
          text: I18n.t("EmptyView.somethingWentWrong"),
          duration: Snackbar.LENGTH_LONG,
          backgroundColor: color.palette.red,
          textColor: color.palette.white,
          numberOfLines: 5,
        });
      });
  };

  const loadMoreData = (page: number) => {
    setIsMoreLoader(true);
    setEndReach(false);
    getIndividualMessages(page, SearchValue)
      .then((res) => {
        if (res.data && res.data.length > 0) {
          if (res.data[0].objectList && res.data[0].objectList.length > 0) {
            const cleanedArray: GroupsProps[] = [];

            res.data[0].objectList.forEach((val) => {
              if (val.uniqueId !== login_detail?.userUniqueId) {
                cleanedArray.push(val);
              }
            });
            setGroupList(
              page === 1 ? cleanedArray : [...groupList, ...cleanedArray],
            );
            setIsMoreLoader(false);
          } else {
            setIsMoreLoader(false);
            setEndReach(true);
          }
        } else {
          setIsMoreLoader(false);
          setEndReach(true);
        }
      })
      .catch((err) => {
        setIsLoader(false);
      });
  };

  const loadMorePage = () => {
    if (!endReachedMomentum && totalRecords > groupList.length) {
      const pageData = page + 1;
      setPage(pageData);
      setIsMoreLoader(true);
      setEndReach(false);
      loadMoreData(pageData);
      setEndReachedMomentum(true);
    }
  };

  const onLoadMorePage = () => {
    if (!endReach) {
      return loadMorePage();
    } else {
      return null;
    }
  };

  const updateMoments = useCallback(() => {
    setEndReachedMomentum(false);
  }, []);

  const onRefresh = useCallback(() => {
    setPage(1);
    setTotalRecords(0);
    setGroupList([]);
    setEndReach(false);
    setIsMoreLoader(false);
    setEndReachedMomentum(false);
    myGroupApiCall();
  }, []);

  return (
    <View testID="GroupsScreen" style={FULL}>
      <View style={BODY}>
        {isLoader ? <Loader type={"bottom"} /> : null}
        <RenderListing
          isLoader={isLoader}
          refreshing={refreshing}
          isMoreLoader={isMoreLoader}
          setEndReachedMomentum={updateMoments}
          groupList={groupList}
          onRefresh={onRefresh}
          loadMorePage={onLoadMorePage}
          navigation={navigation}
        />
      </View>

      <View style={ActionButtonWrapper}>
        <TouchableOpacity
          style={actionButtonTouchStyle}
          activeOpacity={1}
          onPress={() => {
            navigation.navigate(MESSAGE.userSelection, {
              type: translate("common.individual"),
            });
          }}
        >
          <MaterialIcons
            name="chat-bubble-outline"
            size={fontSize(20)}
            color={color.white}
          />
          <Text style={ChatTitle}>{translate("common.startChat")}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default IndividualMessageScreen;
