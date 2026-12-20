import React, { useContext } from 'react';
import AuthContext from './context/AuthContext';

function UserInfo() {
    const { user, loading, logout } = useContext(AuthContext);

    if (loading) {
        return (
            <div className="text-gray-600 dark:text-gray-300 text-sm">
                Loading user information...
            </div>
        );
    }

    if (!user) {
        return (
            <div className="text-gray-600 dark:text-gray-300 text-sm">
                Please log in to view user information.
            </div>
        );
    }

    return (
        <div className="text-gray-800 dark:text-gray-100 flex items-center justify-between">
            <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Logged in as</p>
                <p className="text-lg font-semibold">{user.username}</p>
            </div>
            <button
                className="bg-rose-500/90 hover:bg-rose-500 text-white font-semibold py-2 px-4 rounded-xl transition-all duration-200"
                onClick={async () => await logout()}
            >
                Logout
            </button>
        </div>
    );
}

export default UserInfo;
