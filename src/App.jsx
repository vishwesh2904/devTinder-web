import { BrowserRouter, Navigate, Routes, Route } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { addUser, removeUser } from "./features/users/userSlice";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Profile from "./pages/Profile";
import Signup from "./pages/Signup";
import Feed from "./pages/Feed";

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
      .get("http://localhost:3000/profile/view", { withCredentials: true })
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
