import { useContext, useState } from 'react';
import AuthContext from '../context/AuthContext';
import ConfirmDialog from '../../../shared/components/ConfirmDialog';

function UserMenu() {
    const { user, logout } = useContext(AuthContext);
    const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);

    if (!user) {
        return null;
    }

    return (
        <>
            <span className="hidden sm:inline text-sm text-gray-700 dark:text-gray-200">
                Welcome {user.username}
            </span>
            <button
                className="bg-rose-500/90 hover:bg-rose-500 text-white text-sm font-semibold py-2 px-3 rounded-xl transition-all duration-200"
                onClick={() => setIsLogoutConfirmOpen(true)}
            >
                Logout
            </button>

            {isLogoutConfirmOpen && (
                <ConfirmDialog
                    title="Logout"
                    message="Are you sure you want to logout?"
                    confirmLabel="Yes, Logout"
                    onConfirm={async () => {
                        setIsLogoutConfirmOpen(false);
                        await logout();
                    }}
                    onCancel={() => setIsLogoutConfirmOpen(false)}
                />
            )}
        </>
    );
}

export default UserMenu;
