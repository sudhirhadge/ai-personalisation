import { useContext } from 'react';
import AuthContext from '../context/AuthContext';
import AuthCard from './AuthCard';
import UserInfo from './UserInfo';

function AuthSection() {
    const { user, loading, authInitializing } = useContext(AuthContext);

    if (authInitializing || loading) {
        return (
            <div className="text-gray-600 dark:text-gray-300 text-sm">
                Loading user information...
            </div>
        );
    }

    if (!user) {
        return (
            <div className="flex justify-center">
                <AuthCard />
            </div>
        );
    }

    return <UserInfo />;
}

export default AuthSection;
