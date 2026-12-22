// components/DropDown/CommonDropdown.tsx

import React from "react";
import DropDownPicker from "react-native-dropdown-picker";
import { StyleProp, ViewStyle, TextStyle, StyleSheet } from "react-native";
import { color, font, fontSize } from "@app/Theme";

export interface DropdownItem {
  label: string;
  value: string;
  albumId?:any;
}

interface CommonDropdownProps {
  items: DropdownItem[];
  open: boolean;
  setOpen:
    | React.Dispatch<React.SetStateAction<boolean>>
    | ((open: any) => void)
    | any; //NOSONAR
  value: string | null;
  placeholder?: string | null;
  setValue: (value: any) => void;
  onChangeItem?: (item: DropdownItem) => void;
  formTypeInput?: any;
  containerStyle?: StyleProp<ViewStyle>;
  dropdownStyle?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
  itemStyle?: StyleProp<TextStyle>;
  placeholderStyle?: StyleProp<TextStyle>;
  zIndex?: any;
  dropDownContainerStyle?: StyleProp<ViewStyle>;
  searchableError?: any;
  textStyle?: any;
  disabled?: boolean;
  listMode?: any;
  arrowIconStyle?: any;
  listItemLabelStyle?: StyleProp<TextStyle>;
}

const CommonDropdown: React.FC<CommonDropdownProps> = ({
  open,
  setOpen,
  value,
  setValue,
  placeholder = "",
  items,
  onChangeItem,
  formTypeInput,
  containerStyle,
  dropdownStyle,
  labelStyle,
  itemStyle,
  zIndex,
  dropDownContainerStyle,
  listMode,
  arrowIconStyle,
  listItemLabelStyle,
  ...rest
}) => {
  return (
    <DropDownPicker
      open={open}
      setOpen={setOpen}
      value={value}
      setValue={setValue}
      items={items}
      setItems={() => {}} // optional if parent manages items
      scrollViewProps={{
        persistentScrollbar: true,
        nestedScrollEnabled: true,
      }}
      style={dropdownStyle}
      containerStyle={containerStyle}
      labelStyle={{ ...Style.labelStyle, ...labelStyle }}
      listItemLabelStyle={[
        Style.listItemLabelStyle,
        listItemLabelStyle ?? listItemLabelStyle,
      ]}
      onSelectItem={onChangeItem}
      placeholder={placeholder}
      zIndex={zIndex}
      dropDownContainerStyle={{
        ...Style.containerBorder,
        ...dropDownContainerStyle,
      }}
      {...(listMode && { listMode })}
      {...(arrowIconStyle && { arrowIconStyle })}
      {...rest}
    />
  );
};

export default CommonDropdown;

const Style = StyleSheet.create({
  containerBorder: {
    marginVertical: 8,
    borderWidth: 0.5,
    borderColor: color.border,
  },
  labelStyle: {
    fontFamily: font.Poppins_Medium,
    fontSize: fontSize(14),
    color: color.palette.black,
  },
  listItemLabelStyle: {
    fontFamily: font.Poppins_Regular,
    fontSize: fontSize(13),
    color: color.palette.black,
  },
});
