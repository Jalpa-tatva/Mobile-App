import login from './LoginReducer';
import profile from './ProfileReducer';
import picture from './PictureReducer';
import chat from './ChatReducer';
import member from './MemberReducer';
import activeTab from './ActiveTabReducer';
import drawerStatus from './UserDrawerReducer';

const reducer = {
  login,
  profile,
  picture,
  chat,
  member,
  activeTab,
  drawerStatus,
};
export default reducer;
