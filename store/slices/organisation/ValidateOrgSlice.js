import { extractApiErrorMessage } from "@/store/utils/apiError";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

const initialState = {
  success: false,
  loading: false,
  data: null,
  error: null,
};

const getValidateOptions = (requestBody) => ({
  method: "POST",
  url: "/api/institute/validate",
  headers: {
    "Content-Type": "application/json",
  },
  data: requestBody,
});

export const validateOrgAcc = createAsyncThunk(
  "organisation/validateOrgAcc",
  async (payload, { rejectWithValue }) => {
    try {
      const promoCode = String(
        payload?.promocode ?? payload?.promo_code ?? "",
      ).trim();
      const webUrl = String(payload?.web_url ?? "").trim();

      if (!promoCode) {
        return rejectWithValue("Promotion code is required");
      }

      const requestBody = {
        web_url: webUrl,
        promocode: promoCode,
      };
      const options = getValidateOptions(requestBody);
      const { data } = await axios.request(options);
      return data;
    } catch (error) {
      return rejectWithValue(
        extractApiErrorMessage(error, {
          fallback: "Failed to validate organisation",
        }),
      );
    }
  },
);

const enterValidateOrgSlice = createSlice({
  name: "enterValidateOrgSlice",
  initialState,
  reducers: {
    resetValidateOrgState: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(validateOrgAcc.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
        state.data = null;
      })
      .addCase(validateOrgAcc.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.success = true;
        state.data = action.payload;
      })
      .addCase(validateOrgAcc.rejected, (state, action) => {
        state.loading = false;
        state.success = false;
        state.error =
          action.payload ||
          action.error?.message ||
          "Failed to validate organisation";
      });
  },
});

export const { resetValidateOrgState } = enterValidateOrgSlice.actions;

export const selectValidateOrgState = (state) => state.validateOrg;

export default enterValidateOrgSlice.reducer;
