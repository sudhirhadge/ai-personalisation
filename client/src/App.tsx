import { Provider } from 'react-redux';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import { store } from './store';

import { AuthProvider } from './features/auth/context/AuthContext';
import DashboardPage from './pages/DashboardPage';
import SiteHeader from './SiteHeader';
import { ToastProvider } from './shared/context/ToastContext';

import './index.css';
import AIPersonalizationRoutes from './features/AI_Personalization/routes';

function App() {
    return (
        <Provider store={store}>
            <ToastProvider>
                <AuthProvider>
                    <Router>
                        <SiteHeader />
                        <Routes>
                            <Route path="/" element={<DashboardPage />} />
                        </Routes>
                        <AIPersonalizationRoutes />
                    </Router>
                </AuthProvider>
            </ToastProvider>
        </Provider>
    );
}

export default App;
