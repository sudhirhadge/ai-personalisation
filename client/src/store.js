import { configureStore } from '@reduxjs/toolkit';
import itemsReducer from './features/items/itemsSlice';
import usersReducer from './features/auth/userSlice';

export const store = configureStore({
    reducer: {
        items: itemsReducer,
        users: usersReducer,
    },
});
