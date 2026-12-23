/**
 * Rewrite of CreateSession.jsx. Session creation now goes through
 * useCreateSession (TanStack Query mutation) instead of a hand-rolled
 * isLoading/error/sessionData useState trio calling sessionApi directly.
 */
import { useNavigate } from 'react-router-dom';
import CreateSessionForm from '../components/CreateSessionForm';
import SuccessScreenPage from './SuccessScreenPage';
import { useCreateSession } from '../hooks/useCreateSession';
import { buildPersonalizeNowUrl } from '../utils/personalizationLink';

function CreateSessionPage() {
    const navigate = useNavigate();
    const createSession = useCreateSession();

    if (createSession.isSuccess) {
        const { jwtToken } = createSession.data;
        return (
            <SuccessScreenPage
                sessionData={createSession.data}
                link={buildPersonalizeNowUrl(jwtToken)}
                continueLabel="Personalize Now"
                onContinue={() => navigate(`/personalize-now?token=${jwtToken}`)}
                onCreateAnother={() => navigate('/personalise')}
            />
        );
    }

    return (
        <div className="min-h-screen watery-bg flex items-center py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-xl mx-auto w-full relative z-10">
                <div className="text-center mb-8">
                    <h1 className="text-4xl sm:text-5xl font-extrabold glass-text">
                        🎨 AI Personalization
                    </h1>
                    <p className="mt-4 text-xl text-gray-700 dark:text-white/90">
                        Create your personalized product experience
                    </p>
                </div>

                <div className="glass-panel p-8">
                    <div className="mb-6">
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                            Start Your Journey
                        </h2>
                        <p className="mt-2 text-gray-600 dark:text-gray-300">
                            Enter your details to create a personalized session
                        </p>
                    </div>

                    <CreateSessionForm
                        onSubmit={(email, productSku) =>
                            createSession.mutate({ email, productSku })
                        }
                        isLoading={createSession.isPending}
                        error={createSession.error?.message ?? null}
                    />
                </div>

                <p className="text-center text-gray-600 dark:text-white/70 text-sm mt-8">
                    Powered by AI Personalization Service
                </p>
            </div>
        </div>
    );
}

export default CreateSessionPage;
