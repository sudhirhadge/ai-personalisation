import { useEffect, useState } from 'react';

function ThemeToggle() {
    const [dark, setDark] = useState(localStorage.getItem('theme') === 'dark');

    useEffect(() => {
        const root = document.documentElement;

        if (dark) {
            root.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        } else {
            root.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        }
    }, [dark]);

    return (
        <button
            onClick={() => setDark(!dark)}
            className="px-3 py-2 rounded-xl border border-white/50 dark:border-white/10 bg-white/40 dark:bg-white/10 backdrop-blur-md text-gray-800 dark:text-white hover:bg-white/60 dark:hover:bg-white/20 transition-all duration-200"
        >
            {dark ? '🌙 Dark' : '☀️ Light'}
        </button>
    );
}

export default ThemeToggle;
