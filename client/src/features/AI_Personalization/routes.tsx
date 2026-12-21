/**
 * AI Personalization feature routes.
 *
 * Mounted alongside the legacy DashboardPage homepage by App.tsx, which owns the
 * single top-level Router. These paths are absolute (not nested under a
 * parent Route) so that /personalize-now stays unprefixed — it's the public
 * deep link embedded in session JWTs (see personalizationLink.ts) and must
 * not move.
 */
import { Route, Routes } from 'react-router-dom';
import CreateSessionPage from './pages/CreateSessionPage';
import PersonalizeNowPage from './pages/PersonalizeNowPage';

function AIPersonalizationRoutes() {
    return (
        <Routes>
            <Route path="/personalise" element={<CreateSessionPage />} />
            <Route path="/personalize-now" element={<PersonalizeNowPage />} />
        </Routes>
    );
}

export default AIPersonalizationRoutes;
