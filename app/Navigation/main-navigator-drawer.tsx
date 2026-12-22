import React from "react";

// Import external libraries
import { createDrawerNavigator } from "@react-navigation/drawer";
import { createStackNavigator } from "@react-navigation/stack";

// Import components, function, screens & utils
import { TABS } from "@app/Constants";
import { CustomDrawer } from "./CustomDrawer/CustomDrawer";
import styleConfig from "@app/Theme/styleConfig";
import { AnimatedWrapper } from "./AnimatedWrapper";
import { content } from "@app/Utils/String";
import { useRedux } from "@app/Redux/hooks";
import { DRAWER_SCREEN_MAP } from "@app/Utils/NavigationConfigJson";
import { isTablet } from "@app/Theme";

const Drawer = createDrawerNavigator();
const Stack = createStackNavigator();

const renderCustomDrawer = (props: any) => <CustomDrawer {...props} />;

const createDrawerStackScreen = (
  tabName: string,
  ScreenComponent: React.ComponentType<any>,
) => {
  const DrawerStackScreen: React.FC = () => (
    <AnimatedWrapper>
      <Stack.Navigator
        id={`drawer_stack_${tabName}`}
        initialRouteName={`stack_${tabName}`}
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name={`stack_${tabName}`} component={ScreenComponent} />
      </Stack.Navigator>
    </AnimatedWrapper>
  );
  DrawerStackScreen.displayName = `DrawerStack_${tabName}`;
  return DrawerStackScreen;
};

const DRAWER_STACK_SCREENS: Record<string, React.FC> = Object.entries(
  DRAWER_SCREEN_MAP,
).reduce((acc, [tabName, ScreenComponent]) => {
  acc[tabName] = createDrawerStackScreen(tabName, ScreenComponent);
  return acc;
}, {} as Record<string, React.FC>);

export function DrawerNavigator() {
  const { groups } = content;
  const { dynamic_tab } = useRedux([groups.dynamicTab]);
  const enabledTabs = dynamic_tab?.drawer_menu?.filter(
    (tab: any) => tab.enable,
  );

  return (
    <Drawer.Navigator
      id={"drawer-navigator"}
      screenOptions={{
        headerShown: false,
        drawerType: "slide",
        overlayColor: "transparent",
        drawerStyle: { width: styleConfig.width * (isTablet ? 0.5 : 0.65) },
      }}
      drawerContent={renderCustomDrawer}
    >
      {enabledTabs?.map((tab: any) => {
        const ScreenComponent = DRAWER_SCREEN_MAP[tab.name];
        if (!ScreenComponent) return null;

        const StackScreen =
          DRAWER_STACK_SCREENS[tab.name] ||
          createDrawerStackScreen(tab.name, ScreenComponent);

        return (
          <Drawer.Screen
            key={tab.name}
            name={`drawer_${tab.name}`}
            component={StackScreen}
          />
        );
      })}
    </Drawer.Navigator>
  );
}

const exitRoutes = new Set([`drawer_${TABS.MyGroups}`]);
export const canExit = (routeName: any) => exitRoutes.has(routeName);
