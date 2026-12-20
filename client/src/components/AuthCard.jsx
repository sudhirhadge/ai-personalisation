import { useState } from 'react';
import Login from './Login';
import Register from './Register';

function AuthCard() {
    const [tab, setTab] = useState('login');

    return (
        <div className="max-w-md mx-auto w-full bg-white/40 dark:bg-white/5 backdrop-blur-md rounded-2xl shadow-lg border border-white/50 dark:border-white/10 p-6">
            {/* Tabs */}
            <div className="flex mb-6 border-b border-white/50 dark:border-white/10">
                <button
                    onClick={() => setTab('login')}
                    className={`flex-1 pb-2 font-medium transition-colors ${
                        tab === 'login'
                            ? 'border-b-2 border-cyan-600 text-cyan-700 dark:text-cyan-300'
                            : 'text-gray-500 dark:text-gray-400'
                    }`}
                >
                    Login
                </button>

                <button
                    onClick={() => setTab('register')}
                    className={`flex-1 pb-2 font-medium transition-colors ${
                        tab === 'register'
                            ? 'border-b-2 border-cyan-600 text-cyan-700 dark:text-cyan-300'
                            : 'text-gray-500 dark:text-gray-400'
                    }`}
                >
                    Register
                </button>
            </div>

            {/* Form */}
            {tab === 'login' ? <Login /> : <Register />}

            {/* Divider */}
            <div className="my-6 flex items-center">
                <div className="flex-1 h-px bg-white/60 dark:bg-white/10" />
                <span className="px-3 text-sm text-gray-500 dark:text-gray-400">OR</span>
                <div className="flex-1 h-px bg-white/60 dark:bg-white/10" />
            </div>

            {/* Social Login (dummy) */}
            <div className="space-y-3">
                <button className="w-full flex items-center justify-center gap-2 border border-white/60 dark:border-white/10 rounded-xl py-2 bg-white/30 dark:bg-white/5 hover:bg-white/50 dark:hover:bg-white/10 transition-colors">
                    🔵 Continue with Google
                </button>

                <button className="w-full flex items-center justify-center gap-2 border border-white/60 dark:border-white/10 rounded-xl py-2 bg-white/30 dark:bg-white/5 hover:bg-white/50 dark:hover:bg-white/10 transition-colors">
                    ⚫ Continue with GitHub
                </button>
            </div>
        </div>
    );
}

export default AuthCard;
