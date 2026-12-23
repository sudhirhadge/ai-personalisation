/**
 * Entry point for the AI Services journey (Text-to-Image / Image-to-Image).
 * Parallel to CreateSessionPage.tsx, not a reuse of it — this journey has no
 * product/SKU concept at all, so the form here is just an email field
 * instead of CreateSessionForm's wrapper-template picker.
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SuccessScreenPage from './SuccessScreenPage';
import { useCreateSession } from '../hooks/useCreateSession';
import { buildAiServicesNowUrl } from '../utils/personalizationLink';
import { isValidEmail } from '../utils/validation';

function AiServicesLandingPage() {
    const navigate = useNavigate();
    const createSession = useCreateSession();

    const [email, setEmail] = useState('');
    const [emailError, setEmailError] = useState<string | null>(null);

    if (createSession.isSuccess) {
        const { jwtToken } = createSession.data;
        return (
            <SuccessScreenPage
                sessionData={createSession.data}
                link={buildAiServicesNowUrl(jwtToken)}
                continueLabel="Start Generating"
                onContinue={() => navigate(`/ai-services-now?token=${jwtToken}`)}
                onCreateAnother={() => navigate('/ai-services')}
            />
        );
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!email) {
            setEmailError('Email is required');
            return;
        }
        if (!isValidEmail(email)) {
            setEmailError('Invalid email format');
            return;
        }
        setEmailError(null);
        createSession.mutate({ email });
    };

    return (
        <div className="min-h-screen watery-bg flex items-center py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-xl mx-auto w-full relative z-10">
                <div className="text-center mb-8">
                    <h1 className="text-4xl sm:text-5xl font-extrabold glass-text">
                        ✨ AI Services
                    </h1>
                    <p className="mt-4 text-xl text-gray-700 dark:text-white/90">
                        Generate images with AI — no product required
                    </p>
                </div>

                <div className="glass-panel p-8">
                    <div className="mb-6">
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                            Start Generating
                        </h2>
                        <p className="mt-2 text-gray-600 dark:text-gray-300">
                            Enter your email to begin — you&apos;ll choose Text-to-Image or
                            Image-to-Image next.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit}>
                        {createSession.error && (
                            <div className="glass-alert-error">{createSession.error.message}</div>
                        )}

                        <div className="mb-6">
                            <label
                                htmlFor="email"
                                className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2"
                            >
                                Email Address
                            </label>
                            <input
                                type="email"
                                id="email"
                                className="glass-input"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(e) => {
                                    setEmail(e.target.value);
                                    setEmailError(null);
                                }}
                                disabled={createSession.isPending}
                            />
                            {emailError && (
                                <div className="mt-2 text-sm text-red-600">{emailError}</div>
                            )}
                        </div>

                        <button
                            type="submit"
                            className="glass-btn-primary w-full"
                            disabled={createSession.isPending}
                        >
                            {createSession.isPending ? 'Creating Session...' : 'Continue'}
                        </button>
                    </form>
                </div>

                <p className="text-center text-gray-600 dark:text-white/70 text-sm mt-8">
                    Powered by AI Personalization Service
                </p>
            </div>
        </div>
    );
}

export default AiServicesLandingPage;
