import { StrictMode } from "react";
import ReactDOM from "react-dom/client";
import "./index.css";

import { Provider } from "react-redux";
import appStore from "./app/store";

import App from "./App";

ReactDOM.createRoot(
    document.getElementById("root")
).render(
    <StrictMode>
        <Provider store={appStore}>
            <App />
        </Provider>
    </StrictMode>
);
