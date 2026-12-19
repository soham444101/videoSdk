import { useState } from "react";
import { useWrapperData } from "../context/Wrapper";
import { Modal } from "./Modal";
import { CustomButton } from "./CustomButton";
import AllNodeData from "./memoCode/AllNodeData";
import "./styles/TreeNode.css";

function MoveDirectory({ nodeId, currentName }) {
    const { manager } = useWrapperData();
    const [isOpen, setIsOpen] = useState(false);
    const [folders, setFolders] = useState([]);
    const [destinationId, setDestinationId] = useState("");
    const [error, setError] = useState("");

    function loadFolders() {
        const folders = manager.getAllFolders();
        const folderOptions = Array.from(folders, ([id, name]) => ({ id, name, canMove: true }));
        setFolders(folderOptions);
        setDestinationId("");
        setError("");
        setIsOpen(true);
    }

    function moveDirectory(event) {
        event.preventDefault();
        if (!destinationId) {
            setError("Choose a destination folder.");
            return;
        }
        const result = manager.moveDirectory(nodeId, destinationId);
        // console.log("result", result);
        if (!result?.success) {
            setError(result?.data?.message || "Could not move this item.");
            return;
        }
        setIsOpen(false);
        setDestinationId("");
    }

    return (
        <>
            <button type="button" onClick={loadFolders}>Move</button>
            <Modal onClose={() => setIsOpen(false)} isOpen={isOpen} showCancel={false}>
                <form className="directoryTreeForm" onSubmit={moveDirectory}>
                    <h2>Move {currentName}</h2>
                    <p className="directoryTreeDescription">Choose a destination from all available folders.</p>
                    <label htmlFor={`move-destination-${nodeId}`}>Destination folder</label>
                    <AllNodeData id={`move-destination-${nodeId}`} folders={folders} value={destinationId} onChange={setDestinationId} />
                    {folders.length === 0 && <p>No folders are available.</p>}
                    {error && <p className="directoryTreeError" role="alert">{error}</p>}
                    <div className="directoryTreeFormActions">
                        <CustomButton type="button" className="directoryTreeCancel" onClick={() => setIsOpen(false)}>Cancel</CustomButton>
                        <CustomButton type="submit" disabled={!destinationId}>Move</CustomButton>
                    </div>
                </form>
            </Modal>
        </>
    );
}

export { MoveDirectory };


