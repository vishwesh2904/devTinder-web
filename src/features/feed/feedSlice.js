import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { API_BASE_URL } from "../../config/api";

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

const feedSlice = createSlice({
  name: "feed",
  initialState: {
    profiles: [],
    totalProfiles: 0,
    status: "idle",
    error: null,
  },
  reducers: {
    dismissProfile: (state, action) => {
      state.profiles = state.profiles.filter(
        (profile) => profile._id !== action.payload
      );
    },
  },
  extraReducers: (builder) => {
    builder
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
      });
  },
});

export const { dismissProfile } = feedSlice.actions;

export default feedSlice.reducer;
