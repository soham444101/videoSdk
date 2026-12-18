import { useSyncExternalStore } from "react";
import { useWrapperData } from "../context/Wrapper";

const TreeNode = ({ nodeId, level }) => {
    const { manager } = useWrapperData();
    console.log("manager", manager);
    const node = useSyncExternalStore(manager.subscribe, () => manager.getParticularNode(nodeId));
    const nodeChildren = node?.childNodeId
    console.log("node", node, node?.childNodeId?.length);
    return (<>
        <div style={{ paddingLeft: level * 10 }}>

            <p>{node?.name}</p>
            {/* <p>{nodeChildren?.length && "hello"}</p> */}
            {nodeChildren?.length &&
                nodeChildren?.map((value, id) =>
                (
                    <div>
                        <TreeNode
                            key={value?.id}
                            nodeId={value?.id | ""}
                            level={level + 1}
                        />
                    </div>
                )
                )
            }
        </div>

    </>)
}
export { TreeNode }