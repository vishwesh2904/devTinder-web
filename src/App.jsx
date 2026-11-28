import { BrowserRouter, Navigate, Routes, Route } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { addUser, removeUser } from "./features/users/userSlice";
import { Toaster } from "react-hot-toast";
import { API_BASE_URL } from "./config/api";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Profile from "./pages/Profile";
import Signup from "./pages/Signup";
import Feed from "./pages/Feed";
import EditProfile from "./pages/EditProfile";
import Connections from "./pages/connections";
import Requests from "./pages/Requests";

function App() {
  const dispatch = useDispatch();
  const user = useSelector((store) => store.user);
  const [sessionChecked, setSessionChecked] = useState(false);
  const sessionCheckStarted = useRef(false);
  const sessionReady = sessionChecked || Boolean(user);

  useEffect(() => {
    if (sessionCheckStarted.current) return;
    sessionCheckStarted.current = true;

    if (user) return;

    axios
      .get(`${API_BASE_URL}/profile/view`, { withCredentials: true })
      .then((response) => {
        const sessionUser =
          response.data?.data ?? response.data?.user ?? response.data;
        if (
          sessionUser &&
          typeof sessionUser === "object" &&
          !Array.isArray(sessionUser)
        ) {
          dispatch(addUser(sessionUser));
        } else {
          dispatch(removeUser());
        }
      })
      .catch(() => dispatch(removeUser()))
      .finally(() => setSessionChecked(true));
  }, [dispatch, user]);

  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col">
        {/* Global Toast Notifications */}
        <Toaster
          position="top-right"
          reverseOrder={false}
          toastOptions={{
            duration: 3000,
            style: {
              borderRadius: "12px",
              background: "#fff",
              color: "#333",
              fontSize: "14px",
              padding: "12px 16px",
            },
            success: {
              duration: 3000,
              iconTheme: {
                primary: "#22c55e",
                secondary: "#fff",
              },
            },
            error: {
              duration: 4000,
              iconTheme: {
                primary: "#ef4444",
                secondary: "#fff",
              },
            },
          }}
        />

        {sessionReady && <Navbar />}

        <main className="flex-grow">
          {!sessionReady ? null : (
            <Routes>
              <Route
                path="/"
                element={user ? <Navigate to="/feed" replace /> : <Home />}
              />

              <Route element={<ProtectedRoute />}>
                <Route path="/feed" element={<Feed />} />
                <Route path="/profile" element={<Profile />} />
                 <Route path="/profile/edit" element={<EditProfile />} />
                <Route path="/connections" element={<Connections />} />
                <Route path="/requests" element={<Requests />} />

              </Route>

             

              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
            </Routes>
          )}
        </main>

        <Footer />
      </div>
    </BrowserRouter>
  );
}
export default App;
