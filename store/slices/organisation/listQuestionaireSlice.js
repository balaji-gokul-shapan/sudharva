import { extractApiErrorMessage } from "@/store/utils/apiError";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

const initialState = {
  error: null,
  success: false,
  data: [],
  loading: false,
};

const getQuestionnaireUrl = () => "/api/institute/questions";

export const listQuestionaire = createAsyncThunk(
  "organisation/listQuestionaire",
  async (params, { rejectWithValue, signal }) => {
    const instituteUuid = String(
      params?.institute_uuid ?? params?.instituteUuid ?? params?.id ?? "",
    ).trim();

    if (!instituteUuid) {
      return rejectWithValue("Institute ID is required");
    }

    try {
      const response = await axios.get(getQuestionnaireUrl(), {
        params: { institute_uuid: instituteUuid },
        signal,
      });

      return response?.data?.data ?? response?.data ?? [];
    } catch (error) {
      return rejectWithValue(
        extractApiErrorMessage(error, {
          fallback: "Failed to fetch organisation questions",
        }),
      );
    }
  },
);

const listQuestionaireSlice = createSlice({
  name: "organisationQuestions",
  initialState,
  reducers: {
    resetQuestionaireState: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(listQuestionaire.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(listQuestionaire.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.success = true;
        state.data = action.payload ?? [];
      })
      .addCase(listQuestionaire.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.payload ||
          action.error?.message ||
          "Failed to fetch organisation questions";
        state.success = false;
        state.data = [];
      });
  },
});

export const { resetQuestionaireState } = listQuestionaireSlice.actions;
export const selectQuestionaireState = (state) => state.organisationQuestions;
export default listQuestionaireSlice.reducer;