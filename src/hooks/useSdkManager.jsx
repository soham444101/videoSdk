import { useSyncExternalStore } from "react";
import { CreateManager } from "../../fileManagerSDK";

const manager = CreateManager();
function useSdkManager() {
    // console.log("Manager created", manager)
    if (!manager.isCreated) return { initFail: false, message: "Fail to create manager" }
    const { node } = useSyncExternalStore(manager.subscribe, manager.getSnapshot);
    // console.log("Nodes", node)
    return {
        node,
        manager,
    }
}
export { useSdkManager }