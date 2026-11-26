import { createSlice } from "@reduxjs/toolkit";

const MAX_QUANTITY = 8;

const initialState = {
  quantities: {},
};

const clampQuantity = (value) =>
  Math.min(MAX_QUANTITY, Math.max(0, Number(value) || 0));

const expoCartSlice = createSlice({
  name: "expoCart",
  initialState,
  reducers: {
    setTicketQuantity: (state, action) => {
      const ticketId = String(action.payload?.ticketId || "").trim();
      if (!ticketId) return;

      state.quantities[ticketId] = clampQuantity(action.payload?.quantity);
    },
    changeTicketQuantity: (state, action) => {
      const ticketId = String(action.payload?.ticketId || "").trim();
      if (!ticketId) return;

      state.quantities[ticketId] = clampQuantity(
        (state.quantities[ticketId] || 0) + (Number(action.payload?.amount) || 0),
      );
    },
    removeTicket: (state, action) => {
      delete state.quantities[String(action.payload || "").trim()];
    },
    clearExpoCart: (state) => {
      state.quantities = {};
    },
  },
});

export const selectExpoCartQuantities = (state) =>
  state.expoCart?.quantities || {};
export const selectExpoTicketQuantity = (ticketId) => (state) =>
  selectExpoCartQuantities(state)[ticketId] || 0;

export const {
  setTicketQuantity,
  changeTicketQuantity,
  removeTicket,
  clearExpoCart,
} = expoCartSlice.actions;

export default expoCartSlice.reducer;
