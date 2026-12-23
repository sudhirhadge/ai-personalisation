/**
 * Rewrite of SuccessScreen.jsx. Shared by both the Wrapper and AI Services
 * journeys — each caller (CreateSessionPage / AiServicesLandingPage) builds
 * the deep link from sessionData.jwtToken via the right personalizationLink.ts
 * helper and passes in the concrete continue/back destinations, rather than
 * this component branching on which journey created the session. Builds the
 * link from jwtToken (not sessionData.personalizationLink) because the old
 * code split the token out of that string with
 * `personalizationLink.split('token=')[1]`, which was fragile and pointless
 * given jwtToken is already sitting right next to it in the same response.
 */
import CopyLinkButton from '../components/CopyLinkButton';
import type { CreateSessionResponse } from '../types/session';

interface SuccessScreenPageProps {
    sessionData: CreateSessionResponse;
    /** Deep link to continue into (e.g. /personalize-now?token=... or /ai-services-now?token=...). */
    link: string;
    /** Label for the primary continue button. */
    continueLabel: string;
    /** Called when the primary continue button is clicked. */
    onContinue: () => void;
    /** Called when "Create another session" is clicked. */
    onCreateAnother: () => void;
}

function SuccessScreenPage({
    sessionData,
    link,
    continueLabel,
    onContinue,
    onCreateAnother,
}: SuccessScreenPageProps) {
    return (
        <div className="min-h-screen watery-bg flex items-center py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-xl mx-auto w-full relative z-10">
                <div className="glass-panel p-8">
                    <div className="flex justify-center mb-6">
                        <div className="w-20 h-20 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full flex items-center justify-center">
                            <svg
                                className="w-10 h-10 text-white"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={3}
                                    d="M5 13l4 4L19 7"
                                />
                            </svg>
                        </div>
                    </div>

                    <div className="text-center mb-6">
                        <h1 className="text-3xl font-extrabold glass-text">Session Created!</h1>
                        <p className="mt-3 text-gray-600 dark:text-gray-300">
                            {sessionData.productSku ? (
                                <>
                                    Your personalization session for{' '}
                                    <span className="font-semibold text-gray-900 dark:text-white">
                                        {sessionData.productSku}
                                    </span>{' '}
                                    is ready
                                </>
                            ) : (
                                'Your AI generation session is ready'
                            )}
                        </p>
                    </div>

                    <div className="glass-alert-success">
                        <strong className="block">Success!</strong>
                        <span>A confirmation email has been sent to {sessionData.email}</span>
                    </div>

                    <div className="mb-6">
                        <p className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-3">
                            Your Personalization Link:
                        </p>

                        <div className="bg-white/30 dark:bg-white/5 border-2 border-dashed border-white/50 dark:border-white/10 rounded-lg p-4 mb-4">
                            <code className="text-sm text-cyan-700 dark:text-cyan-300 break-all">
                                {link}
                            </code>
                        </div>

                        <div className="mb-4">
                            <CopyLinkButton link={link} />
                        </div>

                        <button onClick={onContinue} className="glass-btn-primary w-full">
                            {continueLabel}
                        </button>
                    </div>

                    <div className="text-center">
                        <button
                            onClick={onCreateAnother}
                            className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 text-sm font-medium transition-colors"
                        >
                            ← Create another session
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default SuccessScreenPage;
