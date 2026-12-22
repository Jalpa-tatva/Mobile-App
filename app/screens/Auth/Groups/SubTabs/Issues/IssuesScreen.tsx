import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Dimensions,
  Animated,
} from "react-native";

// import external libraries
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import { createMaterialTopTabNavigator } from "@react-navigation/material-top-tabs";

// import custom function, styles and theme
import commonStyle from "@app/Theme/commonStyle";
import { FULL, BODY } from "./Style";
import { GROUP_DETAILS } from "@app/Constants";
import { OpenIssuesList, ClosedIssuesList } from "@app/Screens/Auth/index";

const GroupDetailsTab = createMaterialTopTabNavigator();
let issueTabs: any = "";
type IssuesRouteProps = {
  IssuesScreen: {
    setActiveTab?: (string) => void;
    profile?: any;
    activeTab?: string;
    reload: boolean;
    setReload: (boolean) => void;
    screen?: string;
    issueTab?: string;
  };
};
type RxDrugScreenType = RouteProp<IssuesRouteProps, "IssuesScreen">;
type CustomTabBarProps = {
  state: {
    index: number;
    routes: Array<{
      key: string;
      name: string;
    }>;
  };
  descriptors: Record<
    string,
    {
      options: {
        tabBarLabel?: string;
        title?: string;
      };
    }
  >;
  navigation: {
    emit: (event: { type: string; target: string }) => {
      defaultPrevented?: boolean;
    };
    navigate: (routeName: string) => void;
  };
  setActiveTab?: (tab: string) => void;
  loadAnimation?: () => void;
  proStatus?: number;
};
const renderLabel = (
  label: string,
  isFocused: boolean,
): React.ReactElement | null => {
  if (
    label !== GROUP_DETAILS.OpenIssue &&
    label !== GROUP_DETAILS.ClosedIssue
  ) {
    return null;
  }

  const labelStyle = isFocused
    ? commonStyle.healthlabelStyle
    : commonStyle.healthlabeUnablelStyle;

  return <Text style={labelStyle}>{label}</Text>;
};

const getTabLabel = (
  options: {
    tabBarLabel?: string;
    title?: string;
  },
  route: { name: string },
): string => {
  if (options.tabBarLabel !== undefined) {
    return options.tabBarLabel;
  }

  if (options.title !== undefined) {
    return options.title;
  }

  return route.name;
};
const CustomTabBar: React.FC<CustomTabBarProps> = ({
  state,
  descriptors,
  navigation,
  setActiveTab,
  loadAnimation,
  proStatus = 0,
}) => {
  return (
    <View style={commonStyle.healthView}>
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const label = getTabLabel(options, route);
        const isFocused = state.index === index;

        const handlePress = (): void => {
          loadAnimation?.();

          const event = navigation.emit({
            type: "tabPress",
            target: route.key,
          });

          if (!isFocused && !event.defaultPrevented) {
            setActiveTab?.(route.name);
            navigation.navigate(route.name);
          }
        };

        return (
          <View style={commonStyle.healthViewGroup} key={route.key}>
            <TouchableOpacity
              onPress={handlePress}
              style={
                isFocused
                  ? commonStyle.healthSubTouch
                  : commonStyle.healthUnactiveSubTouch
              }
            >
              <Animated.View
                style={
                  isFocused
                    ? [commonStyle.healthTabActive, { width: `${proStatus}%` }]
                    : commonStyle.healthTabUnactive
                }
              >
                {renderLabel(label, isFocused)}
              </Animated.View>
            </TouchableOpacity>
          </View>
        );
      })}
    </View>
  );
};

/**
 *  IssuesScreen Props
 */
export const IssuesScreen: React.FC = () => {
  const route = useRoute<RxDrugScreenType>();
  const { issueTab, setActiveTab, activeTab } = route?.params ?? {};
  issueTabs = issueTab;
  const navigation = useNavigation();

  useEffect(() => {
    const focus = navigation.addListener("focus", () => {
      console.log("issueTab", issueTab);

      setActiveTab?.(activeTab ?? "");
    });
    return focus;
  }, []);

  return (
    <View testID="IssuesListScreen" style={FULL}>
      <View style={BODY}>
        <TabStack setActiveTab={setActiveTab} issueTab={issueTab} />
      </View>
    </View>
  );
};

/**
 *  TabStack
 */
const TabStack = ({
  setActiveTab,
  issueTab,
}: {
  setActiveTab?: (tab: string) => void;
  issueTab?: string;
}) => {
  const [init] = useState({ width: Dimensions.get("window").width });
  let animatedRef = useRef(new Animated.Value(0)).current;
  const [proStatus, setProStatus] = useState(0);

  useEffect(() => {
    loadAnimation();
  }, []);

  const loadAnimation = () => {
    if (proStatus == 0) {
      animatedRef.addListener(({ value }) => {
        setProStatus(Number.parseInt(value.toString(), 10));
      });
      Animated.timing(animatedRef, {
        toValue: 100,
        duration: 300,
        useNativeDriver: false,
      }).start();
    } else {
      setProStatus(0);
      animatedRef.resetAnimation();
      animatedRef.addListener(({ value }: { value: any }) => {
        setProStatus(Number.parseInt(value.toString(), 10));
      });
      Animated.timing(animatedRef, {
        toValue: 100,
        duration: 300,
        useNativeDriver: false,
      }).start();
    }
  };

  const renderOpenIssues = (props: any) => (
    <OpenIssuesList
      activeTab={GROUP_DETAILS.Issues}
      setActiveTab={setActiveTab}
      {...props}
    />
  );

  const renderClosedIssues = (props: any) => (
    <ClosedIssuesList
      activeTab={GROUP_DETAILS.Issues}
      setActiveTab={setActiveTab}
      {...props}
    />
  );

  const renderTabBar = (props: any) => (
    <CustomTabBar
      {...props}
      setActiveTab={setActiveTab}
      loadAnimation={loadAnimation}
      proStatus={proStatus}
    />
  );

  return (
    <GroupDetailsTab.Navigator
      id="issuesTab"
      initialLayout={init}
      initialRouteName={
        (issueTab ?? issueTabs) === GROUP_DETAILS.OpenIssue
          ? GROUP_DETAILS.OpenIssue
          : GROUP_DETAILS.ClosedIssue
      }
      tabBar={renderTabBar}
    >
      <GroupDetailsTab.Screen name={GROUP_DETAILS.OpenIssue}>
        {(props) => renderOpenIssues(props)}
      </GroupDetailsTab.Screen>

      <GroupDetailsTab.Screen name={GROUP_DETAILS.ClosedIssue}>
        {(props) => renderClosedIssues(props)}
      </GroupDetailsTab.Screen>
    </GroupDetailsTab.Navigator>
  );
};
