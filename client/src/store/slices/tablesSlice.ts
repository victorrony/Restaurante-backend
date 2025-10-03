import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { Table } from "../../types";
import { tablesAPI } from "../../services/api";

interface TablesState {
   items: Table[]; // Changed from 'tables' to 'items' for consistency
   loading: boolean;
   error: string | null;
}

const initialState: TablesState = {
   items: [],
   loading: false,
   error: null,
};

// Async thunks
export const fetchTables = createAsyncThunk("tables/fetchTables", async (_, { rejectWithValue }) => {
   try {
      const tables = await tablesAPI.getTables();
      return tables;
   } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || "Erro ao carregar mesas");
   }
});

const tablesSlice = createSlice({
   name: "tables",
   initialState,
   reducers: {
      setTables: (state, action: PayloadAction<Table[]>) => {
         state.items = action.payload;
      },
      addTable: (state, action: PayloadAction<Table>) => {
         state.items.push(action.payload);
      },
      updateTable: (state, action: PayloadAction<Table>) => {
         const index = state.items.findIndex((table) => table.id === action.payload.id);
         if (index !== -1) {
            state.items[index] = action.payload;
         } else {
            // If table doesn't exist, add it
            state.items.push(action.payload);
         }
      },
      setLoading: (state, action: PayloadAction<boolean>) => {
         state.loading = action.payload;
      },
      setError: (state, action: PayloadAction<string | null>) => {
         state.error = action.payload;
      },
      clearError: (state) => {
         state.error = null;
      },
   },
   extraReducers: (builder) => {
      builder
         // Fetch tables
         .addCase(fetchTables.pending, (state) => {
            state.loading = true;
            state.error = null;
         })
         .addCase(fetchTables.fulfilled, (state, action: PayloadAction<Table[]>) => {
            state.loading = false;
            state.items = action.payload;
         })
         .addCase(fetchTables.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload as string;
         });
   },
});

export const { setTables, addTable, updateTable, setLoading, setError, clearError } = tablesSlice.actions;
export default tablesSlice.reducer;
