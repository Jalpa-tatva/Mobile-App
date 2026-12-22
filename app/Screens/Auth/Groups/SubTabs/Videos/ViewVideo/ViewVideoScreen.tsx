import React, { useState } from "react";
import { View } from "react-native";

// Import the external lib.
import { RouteProp, useRoute } from "@react-navigation/native";
import I18n from "i18n-js";

// Import the custom function,styles and common components.
import { EmptyView, Header, WebViews } from "@app/Components/index";
import { FULL, HEADERTOP, BODY } from "./Style";
import useAppNavigation from "@app/Navigation/navigation";

type RootStackParamList = {
  link: string;
  title: string;
};
type ViewVideoProp = RouteProp<
  { ViewVideoScreen: RootStackParamList },
  "ViewVideoScreen"
>;

export const ViewVideoScreen: React.FC = () => {
  const route = useRoute<ViewVideoProp>();
  const navigation = useAppNavigation();

  const [type] = useState("uri");
  const { link } = route.params;

  const [isLoader] = useState(true);

  return (
    <View testID="SupportScreen" style={FULL}>
      <View style={HEADERTOP}>
        <Header
          title={I18n.t("groupDetails.Videos")}
          icon="chevron-left"
          onPressLeft={() => {
            navigation.goBack();
          }}
        />
      </View>

      <View style={BODY}>
        {!link && !isLoader ? (
          <EmptyView
            title="Video not available"
            onPressRefresh={() => console.log("Refresh")}
          />
        ) : (
          <WebViews type={type} source={link} />
        )}
      </View>
    </View>
  );
};
