import { configureStore } from "@reduxjs/toolkit";
import userReducer from "../features/users/userSlice";

const appStore = configureStore({
    reducer: {
        user: userReducer
    }
});

export default appStore;