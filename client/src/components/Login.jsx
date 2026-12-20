import { useContext, useState } from 'react';
import { useDispatch } from 'react-redux';
import AuthContext from '../components/context/AuthContext';
import { fetchItems } from '../features/items/itemsSlice';

function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const { user, login, error, logout, accessToken } = useContext(AuthContext);
    const dispatch = useDispatch();
    const handleLogin = async (e) => {
        e.preventDefault();
        await login(username, password);
        // refresh user item List
        dispatch(fetchItems(accessToken));
    };

    if (user) {
        return (
            <button
                className="w-full bg-rose-500/90 hover:bg-rose-500 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200"
                onClick={async () => await logout()}
            >
                Logout
            </button>
        );
    }

    return (
        <form onSubmit={handleLogin} className="space-y-4">
            <input
                className="glass-input"
                type="text"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
            />

            <input
                className="glass-input"
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
            />

            {error && <div className="glass-alert-error !mb-0 text-sm">{error}</div>}

            <button className="glass-btn-primary w-full">Login</button>
        </form>
    );
}
export default Login;
