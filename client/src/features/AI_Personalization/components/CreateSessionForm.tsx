/**
 * Rewrite of CreateSessionForm.jsx. Dedicated to the Wrapper Composite
 * journey only — email + a visual grid pick from useWrapperTemplates(),
 * since only wrapper-configured SKUs can ever use the WRAPPER_COMPOSITE
 * modes. Text-to-Image/Image-to-Image sessions (which don't involve a
 * product at all) are created via the separate AI Services journey
 * (pages/AiServicesLandingPage.tsx), not this form.
 */
import { useState } from 'react';
import { useWrapperTemplates } from '../hooks/useWrapperTemplates';
import { isValidEmail } from '../utils/validation';
import WrapperTemplatePicker from './WrapperTemplatePicker';

interface CreateSessionFormProps {
    onSubmit: (email: string, productSku: string) => void;
    isLoading: boolean;
    error: string | null;
}

function CreateSessionForm({ onSubmit, isLoading, error }: CreateSessionFormProps) {
    const { data: templates, isLoading: templatesLoading } = useWrapperTemplates();

    const [email, setEmail] = useState('');
    const [selectedTemplateSku, setSelectedTemplateSku] = useState<string | null>(null);
    const [validationErrors, setValidationErrors] = useState<{
        email?: string;
        productSku?: string;
    }>({});

    const productSku = selectedTemplateSku;

    const validate = (): boolean => {
        const errors: { email?: string; productSku?: string } = {};
        if (!email) {
            errors.email = 'Email is required';
        } else if (!isValidEmail(email)) {
            errors.email = 'Invalid email format';
        }
        if (!productSku) {
            errors.productSku = 'Please select a wrapper template';
        }
        setValidationErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate() || !productSku) return;
        onSubmit(email, productSku);
    };

    return (
        <form onSubmit={handleSubmit}>
            {error && <div className="glass-alert-error">{error}</div>}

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
                        setValidationErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    disabled={isLoading}
                />
                {validationErrors.email && (
                    <div className="mt-2 text-sm text-red-600">{validationErrors.email}</div>
                )}
            </div>

            <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-3">
                    Choose a product to personalize
                </label>

                {templatesLoading ? (
                    <p className="text-sm text-gray-500 dark:text-gray-400">Loading templates...</p>
                ) : (
                    <WrapperTemplatePicker
                        templates={templates || []}
                        selectedSku={selectedTemplateSku}
                        onSelect={(sku) => {
                            setSelectedTemplateSku(sku);
                            setValidationErrors((prev) => ({ ...prev, productSku: undefined }));
                        }}
                    />
                )}
                {validationErrors.productSku && (
                    <div className="mt-2 text-sm text-red-600">{validationErrors.productSku}</div>
                )}
            </div>

            <button type="submit" className="glass-btn-primary w-full" disabled={isLoading}>
                {isLoading ? 'Creating Session...' : 'Create Personalization Session'}
            </button>
        </form>
    );
}

export default CreateSessionForm;
