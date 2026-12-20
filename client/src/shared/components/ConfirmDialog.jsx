import Modal from './Modal';

function ConfirmDialog({ title, message, confirmLabel = 'Confirm', onConfirm, onCancel }) {
    return (
        <Modal title={title} onClose={onCancel}>
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-6">{message}</p>
            <div className="flex gap-3">
                <button
                    onClick={onConfirm}
                    className="flex-1 bg-rose-500/90 hover:bg-rose-500 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200"
                >
                    {confirmLabel}
                </button>
                <button
                    onClick={onCancel}
                    className="px-6 py-3 rounded-xl font-semibold bg-white/50 dark:bg-white/10 border border-white/60 dark:border-white/10 text-gray-700 dark:text-gray-200 hover:bg-white/70 dark:hover:bg-white/20 transition-all duration-200"
                >
                    Cancel
                </button>
            </div>
        </Modal>
    );
}

export default ConfirmDialog;
