import React, { createContext, useContext, useMemo, useReducer } from "react";

import { applyMiddleware } from "./Middleware";

import reducer from "../Reducers";

// type StoreContextType = [
//   ReturnType<typeof combinedReducers>,
//   typeof applyMiddleware,
// ];
type StoreContextType = [
  ReturnType<typeof combinedReducers>,
  ReturnType<typeof applyMiddleware>,
];

export const Context = createContext<StoreContextType | null>(null);

const combinedReducers = (state = {}, action = {}) =>
  Object.assign(
    {},
    ...Object.keys(reducer).map((k) => ({ [k]: reducer[k](state[k], action) })),
  );

export default function Provider({
  children,
}: {
  readonly children: React.ReactNode;
}) {
  const [state, dispatch] = useReducer(combinedReducers, combinedReducers({}));
  const storeValue = useMemo(
    () => [state, applyMiddleware(dispatch)] as StoreContextType,
    [state, dispatch],
  );

  return <Context.Provider value={storeValue}>{children}</Context.Provider>;
}
export const useStore = () => useContext(Context);
