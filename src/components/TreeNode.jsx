import { useSyncExternalStore } from "react";
import { useWrapperData } from "../context/Wrapper";
import { CreateDirectory } from "./CreateDirectory";
import { RenameDirectory } from "./RenameDirectory";
import { MoveDirectory } from "./MoveDirectory";
import "./styles/TreeNode.css";

const TreeNode = ({ nodeId, level }) => {
    const { manager } = useWrapperData();
    const node = useSyncExternalStore(manager.subscribe, () => manager.getParticularNode(nodeId));
    const isRoot = nodeId === manager.getRootId();
    const nodeChildren = node?.childNodes ?? [];

    if (!node) return null;

    return (
        <div className="directoryTree" style={{ "--tree-level": level }}>
            <div className={`directoryTreeRow${level ? " directoryTreeRowNested" : ""}`}>
                <span className={`directoryTreeIcon directoryTreeIcon--${node.type}`} aria-hidden="true">
                    {node.type === "folder" ? "?" : "?"}
                </span>
                <span className="directoryTreeName">{node.name}</span>
                <div className="directoryTreeActions" aria-label={`${node.name} actions`}>
                    {node.type === "folder" && (
                        <CreateDirectory parentId={nodeId} parentName={node.name} />
                    )}
                    <RenameDirectory nodeId={nodeId} currentName={node.name} />
                    {!isRoot && <>
                        <MoveDirectory nodeId={nodeId} currentName={node.name} />
                        <button type="button" onClick={() => manager.deleteDirectory(nodeId)}>Delete</button>
                    </>}
                </div>
            </div>
            {node.type === "folder" && nodeChildren.length > 0 && (
                <div className="directoryTreeChildren">
                    {nodeChildren.map((child) => (
                        <TreeNode key={child.id} nodeId={child.id} level={level + 1} />
                    ))}
                </div>
            )}
        </div>
    );
};

export { TreeNode };


