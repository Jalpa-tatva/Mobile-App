const profileReducer = (state = {}, action: any) => {
  switch (action.type) {//nosonar
    case 'PROFILE':
      return {...state, ...action.payload};
    default:
      return state;
  }
};
export default profileReducer;
