import React, { useContext, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchItems, toggleCompletedLocally } from '../itemsSlice';
import axios from 'axios';
import AuthContext from '../../auth/context/AuthContext';
import ConfirmDialog from '../../../shared/components/ConfirmDialog';

function ItemList({ setCurrentItem }) {
    const dispatch = useDispatch();
    const items = useSelector((state) => state.items.items);
    const itemStatus = useSelector((state) => state.items.status);
    const error = useSelector((state) => state.items.error);
    const { user, loading, accessToken, authInitializing } = useContext(AuthContext);
    const [itemPendingDelete, setItemPendingDelete] = useState(null);
    const [tab, setTab] = useState('all'); // 'all' | 'done'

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
        } finally {
            setItemPendingDelete(null);
        }
    };

    const handleToggleCompleted = async (item) => {
        dispatch(toggleCompletedLocally(item._id)); // optimistic flip, see itemsSlice
        try {
            await axios.put(
                `${import.meta.env.VITE_API_URL}/items/${item._id}`,
                { completed: !item.completed },
                {
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                    },
                }
            );
        } catch (error) {
            console.error('Error updating item:', error);
            dispatch(toggleCompletedLocally(item._id)); // revert the optimistic flip
        }
    };

    // Done items sink to the bottom within whichever tab is active, so active
    // work stays on top; Array.sort is stable, so items keep the server's
    // name-sorted order within each group.
    const visibleItems = items
        .filter((item) => (tab === 'done' ? item.completed : true))
        .sort((a, b) => Number(a.completed) - Number(b.completed));

    const tabButtonClass = (isActive) =>
        `px-3 py-1.5 text-sm font-medium border-b-2 transition-colors ${
            isActive
                ? 'border-cyan-600 text-cyan-700 dark:text-cyan-300'
                : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
        }`;

    return (
        <div>
            <h2 className="text-lg font-medium mb-3 text-gray-800 dark:text-gray-100">Items</h2>

            <div className="flex mb-4 border-b border-white/50 dark:border-white/10">
                <button onClick={() => setTab('all')} className={tabButtonClass(tab === 'all')}>
                    All
                </button>
                <button onClick={() => setTab('done')} className={tabButtonClass(tab === 'done')}>
                    Done
                </button>
            </div>

            {itemStatus === 'loading' && (
                <div className="text-gray-600 dark:text-gray-300 text-sm">Loading...</div>
            )}
            {itemStatus === 'succeeded' && visibleItems.length === 0 && (
                <div className="text-sm text-gray-500 dark:text-gray-400">
                    {tab === 'done' ? 'No completed items yet.' : 'No items yet.'}
                </div>
            )}
            {itemStatus === 'succeeded' && visibleItems.length > 0 && (
                <ul className="space-y-3">
                    {visibleItems.map((item) => (
                        <li
                            key={item._id}
                            className={`glass-row flex items-center justify-between gap-4 px-4 py-3 transition-opacity duration-200 ${
                                item.completed ? 'opacity-60' : ''
                            }`}
                        >
                            <div className="flex items-start gap-3 min-w-0">
                                <input
                                    type="checkbox"
                                    checked={item.completed}
                                    onChange={() => handleToggleCompleted(item)}
                                    aria-label={
                                        item.completed
                                            ? 'Mark item as not done'
                                            : 'Mark item as done'
                                    }
                                    className="mt-1 h-4 w-4 accent-cyan-600 cursor-pointer shrink-0"
                                />
                                <div className="min-w-0">
                                    <div className="flex items-center gap-2">
                                        <p
                                            className={`font-medium text-gray-900 dark:text-white ${
                                                item.completed ? 'line-through' : ''
                                            }`}
                                        >
                                            {item.name}
                                        </p>
                                        <span
                                            className={`shrink-0 text-xs font-semibold px-2 py-0.5 rounded-full ${
                                                item.type === 'bug'
                                                    ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300'
                                                    : 'bg-cyan-100 text-cyan-700 dark:bg-cyan-500/10 dark:text-cyan-300'
                                            }`}
                                        >
                                            {item.type === 'bug' ? 'Bug' : 'Feature'}
                                        </span>
                                    </div>
                                    <p
                                        className={`text-sm text-gray-600 dark:text-gray-300 ${
                                            item.completed ? 'line-through' : ''
                                        }`}
                                    >
                                        {item.description}
                                    </p>
                                </div>
                            </div>
                            <div className="flex gap-2 shrink-0">
                                <button
                                    onClick={() => setCurrentItem(item)}
                                    aria-label="Edit item"
                                    title="Edit"
                                    className="p-2 rounded-lg bg-white/50 dark:bg-white/10 border border-white/60 dark:border-white/10 text-cyan-800 dark:text-cyan-200 hover:bg-white/70 dark:hover:bg-white/20 transition-all duration-200"
                                >
                                    <svg
                                        className="h-4 w-4"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                                        />
                                    </svg>
                                </button>
                                <button
                                    onClick={() => setItemPendingDelete(item)}
                                    aria-label="Delete item"
                                    title="Delete"
                                    className="p-2 rounded-lg bg-rose-500/90 hover:bg-rose-500 text-white transition-all duration-200"
                                >
                                    <svg
                                        className="h-4 w-4"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M6 7h12M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2m2 0v12a2 2 0 01-2 2H9a2 2 0 01-2-2V7h10z"
                                        />
                                    </svg>
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
            {itemStatus === 'failed' && <div className="glass-alert-error">{error}</div>}

            {itemPendingDelete && (
                <ConfirmDialog
                    title="Delete Item"
                    message={`Are you sure you want to delete "${itemPendingDelete.name}"? This can't be undone.`}
                    confirmLabel="Yes, Delete"
                    onConfirm={() => handleDelete(itemPendingDelete._id)}
                    onCancel={() => setItemPendingDelete(null)}
                />
            )}
        </div>
    );
}

export default ItemList;
