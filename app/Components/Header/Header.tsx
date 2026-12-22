import React from "react";
import { View, TouchableOpacity, TextInput } from "react-native";

// import external libraries

// import custom styling & utils

import {
  MainContainer,
  SubContainer,
  LeftContainer,
  CenterContainer,
  CenterText,
  SearchContainer,
  SearchTextInput,
} from "./style";
import { Text } from "../Text/Text";
import { color, fontSize } from "@app/Theme";
import { Option } from "../../../Assets/svg/Option";
import { FontAwesome, Entypo } from "@app/Utils/Icons/VectorIcons";

/**
 * Header Props
 */
export interface HeaderProps {
  readonly title?: string;
  readonly icon: string;
  readonly iconRight?: any;
  readonly iconRightother?: string;
  readonly searchTextplaceholder?: string;
  readonly searchText?: string;
  readonly onPressLeft?: () => void;
  readonly onPressRight?: () => void;
  readonly onPressRightOther?: () => void;
  readonly onChangeText?: () => void;
  readonly onPressCross?: () => void;
  readonly isOpen?: boolean;
  readonly other?: boolean;
}

/**
 * Header component
 */
export function Header(props: HeaderProps) {
  return (
    <View style={MainContainer}>
      {props.isOpen ? (
        <View style={SearchContainer}>
          <TextInput
            placeholder={props.searchTextplaceholder}
            placeholderTextColor={color.white}
            returnKeyType="default"
            style={SearchTextInput}
            onChangeText={props.onChangeText}
            selectionColor={color.palette.white}
            value={props.searchText}
            autoCorrect={false}
            autoCapitalize="none"
          />

          {props.searchText != "" ? (
            <Entypo
              name={"circle-with-cross"}
              size={fontSize(20)}
              style={{ marginRight: 10 }}
              color={color.secondary}
              onPress={props.onPressCross}
            />
          ) : null}
        </View>
      ) : (
        <View style={SubContainer}>
          <TouchableOpacity style={LeftContainer} onPress={props.onPressLeft}>
            <Entypo name={props.icon} color={color.white} size={fontSize(28)} />
          </TouchableOpacity>

          <View style={CenterContainer}>
            <Text numberOfLines={2} style={CenterText}>
              {props.title}
            </Text>
          </View>
          {props.iconRight ? (
            <TouchableOpacity
              style={LeftContainer}
              onPress={props.onPressRight}
            >
              {props?.iconRight === "options" ? (
                <Option />
              ) : (
                <Entypo
                  name={props.iconRight}
                  color={color.white}
                  size={fontSize(22)}
                />
              )}
            </TouchableOpacity>
          ) : null}

          {props.other ? (
            <TouchableOpacity
              style={LeftContainer}
              onPress={props.onPressRightOther}
            >
              <FontAwesome
                name={props.iconRightother??"question-circle"}
                color={color.white}
                size={fontSize(22)}
              />
            </TouchableOpacity>
          ) : null}
        </View>
      )}
    </View>
  );
}
