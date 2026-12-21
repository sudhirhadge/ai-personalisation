import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { useDispatch } from 'react-redux';
import { fetchItems } from '../itemsSlice';
import AuthContext from '../../auth/context/AuthContext';

function AddItem({ currentItem, setCurrentItem, onDone }) {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [type, setType] = useState('feature');
    const { user, accessToken } = useContext(AuthContext);
    const dispatch = useDispatch();

    useEffect(() => {
        if (currentItem) {
            setName(currentItem.name);
            setDescription(currentItem.description);
            setType(currentItem.type || 'feature');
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
                    { name, description, type },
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
                    { name, description, type },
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
            setType('feature');
            onDone?.();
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
            <div className="flex gap-2" role="radiogroup" aria-label="Item type">
                <button
                    type="button"
                    role="radio"
                    aria-checked={type === 'feature'}
                    onClick={() => setType('feature')}
                    className={`flex-1 py-2 rounded-xl text-sm font-semibold border transition-all duration-200 ${
                        type === 'feature'
                            ? 'bg-cyan-500/90 border-cyan-500 text-white'
                            : 'bg-white/50 dark:bg-white/10 border-white/60 dark:border-white/10 text-gray-700 dark:text-gray-200 hover:bg-white/70 dark:hover:bg-white/20'
                    }`}
                >
                    Feature
                </button>
                <button
                    type="button"
                    role="radio"
                    aria-checked={type === 'bug'}
                    onClick={() => setType('bug')}
                    className={`flex-1 py-2 rounded-xl text-sm font-semibold border transition-all duration-200 ${
                        type === 'bug'
                            ? 'bg-rose-500/90 border-rose-500 text-white'
                            : 'bg-white/50 dark:bg-white/10 border-white/60 dark:border-white/10 text-gray-700 dark:text-gray-200 hover:bg-white/70 dark:hover:bg-white/20'
                    }`}
                >
                    Bug
                </button>
            </div>
            <div className="flex gap-3">
                <button type="submit" className="glass-btn-primary flex-1">
                    {currentItem ? 'Update Item' : 'Add Item'}
                </button>
                <button
                    type="button"
                    onClick={() => {
                        setCurrentItem(null);
                        onDone?.();
                    }}
                    className="px-6 py-3 rounded-xl font-semibold bg-white/50 dark:bg-white/10 border border-white/60 dark:border-white/10 text-gray-700 dark:text-gray-200 hover:bg-white/70 dark:hover:bg-white/20 transition-all duration-200"
                >
                    Cancel
                </button>
            </div>
        </form>
    );
}

export default AddItem;
