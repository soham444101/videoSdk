import { useState } from "react";
import { Modal } from "./Modal";
import { CustomInput } from "./CustomInput";
import { CustomButton } from "./CustomButton";
import { useSdkManager } from "../hooks/useSdkManager";
import "./styles/CreateRoot.css";

function CreateRoot() {
    const { manager } = useSdkManager();
    const [isOpen, setIsOpen] = useState(false);
    const [value, setValue] = useState("");
    const [error, setError] = useState("");

    function creatRooTDirectory() {
        const name = value.trim();
        if (!name) {
            setError("Enter a name for the root folder.");
            return;
        }

        const result = manager.createRootDirectory(name, "folder", "root");
        if (!result?.success) {
            setError(result?.data?.message || "Could not create the root folder.");
            return;
        }

        setError("");
        setValue("");
        setIsOpen(false);
    }

    function Child() {
        return (
            <form className="rootChild" onSubmit={(event) => { event.preventDefault(); creatRooTDirectory(); }}>
                <h2>Create your root folder</h2>
                <p>Choose a name for the folder that will contain your files.</p>
                <label htmlFor="root-folder-name">Folder name</label>
                <CustomInput
                    id="root-folder-name"
                    value={value}
                    setValue={(nextValue) => { setValue(nextValue); setError(""); }}
                    placeholder="Enter folder name"
                />
                {error && <p role="alert">{error}</p>}
                <div className="rootChild__actions">
                    <CustomButton type="button" className="rootChild__cancel" onClick={() => setIsOpen(false)}>Cancel</CustomButton>
                    <CustomButton type="submit" disabled={!value.trim()}>Create folder</CustomButton>
                </div>
            </form>
        );
    }

    return (
        <section className="createRoot">
            <h2>No root folder yet</h2>
            <p>Create a root folder to start organizing your files.</p>
            <CustomButton onClick={() => { setError(""); setIsOpen(true); }}>Create root folder</CustomButton>
            <Modal onClose={() => setIsOpen(false)} isOpen={isOpen} showCancel={false}>
                <Child />
            </Modal>
        </section>
    );
}

export { CreateRoot };
