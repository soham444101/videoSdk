import { useState } from "react";
import { useWrapperData } from "../context/Wrapper";
import { Modal } from "./Modal";
import { CustomInput } from "./CustomInput";
import { CustomButton } from "./CustomButton";
import "./styles/TreeNode.css";

function CreateDirectory({ parentId, parentName }) {
    const { manager } = useWrapperData();
    const [isOpen, setIsOpen] = useState(false);
    const [value, setValue] = useState("");
    const [type, setType] = useState("folder");
    const [error, setError] = useState("");

    function createDirectory(event) {
        event.preventDefault();
        const name = value.trim();
        if (!name) {
            setError("Enter a name.");
            return;
        }

        const result = manager.create(name, type, parentId);
        if (!result?.success) {
            setError(result?.data?.message || "Could not create this item.");
            return;
        }

        setValue("");
        setType("folder");
        setError("");
        setIsOpen(false);
    }

    return (
        <>
            <button type="button" onClick={() => { setError(""); setIsOpen(true); }}>Create</button>
            <Modal onClose={() => setIsOpen(false)} isOpen={isOpen} showCancel={false}>
                <form className="directoryTreeForm" onSubmit={createDirectory}>
                    <h2>Create in {parentName}</h2>
                    <label htmlFor={`item-name-${parentId}`}>Name</label>
                    <CustomInput
                        id={`item-name-${parentId}`}
                        value={value}
                        setValue={(nextValue) => { setValue(nextValue); setError(""); }}
                        placeholder="Enter a name"
                    />
                    <label htmlFor={`item-type-${parentId}`}>Type</label>
                    <select id={`item-type-${parentId}`} value={type} onChange={(event) => setType(event.target.value)}>
                        <option value="folder">Folder</option>
                        <option value="file">File</option>
                    </select>
                    {error && <p className="directoryTreeError" role="alert">{error}</p>}
                    <div className="directoryTreeFormActions">
                        <CustomButton type="button" className="directoryTreeCancel" onClick={() => setIsOpen(false)}>Cancel</CustomButton>
                        <CustomButton type="submit" disabled={!value.trim()}>Create</CustomButton>
                    </div>
                </form>
            </Modal>
        </>
    );
}

export { CreateDirectory };


