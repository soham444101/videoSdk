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
        <div className="tree-node" style={{ "--tree-level": level }}>
            <div className={`tree-node__row${level ? " tree-node__row--nested" : ""}`}>
                <span className={`tree-node__icon tree-node__icon--${node.type}`} aria-hidden="true">
                    {node.type === "folder" ? "▰" : "▤"}
                </span>
                <span className="tree-node__name">{node.name}</span>
                <div className="tree-node__actions" aria-label={`${node.name} actions`}>
                    {node.type === "folder" && (
                        <CreateDirectory parentId={nodeId} parentName={node.name} />
                    )}
                    <RenameDirectory nodeId={nodeId} currentName={node.name} />
                    {!isRoot && <>
                        <MoveDirectory nodeId={nodeId} currentName={node.name} />
                        <button type="button" disabled title="Delete is not available yet">Delete</button>
                    </>}
                </div>
            </div>
            {node.type === "folder" && nodeChildren.length > 0 && (
                <div className="tree-node__children">
                    {nodeChildren.map((child) => (
                        <TreeNode key={child.id} nodeId={child.id} level={level + 1} />
                    ))}
                </div>
            )}
        </div>
    );
};

export { TreeNode };
