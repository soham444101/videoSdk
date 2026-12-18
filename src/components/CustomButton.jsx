import "./styles/CustomButton.css"


function CustomButton({
    children,
    type = "button",
    onClick,
    disabled = false,
    className = "",
    ...props
}) {
    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled}
            className={`custom-button ${className}`}
            {...props}
        >
            {children}
        </button>
    );
}
export { CustomButton }