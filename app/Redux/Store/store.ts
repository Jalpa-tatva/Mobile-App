import { configureStore, combineReducers } from "@reduxjs/toolkit";
import groupReducer from "@app/Redux/Reducer/GroupsReducer";
import mapReducer from "@app/Redux/Reducer/MapReducer";
import drawerReducer from "@app/Redux/Reducer/DrawerStatusReducer";
import chatReducer from "@app/Redux/Reducer/ChatReducer";
import tabReducer from "@app/Redux/Reducer/ActiveTabReducer";
import loginDetail from "@app/Redux/Reducer/LoginReducer";
import profileDetail from "@app/Redux/Reducer/ProfileReducer";
import memberDetail from "@app/Redux/Reducer/MemberReducer";
import dynamicTab from "@app/Redux/Reducer/DynamicTabsReducer";
import { persistStore, persistReducer } from "redux-persist";
import AsyncStorage from "@react-native-async-storage/async-storage";

//  Combine reducers first
const appReducer = combineReducers({
  groupsDetail: groupReducer,
  mapDetail: mapReducer,
  drawerStatus: drawerReducer,
  chatDetail: chatReducer,
  tabStatus: tabReducer,
  loginDetail,
  profileDetail,
  memberDetail,
  dynamicTab,
});

const rootReducer = (state: any, action: any) => {
  if (action.type === "RESET_APP") {
    return appReducer(
      {
        dynamicTab: state?.dynamicTab,
      },
      action
    );
  }
  console.log("<------state------->", state, action);

  return appReducer(state, action);
};

//  Set up persist config
const persistConfig = {
  key: "root",
  storage: AsyncStorage,
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

//  Configure store
export const store = configureStore({
  reducer: persistedReducer,
});

store.subscribe(() => {
  console.log("Redux State:", store.getState());
});
export const persistor = persistStore(store);

//  Define types
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;
