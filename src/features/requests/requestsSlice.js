import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { API_BASE_URL } from "../../config/api";

export const fetchReceivedRequests = createAsyncThunk(
  "requests/fetchReceivedRequests",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/user/requests/received`,
        { withCredentials: true }
      );
      const requests = response.data?.data;

      if (!Array.isArray(requests)) {
        throw new Error("Received requests response did not contain a list");
      }

      return requests;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Unable to load received requests. Please try again."
      );
    }
  },
  {
    condition: (_, { getState }) => {
      const status = getState().requests.status;
      return status !== "loading" && status !== "succeeded";
    },
  }
);

export const reviewRequest = createAsyncThunk(
  "requests/reviewRequest",
  async ({ requestId, status }, { rejectWithValue }) => {
    try {
      await axios.post(
        `${API_BASE_URL}/resquest/review/${status}/${requestId}`,
        {},
        { withCredentials: true }
      );

      return { requestId };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Unable to review this request. Please try again."
      );
    }
  },
  {
    condition: (_, { getState }) => !getState().requests.reviewingRequestId,
  }
);

const requestsSlice = createSlice({
  name: "requests",
  initialState: {
    requests: [],
    status: "idle",
    error: null,
    reviewingRequestId: null,
    reviewingStatus: null,
    reviewError: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchReceivedRequests.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchReceivedRequests.fulfilled, (state, action) => {
        state.requests = action.payload;
        state.status = "succeeded";
      })
      .addCase(fetchReceivedRequests.rejected, (state, action) => {
        state.status = "failed";
        state.error =
          action.payload ||
          "Unable to load received requests. Please try again.";
      })
      .addCase(reviewRequest.pending, (state, action) => {
        state.reviewingRequestId = action.meta.arg.requestId;
        state.reviewingStatus = action.meta.arg.status;
        state.reviewError = null;
      })
      .addCase(reviewRequest.fulfilled, (state, action) => {
        state.requests = state.requests.filter(
          (request) =>
            String(request._id) !== String(action.payload.requestId)
        );
        state.reviewingRequestId = null;
        state.reviewingStatus = null;
      })
      .addCase(reviewRequest.rejected, (state, action) => {
        state.reviewingRequestId = null;
        state.reviewingStatus = null;
        state.reviewError =
          action.payload ||
          "Unable to review this request. Please try again.";
      });
  },
});

export default requestsSlice.reducer;
