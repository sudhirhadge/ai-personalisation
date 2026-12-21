import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axios from 'axios';

export const fetchItems = createAsyncThunk('items/fetchItems', async (token) => {
    console.log('>>>>', token);
    const response = await axios.get(`${import.meta.env.VITE_API_URL}/items`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response.data;
});

const itemsSlice = createSlice({
    name: 'items',
    initialState: {
        items: [],
        status: 'idle',
        error: null,
    },
    reducers: {
        // Synchronous, optimistic toggle: a controlled checkbox snaps back to
        // its old value the instant React re-renders unless *something*
        // updates state in the same tick as the click, so the server PUT
        // (necessarily async) can't be the only thing driving it - this lets
        // the checkbox flip immediately, before the network round-trip.
        toggleCompletedLocally: (state, action) => {
            const item = state.items.find((i) => i._id === action.payload);
            if (item) {
                item.completed = !item.completed;
            }
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchItems.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchItems.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.items = action.payload;
            })
            .addCase(fetchItems.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.error.message;
            });
    },
});

export const { toggleCompletedLocally } = itemsSlice.actions;
export default itemsSlice.reducer;
