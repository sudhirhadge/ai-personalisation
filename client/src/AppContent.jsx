import { useContext, useState } from 'react';
import AddItem from './features/items/components/AddItem';
import AuthCard from './features/auth/components/AuthCard';
import AuthContext from './features/auth/context/AuthContext';
import ItemList from './features/items/components/ItemList';
import Modal from './shared/components/Modal';
import UserInfo from './features/auth/components/UserInfo';

export default function AppContent({ currentItem, setCurrentItem }) {
    const { user } = useContext(AuthContext);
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
        <div className="min-h-screen flex flex-col watery-bg">
            {/* MAIN */}
            <main className="relative z-10 flex-1 max-w-6xl mx-auto w-full p-6 space-y-6">
                <h1 className="text-2xl font-bold glass-text">Dashboard</h1>

                {/* Auth Section */}
                <div className="glass-panel text-gray-800 dark:text-gray-100 p-6">
                    <h2 className="text-lg font-medium mb-3">User Access</h2>

                    {!user ? (
                        <div className="flex justify-center">
                            <AuthCard />
                        </div>
                    ) : (
                        <UserInfo />
                    )}
                </div>

                {/* Manage Items */}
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
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M12 4v16m8-8H4"
                                />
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
            </main>

            {/* FOOTER */}
            <footer className="relative z-10 backdrop-blur-xl bg-white/30 dark:bg-white/5 border-t border-white/40 dark:border-white/10 text-center text-sm text-gray-600 dark:text-gray-300 py-4">
                © {new Date().getFullYear()} Sudhir App • All rights reserved
            </footer>
        </div>
    );
}
