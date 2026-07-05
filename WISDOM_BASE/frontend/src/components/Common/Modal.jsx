import Button from "./Button";

export default function Modal({ title, children, isOpen, onClose }) {
    if (!isOpen) {
        return null;
    }

    return (
        <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
            <section
                aria-modal="true"
                className="modal"
                onMouseDown={(event) => event.stopPropagation()}
                role="dialog"
            >
                <header className="modal-header">
                    <h2>{title}</h2>
                    <Button aria-label="Close modal" onClick={onClose} size="small" variant="ghost">
                        x
                    </Button>
                </header>
                <div className="modal-body">
                    {children}
                </div>
            </section>
        </div>
    );
}
