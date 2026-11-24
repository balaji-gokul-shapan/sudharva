import { extractApiErrorMessage } from "@/store/utils/apiError";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

const initialState = {
  loading: false,
  error: null,
  data: null,
  success: false,
};

const getValidateUrl = () => "/api/institute/verify-answers";

const normalizeAnswers = (answers) =>
  (Array.isArray(answers) ? answers : []).map((answer) => ({
    question_id: Number(answer?.question_id ?? answer?.questionId ?? answer?.id),
    answer_text: String(answer?.answer_text ?? answer?.answer ?? "").trim(),
  }));

export const validateQuestionaire = createAsyncThunk(
  "organisation/validateQuestionaire",
  async (payload, { rejectWithValue, signal }) => {
    const validationToken = String(
      payload?.validation_token ?? payload?.validationToken ?? payload?.token ?? "",
    ).trim();
    const answers = normalizeAnswers(payload?.Val ?? payload?.answers);

    if (!validationToken) {
      return rejectWithValue("Validation token is required");
    }

    if (
      answers.length === 0 ||
      answers.some(
        ({ question_id, answer_text }) =>
          !Number.isInteger(question_id) || question_id <= 0 || !answer_text,
      )
    ) {
      return rejectWithValue("A valid answer is required for every question");
    }

    try {
      const { data } = await axios.post(
        getValidateUrl(),
        {
          validation_token: validationToken,
          Val: answers,
        },
        { signal },
      );

      return data;
    } catch (error) {
      return rejectWithValue(
        extractApiErrorMessage(error, {
          fallback: "Failed to verify questionnaire answers",
        }),
      );
    }
  },
);

const validateQuestionSlice = createSlice({
  name: "validateQuestions",
  initialState,
  reducers: {
    resetValidateQuestionState: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(validateQuestionaire.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
        state.data = null;
      })
      .addCase(validateQuestionaire.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.success = true;
        state.data = action.payload;
      })
      .addCase(validateQuestionaire.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.payload ||
          action.error?.message ||
          "Failed to verify questionnaire answers";
        state.success = false;
        state.data = null;
      });
  },
});

export const { resetValidateQuestionState } = validateQuestionSlice.actions;
export const selectValidateQuestionState = (state) => state.validateQuestions;
export default validateQuestionSlice.reducer;
