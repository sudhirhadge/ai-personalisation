import { Link, NavLink } from 'react-router-dom';
import UserMenu from './features/auth/components/UserMenu';
import ThemeToggle from './shared/components/ThemeToggle';

function SiteHeader() {
    return (
        <header className="sticky top-0 z-50 backdrop-blur-xl bg-white/30 dark:bg-white/5 border-b border-white/40 dark:border-white/10 px-6 py-4 flex justify-between items-center gap-4">
            <Link
                to="/"
                className="flex items-center gap-2 text-lg sm:text-xl font-semibold glass-text shrink-0"
            >
                <span aria-hidden="true">🎨</span>
                <span>AI Personalization</span>
            </Link>

            <nav className="flex items-center gap-3 sm:gap-4">
                <NavLink
                    to="/personalise"
                    className={({ isActive }) =>
                        `text-sm font-semibold px-3 py-2 rounded-xl transition-all duration-200 ${
                            isActive
                                ? 'bg-white/50 dark:bg-white/10 text-cyan-800 dark:text-cyan-200'
                                : 'text-gray-700 dark:text-gray-200 hover:bg-white/30 dark:hover:bg-white/10'
                        }`
                    }
                >
                    Personalize Now
                </NavLink>

                <NavLink
                    to="/ai-services"
                    className={({ isActive }) =>
                        `text-sm font-semibold px-3 py-2 rounded-xl transition-all duration-200 ${
                            isActive
                                ? 'bg-white/50 dark:bg-white/10 text-cyan-800 dark:text-cyan-200'
                                : 'text-gray-700 dark:text-gray-200 hover:bg-white/30 dark:hover:bg-white/10'
                        }`
                    }
                >
                    AI Services
                </NavLink>

                <ThemeToggle />

                <UserMenu />
            </nav>
        </header>
    );
}

export default SiteHeader;
