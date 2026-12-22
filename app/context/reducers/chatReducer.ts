const chatReducer = (state = {}, action: any) => {
  
  switch (action.type) {//nosonar
    case 'CHAT':
      return {...state, ...action?.payload};
    default:
      return state;
  }
};
export default chatReducer;