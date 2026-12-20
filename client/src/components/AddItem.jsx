import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { useDispatch } from 'react-redux';
import { fetchItems } from '../features/items/itemsSlice';
import AuthContext from './context/AuthContext';

function AddItem({ currentItem, setCurrentItem }) {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const { user, accessToken } = useContext(AuthContext);
    const dispatch = useDispatch();

    useEffect(() => {
        if (currentItem) {
            setName(currentItem.name);
            setDescription(currentItem.description);
        }
    }, [currentItem]);

    const handleAddItem = async (e) => {
        e.preventDefault();
        if (!accessToken) {
            console.error('User not logged in');
            return;
        }
        try {
            if (currentItem) {
                // Update existing item
                await axios.put(
                    `${import.meta.env.VITE_API_URL}/items/${currentItem._id}`,
                    { name, description },
                    {
                        headers: {
                            Authorization: `Bearer ${accessToken}`,
                        },
                    }
                );
                console.log('Item updated');
            } else {
                // Add new item
                await axios.post(
                    `${import.meta.env.VITE_API_URL}/items`,
                    { name, description },
                    {
                        headers: {
                            Authorization: `Bearer ${accessToken}`,
                        },
                    }
                );
                console.log('Item added');
            }
            dispatch(fetchItems(accessToken));
            setCurrentItem(null); // Clear the form
            setName('');
            setDescription('');
        } catch (error) {
            console.error('Error adding/updating item:', error);
        }
    };

    if (!user) {
        return (
            <div className="text-gray-600 dark:text-gray-300 text-sm">
                Please log in to add items.
            </div>
        );
    }

    return (
        <form onSubmit={handleAddItem} className="space-y-4">
            <input
                type="text"
                className="glass-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Item Name"
            />
            <input
                type="text"
                className="glass-input"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Item Description"
            />
            <button type="submit" className="glass-btn-primary w-full">
                {currentItem ? 'Update Item' : 'Add Item'}
            </button>
        </form>
    );
}

export default AddItem;
