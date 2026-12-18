import { useSyncExternalStore } from "react";
import { CreateManager } from "../../fileManagerSDK";
import { useWrapperData } from "../context/Wrapper";

function useSdkManager() {
    const { manager } = useWrapperData()
    // console.log("Manager created", manager.getRootId)
    const rootId = useSyncExternalStore(manager.subscribe, manager.getRootId);

    return {
        rootId,
        manager,
    }
}
export { useSdkManager }