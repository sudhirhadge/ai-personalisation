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
        return <div>Loading user information...</div>;
    }

    if (!user) {
        return <div>Please log in to view your todo list.</div>;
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
            <h2>Items</h2>
            {itemStatus === 'loading' && <div>Loading...</div>}
            {itemStatus === 'succeeded' && (
                <ul>
                    {items.map((item) => (
                        <li key={item._id}>
                            {item.name}: {item.description}
                            <button onClick={() => handleDelete(item._id)}>Delete</button>
                            <button onClick={() => setCurrentItem(item)}>Update</button>
                        </li>
                    ))}
                </ul>
            )}
            {itemStatus === 'failed' && <div>{error}</div>}
        </div>
    );
}

export default ItemList;
