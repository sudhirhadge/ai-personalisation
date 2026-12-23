/**
 * Renders the wrapper modes from GENERATION_MODES as selectable cards.
 * Mounted only from the Wrapper Composite journey (PersonalizeNowPage),
 * which always starts from a session whose productSku was picked from the
 * wrapper-templates catalog — so both wrapper modes are always valid here.
 * Text-to-Image/Image-to-Image live in their own AI Services journey
 * (pages/AiServicesPage.tsx) and are never offered by this component.
 */
import { GENERATION_MODE_LIST } from '../config/generationModes';
import { useSession } from '../hooks/useSession';
import { usePersonalizationWizard } from '../context/PersonalizationWizardContext';

function ModeSelector() {
    const { data: session } = useSession();
    const { selectedMode, selectMode } = usePersonalizationWizard();

    if (!session) return null;

    const availableModes = GENERATION_MODE_LIST.filter((config) => config.requiresWrapperTemplate);

    return (
        <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Choose a generation mode</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {availableModes.map((config) => (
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

export default ModeSelector;
