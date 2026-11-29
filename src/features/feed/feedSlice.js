import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { API_BASE_URL } from "../../config/api";
import { addUser, removeUser } from "../users/userSlice";

const initialState = {
  profiles: [],
  totalProfiles: 0,
  status: "idle",
  error: null,
  requestStatus: "idle",
  requestError: null,
};

export const fetchFeed = createAsyncThunk(
  "feed/fetchFeed",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/feed`, {
        withCredentials: true,
      });
      const profiles = response.data?.data;

      if (!Array.isArray(profiles)) {
        throw new Error("Feed response did not contain a profile list");
      }

      return profiles;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Unable to load profiles. Please try again."
      );
    }
  },
  {
    condition: (_, { getState }) => {
      const status = getState().feed.status;
      return status !== "loading" && status !== "succeeded";
    },
  }
);

export const sendConnectionRequest = createAsyncThunk(
  "feed/sendConnectionRequest",
  async ({ status, userId }, { rejectWithValue }) => {
    try {
      await axios.post(
        `${API_BASE_URL}/request/send/${status}/${userId}`,
        {},
        { withCredentials: true }
      );

      return userId;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Unable to send your response. Please try again."
      );
    }
  },
  {
    condition: (_, { getState }) =>
      getState().feed.requestStatus !== "loading",
  }
);

const feedSlice = createSlice({
  name: "feed",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(addUser, () => initialState)
      .addCase(removeUser, () => initialState)
      .addCase(fetchFeed.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchFeed.fulfilled, (state, action) => {
        state.profiles = action.payload;
        state.totalProfiles = action.payload.length;
        state.status = "succeeded";
      })
      .addCase(fetchFeed.rejected, (state, action) => {
        state.status = "failed";
        state.error =
          action.payload || "Unable to load profiles. Please try again.";
      })
      .addCase(sendConnectionRequest.pending, (state) => {
        state.requestStatus = "loading";
        state.requestError = null;
      })
      .addCase(sendConnectionRequest.fulfilled, (state, action) => {
        state.profiles = state.profiles.filter(
          (profile) => profile._id !== action.payload
        );
        state.requestStatus = "succeeded";
      })
      .addCase(sendConnectionRequest.rejected, (state, action) => {
        state.requestStatus = "failed";
        state.requestError =
          action.payload || "Unable to send your response. Please try again.";
      });
  },
});

export default feedSlice.reducer;
