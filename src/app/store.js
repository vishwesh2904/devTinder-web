import { configureStore } from "@reduxjs/toolkit";
import userReducer from "../features/users/userSlice";
import feedReducer from "../features/feed/feedSlice";
import connectionsReducer from "../features/connections/connectionsSlice";
import requestsReducer from "../features/requests/requestsSlice";

const appStore = configureStore({
    reducer: {
        user: userReducer,
        feed: feedReducer,
        connections: connectionsReducer,
        requests: requestsReducer
    }
});

export default appStore;