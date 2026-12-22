import React, { useState, useEffect } from "react";
import { View } from "react-native";

// Import the external lib.
import YoutubePlayer from "react-native-youtube-iframe";
import I18n from "i18n-js";
import { RouteProp, useRoute } from "@react-navigation/native";

// Import the custom function,styles and common components.
import { Loader, Header } from "@app/Components/index";
import { FULL, HEADERTOP, PLAYER } from "./Style";
import useAppNavigation from "@app/Navigation/navigation";

/****
 * YoutubeVideoScreen
 */

type RootStackParamList = {
  link: string;
  title: string;
};
type ViewVideoProp = RouteProp<
  { ViewVideoScreen: RootStackParamList },
  "ViewVideoScreen"
>;
export const YoutubeVideoScreen: React.FC = () => {
  const navigation = useAppNavigation();
  const route = useRoute<ViewVideoProp>();
  const [isloader, setIsloader] = useState(true);

  const link = route.params.link;

  let strUrl = link;
  strUrl = strUrl.replaceAll("https://www.youtube.com/watch?v=", "");
  strUrl = strUrl.replaceAll(" ", "");

  useEffect(() => {
    setTimeout(() => {
      setIsloader(false);
    }, 3500);
  }, []);

  return (
    <View testID="YoutubeVideoScreen" style={FULL}>
      <View style={HEADERTOP}>
        <Header
          title={I18n.t("groupDetails.Videos")}
          icon="chevron-left"
          onPressLeft={() => {
            navigation.goBack();
          }}
        />
      </View>

      <View style={PLAYER}>
        {isloader ? <Loader /> : null}
        {!isloader ? (
          <YoutubePlayer height={250} play={true} videoId={strUrl} />
        ) : null}
      </View>
    </View>
  );
};
