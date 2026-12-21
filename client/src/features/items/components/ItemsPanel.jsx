import { useState } from 'react';
import Modal from '../../../shared/components/Modal';
import AddItem from './AddItem';
import ItemList from './ItemList';

function ItemsPanel() {
    const [currentItem, setCurrentItem] = useState(null);
    const [isItemModalOpen, setIsItemModalOpen] = useState(false);

    const openAddItemModal = () => {
        setCurrentItem(null);
        setIsItemModalOpen(true);
    };

    const openEditItemModal = (item) => {
        setCurrentItem(item);
        setIsItemModalOpen(true);
    };

    const closeItemModal = () => {
        setIsItemModalOpen(false);
        setCurrentItem(null);
    };

    return (
        <>
            <div className="glass-panel p-6">
                <div className="flex items-center justify-between mb-3">
                    <h2 className="text-lg font-medium text-gray-800 dark:text-gray-100">
                        Manage Featurs/Bugs
                    </h2>
                    <button
                        onClick={openAddItemModal}
                        aria-label="Add item"
                        title="Add item"
                        className="p-2 rounded-full bg-gradient-to-r from-cyan-500 to-teal-600 text-white shadow-md shadow-cyan-900/20 hover:from-cyan-400 hover:to-teal-500 hover:shadow-lg transition-all duration-200"
                    >
                        <svg
                            className="h-5 w-5"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                        >
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                        </svg>
                    </button>
                </div>
                <ItemList setCurrentItem={openEditItemModal} />
            </div>

            {isItemModalOpen && (
                <Modal title={currentItem ? 'Edit Item' : 'Add Item'} onClose={closeItemModal}>
                    <AddItem
                        currentItem={currentItem}
                        setCurrentItem={setCurrentItem}
                        onDone={closeItemModal}
                    />
                </Modal>
            )}
        </>
    );
}

export default ItemsPanel;
