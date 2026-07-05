import SideBarItem from "./SideBarItem";

const items = [
    { id: "chat", label: "Chat", meta: "Visual study notes" },
    { id: "memory", label: "Memory", meta: "Search and save" },
    { id: "quiz", label: "Quiz", meta: "From knowledge" },
    { id: "timeline", label: "Timeline", meta: "Learning history" },
];

export default function SideBar({ activeView, onChangeView }) {
    return (
        <aside className="sidebar">
            <div className="brand">
                <div className="brand-mark" aria-hidden="true">
                    <img alt="" src="/wisdom-logo.svg" />
                </div>
                <div>
                    <strong>Wisdom Base</strong>
                    <span>Second brain for students</span>
                </div>
            </div>

            <nav className="sidebar-nav" aria-label="Main navigation">
                {items.map((item) => (
                    <SideBarItem
                        active={activeView === item.id}
                        key={item.id}
                        label={item.label}
                        meta={item.meta}
                        onClick={() => onChangeView(item.id)}
                    />
                ))}
            </nav>

            <div className="sidebar-note">
                <strong>Study workspace</strong>
                <span>Capture ideas, recall context, and turn questions into clean notes.</span>
            </div>
        </aside>
    );
}
