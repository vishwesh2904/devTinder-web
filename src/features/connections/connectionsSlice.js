import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { API_BASE_URL } from "../../config/api";

export const fetchConnections = createAsyncThunk(
  "connections/fetchConnections",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/user/connections`, {
        withCredentials: true,
      });
      const connections = response.data?.data;

      if (!Array.isArray(connections)) {
        throw new Error("Connections response did not contain a profile list");
      }

      return connections;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Unable to load connections. Please try again."
      );
    }
  },
  {
    condition: (_, { getState }) => {
      const status = getState().connections.status;
      return status !== "loading" && status !== "succeeded";
    },
  }
);

const connectionsSlice = createSlice({
  name: "connections",
  initialState: {
    connections: [],
    status: "idle",
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchConnections.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchConnections.fulfilled, (state, action) => {
        state.connections = action.payload;
        state.status = "succeeded";
      })
      .addCase(fetchConnections.rejected, (state, action) => {
        state.status = "failed";
        state.error =
          action.payload || "Unable to load connections. Please try again.";
      });
  },
});

export default connectionsSlice.reducer;
