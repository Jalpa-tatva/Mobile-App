import React, { useRef } from "react";
import { View, findNodeHandle } from "react-native";
import useSmartKeyboard from "./CustomKeyboardView";

interface TrackedInputProps {
  field: string;
  children: React.ReactNode;
}
type ViewWithParent = View & {
  parent?: View | null;
};
export const TrackedInput: React.FC<TrackedInputProps> = ({
  field,
  children,
}) => {
  const { registerPosition }: any = (useSmartKeyboard as any)() || {};
  const viewRef = useRef<ViewWithParent | null>(null);

  const onLayout = () => {
    const parent = viewRef.current?.parent ?? null;
    const parentHandle = findNodeHandle(parent);

    if (!parentHandle) return;

    viewRef.current?.measureLayout(
      parentHandle,
      (x, y) => registerPosition(field, y),
      () => {},
    );
  };

  return (
    <View ref={viewRef} onLayout={onLayout}>
      {children}
    </View>
  );
};
