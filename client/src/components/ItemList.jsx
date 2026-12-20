import React, { useContext, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchItems } from '../features/items/itemsSlice';
import axios from 'axios';
import AuthContext from './context/AuthContext';

function ItemList({ setCurrentItem }) {
    const dispatch = useDispatch();
    const items = useSelector((state) => state.items.items);
    const itemStatus = useSelector((state) => state.items.status);
    const error = useSelector((state) => state.items.error);
    const { user, loading, accessToken, authInitializing } = useContext(AuthContext);

    useEffect(() => {
        // Wait for the post-reload token refresh (see AuthContext) to settle
        // first, so this doesn't fire with a stale/null accessToken and then
        // never retry once the real one arrives.
        if (!authInitializing && itemStatus === 'idle') {
            dispatch(fetchItems(accessToken));
        }
    }, [authInitializing, itemStatus, dispatch, accessToken]);

    if (loading || authInitializing) {
        return (
            <div className="text-gray-600 dark:text-gray-300 text-sm">
                Loading user information...
            </div>
        );
    }

    if (!user) {
        return (
            <div className="text-gray-600 dark:text-gray-300 text-sm">
                Please log in to view your todo list.
            </div>
        );
    }

    const handleDelete = async (id) => {
        try {
            await axios.delete(`${import.meta.env.VITE_API_URL}/items/${id}`, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });
            dispatch(fetchItems(accessToken)); // Refresh the list after deletion
        } catch (error) {
            console.error('Error deleting item:', error);
        }
    };

    return (
        <div>
            <h2 className="text-lg font-medium mb-3 text-gray-800 dark:text-gray-100">Items</h2>
            {itemStatus === 'loading' && (
                <div className="text-gray-600 dark:text-gray-300 text-sm">Loading...</div>
            )}
            {itemStatus === 'succeeded' && (
                <ul className="space-y-3">
                    {items.map((item) => (
                        <li
                            key={item._id}
                            className="glass-row flex items-center justify-between gap-4 px-4 py-3"
                        >
                            <div>
                                <p className="font-medium text-gray-900 dark:text-white">
                                    {item.name}
                                </p>
                                <p className="text-sm text-gray-600 dark:text-gray-300">
                                    {item.description}
                                </p>
                            </div>
                            <div className="flex gap-2 shrink-0">
                                <button
                                    onClick={() => setCurrentItem(item)}
                                    className="px-3 py-1.5 text-sm rounded-lg bg-white/50 dark:bg-white/10 border border-white/60 dark:border-white/10 text-cyan-800 dark:text-cyan-200 hover:bg-white/70 dark:hover:bg-white/20 transition-all duration-200"
                                >
                                    Update
                                </button>
                                <button
                                    onClick={() => handleDelete(item._id)}
                                    className="px-3 py-1.5 text-sm rounded-lg bg-rose-500/90 hover:bg-rose-500 text-white transition-all duration-200"
                                >
                                    Delete
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
            {itemStatus === 'failed' && <div className="glass-alert-error">{error}</div>}
        </div>
    );
}

export default ItemList;
