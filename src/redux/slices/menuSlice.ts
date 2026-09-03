import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getMyMenu } from '../../api/authorizationMatrixApi';
import type { DynamicMenuResponse } from '../../types/authorizationMatrix';

interface MenuState {
  menuTree: DynamicMenuResponse[];
  isLoading: boolean;
  error: string | null;
}

const initialState: MenuState = {
  menuTree: [],
  isLoading: false,
  error: null,
};

export const fetchUserMenu = createAsyncThunk(
  'menu/fetchUserMenu',
  async (_, { rejectWithValue }) => {
    try {
      const response = await getMyMenu();
      return response; // array of DynamicMenuResponse
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch menu');
    }
  }
);

export const menuSlice = createSlice({
  name: 'menu',
  initialState,
  reducers: {
    clearMenu: (state) => {
      state.menuTree = [];
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUserMenu.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchUserMenu.fulfilled, (state, action) => {
        state.isLoading = false;
        state.menuTree = action.payload;
      })
      .addCase(fetchUserMenu.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearMenu } = menuSlice.actions;

export default menuSlice.reducer;
