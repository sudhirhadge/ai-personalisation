/**
 * Parallel to PersonalizeNowPage.tsx for the AI Services journey
 * (Text-to-Image / Image-to-Image), not a reuse of it — the status-gating
 * logic genuinely differs here: Text-to-Image never needs an uploaded photo
 * (server/controllers/aiController.js only requires UPLOADED when the
 * mode's jobType.requiresOriginalImage is true), so this page shows the
 * uploader only for Image-to-Image instead of forcing it unconditionally.
 */
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import ImageUploader from '../components/ImageUploader';
import PromptInput from '../components/PromptInput';
import GenerationStatusPanel from '../components/GenerationStatusPanel';
import { useSession } from '../hooks/useSession';
import { useGenerateAI } from '../hooks/useGenerateAI';
import { setAuthToken } from '../hooks/useAuthToken';
import {
    PersonalizationWizardProvider,
    usePersonalizationWizard,
} from '../context/PersonalizationWizardContext';
import { GENERATION_MODE_LIST, GENERATION_MODES } from '../config/generationModes';

const AI_SERVICE_MODES = GENERATION_MODE_LIST.filter((config) => !config.requiresWrapperTemplate);

function ModeChooser() {
    const { selectedMode, selectMode } = usePersonalizationWizard();

    return (
        <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Choose a generation mode</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {AI_SERVICE_MODES.map((config) => (
                    <button
                        key={config.mode}
                        type="button"
                        onClick={() => selectMode(config.mode)}
                        className={`text-left p-4 rounded-lg border-2 transition-all duration-200 ${
                            selectedMode === config.mode
                                ? 'border-primary-600 ring-4 ring-primary-500/20'
                                : 'border-gray-200 hover:border-primary-400'
                        }`}
                    >
                        <div className="font-semibold text-gray-900">{config.label}</div>
                        <div className="text-sm text-gray-600 mt-1">{config.description}</div>
                    </button>
                ))}
            </div>
        </div>
    );
}

function GenerationConfigurator() {
    const { data: session } = useSession();
    const { selectedMode, reset } = usePersonalizationWizard();
    const generateAI = useGenerateAI();
    const [prompt, setPrompt] = useState('');

    if (!session || !selectedMode) return null;

    const modeConfig = GENERATION_MODES[selectedMode];
    const needsPhoto = selectedMode === 'IMAGE_TO_IMAGE';
    const hasPhoto = Boolean(session.originalImageUrl);
    const canGenerate =
        (!needsPhoto || hasPhoto) && (!modeConfig.hasPromptInput || prompt.trim().length > 0);

    return (
        <div className="bg-white rounded-xl shadow-lg p-6 mt-6">
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-semibold text-purple-900">{modeConfig.label}</h2>
                <button onClick={reset} className="text-sm text-gray-500 hover:text-gray-700">
                    ← Change mode
                </button>
            </div>

            {needsPhoto && (
                <div className="mb-4">
                    <ImageUploader />
                </div>
            )}

            {modeConfig.hasPromptInput && (
                <div className="mb-4">
                    <PromptInput
                        value={prompt}
                        onChange={setPrompt}
                        disabled={generateAI.isPending}
                    />
                </div>
            )}

            {generateAI.isError && (
                <div className="alert alert-error text-sm mb-4">{generateAI.error.message}</div>
            )}

            <button
                onClick={() => generateAI.mutate({ mode: selectedMode, prompt: prompt.trim() })}
                disabled={!canGenerate || generateAI.isPending}
                className="btn-primary"
            >
                {generateAI.isPending ? 'Starting...' : 'Generate'}
            </button>
        </div>
    );
}

function AiServicesWizard() {
    const { data: session } = useSession();
    const { selectedMode } = usePersonalizationWizard();
    if (!session) return null;

    if (
        session.status === 'PROCESSING' ||
        session.status === 'DONE' ||
        session.status === 'FAILED'
    ) {
        return (
            <div className="bg-white rounded-xl shadow-lg p-6 mt-6">
                <GenerationStatusPanel newSessionUrl="/ai-services" />
            </div>
        );
    }

    return (
        <>
            <div className="bg-white rounded-xl shadow-lg p-6 mt-6">
                <ModeChooser />
            </div>
            {selectedMode && <GenerationConfigurator />}
        </>
    );
}

function AiServicesPageContent() {
    const navigate = useNavigate();
    const { data: session, isLoading, isError } = useSession();

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-blue-50">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto" />
                    <p className="mt-4 text-gray-600">Loading session...</p>
                </div>
            </div>
        );
    }

    if (isError || !session) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-blue-50">
                <div className="text-center">
                    <div className="text-red-600 text-lg mb-4">
                        ❌ Failed to load session. Please use a valid link.
                    </div>
                    <button onClick={() => navigate('/ai-services')} className="btn-primary">
                        Create New Session
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 py-12 px-4">
            <div className="max-w-4xl mx-auto">
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-bold text-purple-900 mb-2">AI Services</h1>
                    <p className="text-gray-600">
                        Status: <span className="font-semibold">{session.status}</span>
                    </p>
                </div>

                <AiServicesWizard />
            </div>
        </div>
    );
}

function AiServicesPage() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const token = searchParams.get('token');

    useEffect(() => {
        if (token) {
            setAuthToken(token);
        }
    }, [token]);

    if (!token) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-blue-50">
                <div className="text-center">
                    <div className="text-red-600 text-lg mb-4">❌ Invalid or missing token</div>
                    <button onClick={() => navigate('/ai-services')} className="btn-primary">
                        Create New Session
                    </button>
                </div>
            </div>
        );
    }

    return (
        <PersonalizationWizardProvider>
            <AiServicesPageContent />
        </PersonalizationWizardProvider>
    );
}

export default AiServicesPage;
