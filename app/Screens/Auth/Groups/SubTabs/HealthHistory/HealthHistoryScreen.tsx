import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Dimensions,
  Animated,
  Platform,
  UIManager,
  LayoutAnimation,
} from "react-native";

// import external libraries
import { useNavigation } from "@react-navigation/native";
import {
  createMaterialTopTabNavigator,
  MaterialTopTabBarProps,
} from "@react-navigation/material-top-tabs";

// import custom styling & utils
import commonStyle from "@app/Theme/commonStyle";
import { Full, Body, HEADERTOP, styles } from "./styles";

// import custom function
import { GROUP_DETAILS } from "@app/Constants";

// import render screen
import {
  ManualMonitoringScreen,
  BackgroundFormScreen,
  HealthOverviewFormScreen,
} from "@app/Screens/Auth/index";
import { Header } from "@app/Components";
import I18n from "i18n-js";
import { content } from "@app/Utils/String";
import { useRedux } from "@app/Redux/hooks";

const GroupDetailsTab = createMaterialTopTabNavigator();

export const HealthHistoryScreen: React.FC<{
  activeTab?: any;
}> = () => {
  const navigation = useNavigation();
  const { groups } = content;
  const { group_detail } = useRedux([groups.groupsDetail]);
  const setActiveTab = useCallback((_tabName: string) => {
    // Active tab state is managed by MaterialTopTabNavigator
  }, []);

  const {
    uniqueId: uniqueIds,
    imageUrl: imageUrls,
    title: titles,
  } = group_detail;

  return (
    <View testID="HealthHistoryScreen" style={Full}>
      <View style={HEADERTOP}>
        <Header
          title={I18n.t("groupDetails.EHR")}
          icon="chevron-left"
          onPressLeft={() => {
            navigation.goBack();
          }}
        />
      </View>
      <View style={Body}>
        <TabStack
          imageUrls={imageUrls}
          titles={titles}
          uniqueIds={uniqueIds}
          setActiveTab={setActiveTab}
        />
      </View>
    </View>
  );
};

if (
  Platform.OS === "android" &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}
const TabStack = ({
  imageUrls,
  titles,
  uniqueIds,
  setActiveTab,
}) => {
  const [init] = useState({ width: Dimensions.get("window").width });

  return (
    <GroupDetailsTab.Navigator
      id="healthHistoryTab"
      initialLayout={init}
      tabBar={CustomeTabBar}
      screenListeners={{
        state: (e) => {
          const navState = (e.data as any)?.state;
          const currentRoute = navState?.routes?.[navState.index];
          if (currentRoute?.name) {
            setActiveTab(currentRoute.name);
          }
        },
      }}
    >
      <GroupDetailsTab.Screen name={GROUP_DETAILS.Background}>
        {(props) => (
          <BackgroundFormScreen
            uniqueIds={uniqueIds}
            titles={titles}
            imageUrls={imageUrls}
            activeTab={GROUP_DETAILS.Background}
            setActiveTab={setActiveTab}
            {...props}
          />
        )}
      </GroupDetailsTab.Screen>

      <GroupDetailsTab.Screen name={GROUP_DETAILS.HealthOverview}>
        {(props) => (
          <HealthOverviewFormScreen
            uniqueIds={uniqueIds}
            titles={titles}
            imageUrls={imageUrls}
            activeTab={GROUP_DETAILS.HealthOverview}
            setActiveTab={setActiveTab}
            {...props}
          />
        )}
      </GroupDetailsTab.Screen>

      <GroupDetailsTab.Screen name={GROUP_DETAILS.ManualMonitoring}>
        {() => <ManualMonitoringScreen uniqueIds={uniqueIds} />}
      </GroupDetailsTab.Screen>
    </GroupDetailsTab.Navigator>
  );
};

const CustomeTabBar = ({
  state,
  descriptors,
  navigation,
}: MaterialTopTabBarProps) => {
  const animatedRef = useRef(new Animated.Value(0)).current;
  const [proStatus, setProStatus] = useState(0);

  const loadAnimation = useCallback(() => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);

    requestAnimationFrame(() => {
      animatedRef.removeAllListeners();
      setProStatus(0);
      animatedRef.setValue(0);

      animatedRef.addListener(({ value }) => {
        setProStatus(Math.floor(value));
      });

      Animated.timing(animatedRef, {
        toValue: 100,
        duration: 300,
        useNativeDriver: true,
      }).start();
    });
  }, [animatedRef]);

  useEffect(() => {
    loadAnimation();
    return () => {
      animatedRef.removeAllListeners();
    };
  }, [animatedRef, loadAnimation]);

  return (
    <View style={commonStyle.healthView}>
      {state.routes.map((route: any, index: number) => {
        const { options } = descriptors[route.key];
        const label = options.tabBarLabel ?? options.title ?? route.name;
        const isFocused = state.index === index;

        const onPress = () => {
          loadAnimation();

          const event = navigation.emit({
            type: "tabPress",
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        const isValidLabel = [
          GROUP_DETAILS.Background,
          GROUP_DETAILS.HealthOverview,
          GROUP_DETAILS.ManualMonitoring,
        ].includes(label);

        if (!isValidLabel) {
          return null;
        }

        return (
          <View key={route.key} style={commonStyle.healthViewGroup}>
            <TouchableOpacity
              onPress={onPress}
              style={
                isFocused
                  ? commonStyle.healthSubTouch
                  : commonStyle.healthUnactiveSubTouch
              }
            >
              <Animated.View
                style={
                  isFocused
                    ? [
                        {
                          ...commonStyle.healthTabActive,
                          ...styles.healthTabActiveStyle,
                        },
                        { width: `${proStatus}%` },
                      ]
                    : [
                        {
                          ...commonStyle.healthTabUnactive,
                          ...styles.healthTabActiveStyle,
                        },
                      ]
                }
              >
                <Text
                  style={
                    isFocused
                      ? commonStyle.healthlabelStyle
                      : commonStyle.healthlabeUnablelStyle
                  }
                >
                  {label}
                </Text>
              </Animated.View>
            </TouchableOpacity>
          </View>
        );
      })}
    </View>
  );
};
