import { useState } from "react";



function CustomInput({ value ,setValue,placeholder = "Enter", type = "text", disabled = false }) {
    return (
        <input
            placeholder={placeholder}
            type={type}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            required
            autoFocus
            disabled={disabled}
        />

    )
}
export { CustomInput }