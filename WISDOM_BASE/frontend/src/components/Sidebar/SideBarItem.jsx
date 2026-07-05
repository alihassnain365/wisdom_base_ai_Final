export default function SideBarItem({ active, label, meta, onClick }) {
    return (
        <button
            className={`sidebar-item ${active ? "active" : ""}`}
            onClick={onClick}
            type="button"
        >
            <span>{label}</span>
            {meta && <small>{meta}</small>}
        </button>
    );
}
