export default function Button({
    children,
    className = "",
    variant = "primary",
    size = "medium",
    type = "button",
    ...props
}) {
    return (
        <button
            className={`button button-${variant} button-${size} ${className}`}
            type={type}
            {...props}
        >
            {children}
        </button>
    );
}
