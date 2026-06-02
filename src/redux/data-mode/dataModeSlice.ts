import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface DataModeState {
  useMockData: boolean;
}

const initialState: DataModeState = {
  useMockData: true,
};

const dataModeSlice = createSlice({
  name: 'dataMode',
  initialState,
  reducers: {
    toggleDataMode: (state: DataModeState) => {
      state.useMockData = !state.useMockData;
    },
    setDataMode: (state: DataModeState, action: PayloadAction<boolean>) => {
      state.useMockData = action.payload;
    },
    enableMockData: (state: DataModeState) => {
      state.useMockData = true;
    },
    enableRealData: (state: DataModeState) => {
      state.useMockData = false;
    },
  },
});

export const { toggleDataMode, setDataMode, enableMockData, enableRealData } =
  dataModeSlice.actions;

export default dataModeSlice.reducer;
