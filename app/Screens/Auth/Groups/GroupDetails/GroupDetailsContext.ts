import React from "react";

export interface GroupDetailsContextType {
  reload: boolean;
  setReload: (reload: boolean) => void;
  isModalOpen: boolean;
}

export const GroupDetailsContext = React.createContext<GroupDetailsContextType | null>(null);
