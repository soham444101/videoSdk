  import { useEffect, useSyncExternalStore } from "react";
  import { useSdkManager } from "./hooks/useSdkManager";
  import { useWrapperData } from "./context/Wrapper";
  import { CreateManager } from "../fileManagerSDK";
  import { TreeNode } from "./components/TreeNode";

  function App() {
    // const [flag, setFlag] = useState(false)
    const { rootId, manager } = useSdkManager();
    useEffect(() => {
      let root = manager.createRootDirectory("folder", "folder", "root");
      console.log("Root", root)
      console.log("-----------------------")
      if (root?.data?.data?.id) {
        let child = manager.create("file01", "file", root?.data?.data?.id);
        console.log("child", child)
        console.log("Rename is started");
        // let r = manager.reName(root?.data?.data?.id, "newFolderName")
        // console.log("Rename of folder done", r);
        // let c = manager.reName(child?.data?.data?.id, "newFileName")
        // console.log("Rename of file done", c);
        let r = manager.create("Nested folder", "folder", root?.data?.data?.id);
        console.log("Create nested  folder", r);
        let c = manager.moveDirectory(child?.data?.data?.id, r?.data?.data?.id);
        console.log("File moved of file done", c);
        console.log("Is move succ", manager.getAllNodes())
      }
    }, [])
    console.log("rootId", rootId)
    return (
      <>
        <div>
          <h1>Directory Manager</h1>
          {/* Header caintain heading and undo redo */}
          {/* Search bar component*/}
          {/* filter component */}
          {/* Tree component */}

          {(typeof rootId === "string" && rootId.length) ? <TreeNode nodeId={rootId} level={0} /> : null}
        </div>
      </>
    )
  }

  export default App
