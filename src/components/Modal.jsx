import { useEffect, useRef } from "react";
import "./styles/Modal.css"

function Modal({ isOpen, onClose, children, showCancel = true }) {
    const dialogRef = useRef(null);

    useEffect(() => {
        const dialogState = dialogRef.current;
        // console.log("Modal called", { dialogState,isOpen })
        if (isOpen && !dialogState.open) {
            dialogState.showModal();
        } else if (!isOpen && dialogState.open) {
            dialogState.close();
        }
    }, [isOpen])
    return (
        <dialog ref={dialogRef} className="dialog">
            {children}
            {showCancel && <button type="button" onClick={onClose}>Cancel</button>}
        </dialog >
    )
}
export { Modal }
