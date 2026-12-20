import { useContext } from 'react';
import AddItem from './components/AddItem';
import AuthCard from './components/AuthCard';
import AuthContext from './components/context/AuthContext';
import ItemList from './components/ItemList';
import UserInfo from './components/UserInfo';

export default function AppContent({ currentItem, setCurrentItem }) {
    const { user } = useContext(AuthContext);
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

                {/* Add Item */}
                <div className="glass-panel p-6">
                    <h2 className="text-lg font-medium mb-3 text-gray-800 dark:text-gray-100">
                        Manage Items
                    </h2>
                    <AddItem currentItem={currentItem} setCurrentItem={setCurrentItem} />
                </div>

                {/* Item List */}
                <div className="glass-panel p-6">
                    <ItemList setCurrentItem={setCurrentItem} />
                </div>
            </main>

            {/* FOOTER */}
            <footer className="relative z-10 backdrop-blur-xl bg-white/30 dark:bg-white/5 border-t border-white/40 dark:border-white/10 text-center text-sm text-gray-600 dark:text-gray-300 py-4">
                © {new Date().getFullYear()} Sudhir App • All rights reserved
            </footer>
        </div>
    );
}
