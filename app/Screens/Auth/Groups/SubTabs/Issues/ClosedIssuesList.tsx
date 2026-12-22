import React, { useCallback, useEffect, useState } from "react";
import { View, FlatList, RefreshControl, ListRenderItem } from "react-native";

// External libraries
import { useNavigation } from "@react-navigation/native";
import Snackbar from "react-native-snackbar";
import I18n from "i18n-js";

// Custom components & functions
import { Loader, EmptyView, LoadMore } from "@app/Components/index";
import { getClosedIssueList } from "@app/Services/Api/Groups";
import { IssuesListItem } from "./IssuesListItem";
import { GROUP_DETAILS, MODULES } from "@app/Constants";
import { useRedux } from "@app/Redux/hooks";

// Styling & utils
import { color } from "@app/Theme/index";
import commonStyle from "@app/Theme/commonStyle";
import { content } from "@app/Utils/String";
import { FULL, BODY, SUB_BODY } from "./Style";

interface Issue {
  id: string;
  status: string;
  createdBy: string;
  problem: string;
  severity: string;
  createdByImageUrl: string;
  enteredText: string;
  assignedTo: string;
}

interface ClosedIssuesListProps {
  activeTab?: string;
  setActiveTab: React.Dispatch<React.SetStateAction<string>>;
}

interface IssueListResponse {
  objectList?: Issue[];
  status?: {
    total?: number;
  };
}

interface ApiResponse {
  data?: IssueListResponse[];
}

/**
 * ClosedIssuesList
 */
export const ClosedIssuesList: React.FC<ClosedIssuesListProps> = ({
  activeTab,
  setActiveTab,
}) => {
  const { groups } = content;
  const { group_detail } = useRedux([groups.groupsDetail]);
  const { uniqueId } = group_detail;

  const navigation = useNavigation<any>();

  const [issueList, setIssueList] = useState<Issue[]>([]);
  const [page, setPage] = useState(1);
  const [isMoreLoader, setMoreLoader] = useState(false);
  const [isLoader, setIsLoader] = useState(false);
  const [endReach, setEndReach] = useState(false);
  const [refreshing] = useState(false);
  const [endReachedMomentum, setEndReachedMomentum] = useState(true);
  const [totalRecords, setTotalRecords] = useState(0);

  const myGroupApiCall = useCallback((): void => {
    setIssueList([]);
    setIsLoader(true);

    getClosedIssueList(1, uniqueId)
      .then((res: ApiResponse) => {
        const response = res.data?.[0];
        const objectList = response?.objectList ?? [];
        const total = response?.status?.total ?? objectList.length;

        setIssueList(objectList);
        setTotalRecords(total);
      })
      .catch(() => {
        setIssueList([]);

        Snackbar.show({
          text: I18n.t("EmptyView.somethingWentWrong"),
          duration: Snackbar.LENGTH_LONG,
          backgroundColor: color.palette.lightGreen,
          textColor: color.palette.white,
          numberOfLines: 5,
        });
      })
      .finally(() => {
        setIsLoader(false);
      });
  }, [uniqueId]);

  useEffect(() => {
    myGroupApiCall();
  }, []);

  const loadMoreData = (page: number) => {
    console.log("Page", page);
    setMoreLoader(true);
    setEndReach(false);
    getClosedIssueList(page, uniqueId)
      .then((res) => {
        if (res.data && res.data.length > 0) {
          if (res.data[0].objectList && res.data[0].objectList.length > 0) {
            let groupObjectList = res.data[0].objectList;
            setIssueList(
              page === 1 ? groupObjectList : [...issueList, ...groupObjectList],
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
    if (!endReachedMomentum && totalRecords > issueList.length) {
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
    setIssueList([]);
    setEndReach(false);
    setMoreLoader(false);
    setEndReachedMomentum(false);
    myGroupApiCall();
  };
  const navigateToScreen = useCallback(
    (item) => {
      navigation.navigate(MODULES.IssueDetailScreen, {
        item: item,
        type: GROUP_DETAILS.ClosedIssue,
      });
    },
    [navigation],
  );

  const renderItem: ListRenderItem<Issue> = useCallback(
    ({ item }) => (
      <IssuesListItem
        status={item.status}
        createdByImageUrl={item.createdByImageUrl}
        problem={item.problem}
        severity={item.severity}
        createdBy={item.createdBy}
        enteredText={item.enteredText}
        assignedTo={item.assignedTo}
        onPress={() => navigateToScreen(item)}
      />
    ),
    [navigateToScreen],
  );

  const renderFooter = useCallback((): React.ReactElement | null => {
    if (!isMoreLoader) {
      return null;
    }

    return <LoadMore animating={isMoreLoader} />;
  }, [isMoreLoader]);

  return (
    <View testID="ClosedIssuesList" style={FULL}>
      <View style={{ ...BODY, ...SUB_BODY }}>
        {isLoader ? <Loader /> : null}

        {!isLoader && issueList.length === 0 ? (
          <EmptyView
            title={I18n.t("EmptyView.EmptyClosedIssues")}
            onPressRefresh={onRefresh}
          />
        ) : (
          <FlatList<Issue>
            data={issueList}
            renderItem={renderItem}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={commonStyle.flatBottomSpace}
            style={commonStyle.flatRadiousStyle}
            keyExtractor={(item) => item.id}
            onEndReachedThreshold={0.1}
            onEndReached={() => (!endReach ? loadMorePage() : null)}
            onMomentumScrollBegin={() => setEndReachedMomentum(false)}
            ListFooterComponent={renderFooter}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
          />
        )}
      </View>
    </View>
  );
};
