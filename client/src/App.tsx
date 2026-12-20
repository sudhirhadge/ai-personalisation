import { useState } from 'react';
import { Provider } from 'react-redux';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import { store } from './store';

import { AuthProvider } from './components/context/AuthContext';
import AppContent from './AppContent';
import SiteHeader from './components/SiteHeader';

import './index.css';
import PersonaliseApp from './PersonaliseApp';

function HomePage() {
    const [currentItem, setCurrentItem] = useState(null);
    return <AppContent currentItem={currentItem} setCurrentItem={setCurrentItem} />;
}

function App() {
    return (
        <Provider store={store}>
            <AuthProvider>
                <Router>
                    <SiteHeader />
                    <Routes>
                        <Route path="/" element={<HomePage />} />
                    </Routes>
                    <PersonaliseApp />
                </Router>
            </AuthProvider>
        </Provider>
    );
}

export default App;
