import { useEffect, useState } from "react";
import { useWrapperData } from "../context/Wrapper";
import { Modal } from "./Modal";
import { CustomInput } from "./CustomInput";
import { CustomButton } from "./CustomButton";
import "./styles/TreeNode.css";

function RenameDirectory({ nodeId, currentName }) {
    const { manager } = useWrapperData();
    const [isOpen, setIsOpen] = useState(false);
    const [value, setValue] = useState(currentName);
    const [error, setError] = useState("");

    useEffect(() => {
        if (isOpen) setValue(currentName);
    }, [currentName, isOpen]);

    function renameDirectory(event) {
        event.preventDefault();
        const name = value.trim();
        if (!name) {
            setError("Enter a name.");
            return;
        }

        const result = manager.reName(nodeId, name);
        if (!result?.success) {
            setError(result?.data?.message || "Could not rename this item.");
            return;
        }

        setError("");
        setIsOpen(false);
    }

    return (
        <>
            <button type="button" onClick={() => { setError(""); setIsOpen(true); }}>Rename</button>
            <Modal onClose={() => setIsOpen(false)} isOpen={isOpen} showCancel={false}>
                <form className="directoryTreeForm" onSubmit={renameDirectory}>
                    <h2>Rename {currentName}</h2>
                    <label htmlFor={`rename-item-${nodeId}`}>New name</label>
                    <CustomInput
                        id={`rename-item-${nodeId}`}
                        value={value}
                        setValue={(nextValue) => { setValue(nextValue); setError(""); }}
                        placeholder="Enter a new name"
                    />
                    {error && <p className="directoryTreeError" role="alert">{error}</p>}
                    <div className="directoryTreeFormActions">
                        <CustomButton type="button" className="directoryTreeCancel" onClick={() => setIsOpen(false)}>Cancel</CustomButton>
                        <CustomButton type="submit" disabled={!value.trim() || value.trim() === currentName}>Save</CustomButton>
                    </div>
                </form>
            </Modal>
        </>
    );
}

export { RenameDirectory };


