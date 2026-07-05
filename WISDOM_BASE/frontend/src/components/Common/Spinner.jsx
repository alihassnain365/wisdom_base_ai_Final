export default function Spinner({ label = "Loading" }) {
    return (
        <span className="spinner-wrap" aria-label={label} role="status">
            <span className="spinner" />
        </span>
    );
}
