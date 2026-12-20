import React, { useContext, useState } from 'react';
import axios from 'axios';
import AuthContext from '../context/AuthContext';

function Register() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState(null);
    const { user, login } = useContext(AuthContext);

    if (user) {
        return null;
    }

    const handleRegister = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`${import.meta.env.VITE_API_URL}/users/register`, {
                username,
                password,
            });

            // ✅ auto login after register
            await login(username, password);

            setError('');
        } catch (error) {
            setError(error.message);
        }
    };

    return (
        <form onSubmit={handleRegister} className="space-y-4">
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

            <button className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-semibold py-3 px-6 rounded-xl shadow-md shadow-cyan-900/20 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200">
                Register
            </button>
        </form>
    );
}

export default Register;
