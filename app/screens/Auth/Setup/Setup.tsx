import React, { useCallback, useEffect, useRef } from "react";
import {
  View,
  Text,
  Switch,
  FlatList,
  BackHandler,
  LayoutAnimation,
  Animated,
  TouchableOpacity,
  ScrollView,
  Dimensions,
} from "react-native";

// Import the libraries
import { createMaterialTopTabNavigator } from "@react-navigation/material-top-tabs";

// styles,theme & utils
import { Style } from "./style";
import { Header } from "@app/Components";
import I18n from "@app/I18n/I18n";
import useAppNavigation from "@app/Navigation/navigation";
import { content } from "@app/Utils/String";
import { useRedux } from "@app/Redux/hooks";
import { translate } from "@app/I18n";
import { color } from "@app/Theme";
import { dynamicTab } from "@app/Redux/Reducer/DynamicTabsReducer";
import { GROUP_DETAILS, TABS } from "@app/Constants";
import commonStyle from "@app/Theme/commonStyle";
import { TAB_TITLE_MAP } from "@app/Utils/NavigationConfigJson";

const TopTab = createMaterialTopTabNavigator();

// ---------------------------------------------------------------------------
// CustomeTabBar is defined OUTSIDE Setup so its component identity is stable.
// A component defined inside another component gets a new reference on every
// parent re-render, causing React Navigation to unmount/remount it, which
// resets the ScrollView position. Moving it outside completely prevents that.
// All mutable state is passed via stable refs so the component never needs
// to re-mount when parent Redux state (e.g. switch toggles) changes.
// ---------------------------------------------------------------------------

const CustomeTabBar = ({
  state,
  descriptors,
  navigation,
  scrollRef,
  tabPositions,
  shouldScrollRef,
  scrollToCenterRef,
  loadAnimationRef,
}: any) => {
  useEffect(() => {
    // Only scroll when shouldScrollRef was set to true by an explicit tab tap.
    // Switch toggle re-renders and remounts NEVER set this flag, so they
    // will never trigger a scroll here.
    if (shouldScrollRef.current) {
      shouldScrollRef.current = false;
      setTimeout(() => {
        scrollToCenterRef.current(state.index);
      }, 50);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.index]);

  return (
    <View style={Style.scrollWrapper}>
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        contentContainerStyle={Style.listAlignment}
      >
        {state.routes.map((route: any, index: number) => {
          const { options } = descriptors[route.key];
          const label = options.tabBarLabel ?? options.title ?? route.name;

          const isFocused = state.index === index;

          const onPress = () => {
            // Set flag BEFORE navigating so the useEffect above knows
            // this state.index change came from a deliberate tab tap.
            shouldScrollRef.current = true;

            loadAnimationRef.current();

            const event = navigation.emit({
              type: "tabPress",
              target: route.key,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <View
              key={route.key}
              style={Style.healthViewGroup}
              onLayout={(e) => {
                const { x, width } = e.nativeEvent.layout;
                tabPositions.current[index] = { x, width };
              }}
            >
              <TouchableOpacity
                onPress={onPress}
                style={
                  isFocused
                    ? Style.healthSubTouch
                    : Style.healthUnactiveSubTouch
                }
              >
                <Animated.View
                  style={
                    isFocused
                      ? [commonStyle.healthTabActive, Style.addSpace]
                      : [commonStyle.healthTabUnactive, Style.addSpace]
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
      </ScrollView>
    </View>
  );
};

/**
 * Common Screen
 */
const CommonTabScreen = ({
  data,
  toggleSwitch,
}: {
  data: any;
  toggleSwitch: any;
}) => {
  return (
    <FlatList
      data={data}
      showsVerticalScrollIndicator={false}
      style={Style.listingStyle}
      renderItem={({ item }) => renderItem(item, toggleSwitch)}
      keyExtractor={(item) => item.id}
      contentContainerStyle={Style.fullGrow}
    />
  );
};

/**
 * Render Item
 */
const renderItem = (item: any, toggleSwitch: any) => {
  if (item?.name === TABS.MyGroups) return null;
  if (item?.name === TABS.Setup) return null;

  const tabLabels = {
    [TABS.Organizations]: translate("TabTitle.Clinical"),
    [TABS.Resources]: translate("TabTitle.Resource"),
    [GROUP_DETAILS.Groups]: translate("groupDetails.MembersLbl"),
  };

  return (
    <View style={Style.contents}>
      <View style={Style.fingerprintWrapper}>
        <Text style={Style.tabsLabel}>
          {tabLabels[item?.name] || item?.name}
        </Text>
      </View>

      <Switch
        value={item.enable}
        trackColor={{
          false: color.trackColor,
          true: color.secondaryTransprent,
        }}
        thumbColor={item.enable ? color.secondary : color.thumbColor}
        onValueChange={() => toggleSwitch(item.id)}
      />
    </View>
  );
};

// ---------------------------------------------------------------------------
// Setup Screen
// ---------------------------------------------------------------------------
export const Setup: React.FC = () => {
  const navigation = useAppNavigation();
  const { groups } = content;

  const scrollRef = useRef<ScrollView>(null);

  // Store tab x/width positions for scroll-to-center calculations
  const tabPositions = useRef<{ x: number; width: number }[]>([]);

  // Flag: ONLY set true inside CustomeTabBar's onPress (explicit tab tap).
  // Switch toggles must NEVER touch this ref.
  const shouldScrollRef = useRef<boolean>(false);

  // Refs that always hold the latest version of these functions.
  // CustomeTabBar reads through these refs so it never holds a stale closure,
  // and we never need to change the tabBar prop identity.
  const scrollToCenterRef = useRef<(index: number) => void>(() => {});
  const loadAnimationRef = useRef<() => void>(() => {});

  const animatedRef = useRef(new Animated.Value(0)).current;

  const { drawer_status, dynamic_tab, dispatches } = useRedux([
    groups.drawerStatus,
    groups.dynamicTab,
    groups.dispatch,
  ]);

  const screenWidth = Dimensions.get("window").width;

  /**
   * Toggle Switch — does NOT touch shouldScrollRef or trigger any scroll
   */
  const toggleSwitch = (id: string) => {
    dispatches(dynamicTab(id));
  };

  /**
   * Back Handler
   */
  useEffect(() => {
    const focus = navigation.addListener("focus", () => {
      const subscibe = BackHandler.addEventListener(
        "hardwareBackPress",
        backAction,
      );
      return () => subscibe.remove();
    });

    return focus;
  }, []);

  const backAction = () => {
    navigation.goBack();
    return true;
  };

  /**
   * Tab Sections
   */
  const TAB_SECTIONS = Object.keys(dynamic_tab || {}).map((key) => ({
    key,
    title: TAB_TITLE_MAP[key] || key,
    data: dynamic_tab[key],
  }));

  const FILTERED_TABS = TAB_SECTIONS.filter(
    (tab) => tab.data && tab.data.length > 0,
  );

  /**
   * Animation
   */
  useEffect(() => {
    loadAnimation();
  }, []);

  const loadAnimation = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);

    requestAnimationFrame(() => {
      animatedRef.addListener(({ value }) => {});

      Animated.timing(animatedRef, {
        toValue: 100,
        duration: 300,
        useNativeDriver: true,
      }).start();
    });
  };

  const scrollToCenter = (index: number) => {
    if (index === 0 || index === 1) {
      scrollRef.current?.scrollTo({
        x: 0,
        animated: true,
      });
      return;
    }

    const layout = tabPositions.current[index];

    if (!layout || !scrollRef.current) return;

    const { x, width } = layout;

    const offset = x + width / 2 - screenWidth / 2;

    scrollRef.current.scrollTo({
      x: Math.max(offset, 0),
      animated: true,
    });
  };

  // Keep the function refs up-to-date every render so CustomeTabBar
  // always calls the latest version without needing to re-mount.
  scrollToCenterRef.current = scrollToCenter;
  loadAnimationRef.current = loadAnimation;

  /**
   * tabBar render prop — memoized with empty deps so its identity NEVER
   * changes across re-renders. This is what prevents React Navigation from
   * remounting CustomeTabBar when the parent Setup re-renders (e.g. on
   * switch toggle). All mutable data flows in via stable refs.
   */
  const renderTabBar = useCallback(
    (props: any) => (
      <CustomeTabBar
        {...props}
        scrollRef={scrollRef}
        tabPositions={tabPositions}
        shouldScrollRef={shouldScrollRef}
        scrollToCenterRef={scrollToCenterRef}
        loadAnimationRef={loadAnimationRef}
      />
    ),
    [], // intentionally empty — all state flows through stable refs
  );

  return (
    <View style={Style.main}>
      <View style={Style.headerTop}>
        <Header
          title={I18n.t("AppDrawer.Configuration")}
          icon={drawer_status?.isDrawerOpen ? "circle-with-cross" : "menu"}
          onPressLeft={() => navigation.openDrawer()}
        />
      </View>

      <View style={Style.body}>
        <TopTab.Navigator
          id={"dynamic-tab"}
          screenOptions={{
            tabBarScrollEnabled: true,
          }}
          tabBar={renderTabBar}
        >
          {FILTERED_TABS.map((tab) => {
            if (!tab.data || tab.data.length === 0) return null;

            return (
              <TopTab.Screen key={tab.key} name={tab.title}>
                {() => (
                  <CommonTabScreen
                    data={tab.data}
                    toggleSwitch={toggleSwitch}
                  />
                )}
              </TopTab.Screen>
            );
          })}
        </TopTab.Navigator>
      </View>
    </View>
  );
};

/**
 * Types
 */
interface SetupProps {
  name: string;
  enable: boolean;
  id: string;
}
