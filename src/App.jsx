import { useSyncExternalStore } from "react";
import { useSdkManager } from "./hooks/useSdkManager";
import { useWrapperData } from "./context/Wrapper";
import { CreateManager } from "../fileManagerSDK";
import { TreeNode } from "./components/TreeNode";
import { CreateRoot } from "./components/CreateRoot";

function App() {
  // const [flag, setFlag] = useState(false)
  const { rootId, manager } = useSdkManager();
  const { canUndo, canRedo } = useSyncExternalStore(manager.subscribe, manager.getUndoRedoStates);
  // useEffect(() => {
  //   let root = manager.createRootDirectory("folder", "folder", "root");
  //   console.log("Root", root)
  //   console.log("-----------------------")
  //   if (root?.data?.data?.id) {
  //     let child = manager.create("file01", "file", root?.data?.data?.id);
  //     console.log("child", child)
  //     console.log("Rename is started");
  //     // let r = manager.reName(root?.data?.data?.id, "newFolderName")
  //     // console.log("Rename of folder done", r);
  //     // let c = manager.reName(child?.data?.data?.id, "newFileName")
  //     // console.log("Rename of file done", c);
  //     // let r1 = manager.create("Nested folder1", "folder", root?.data?.data?.id);
  //     // let r2 = manager.create("Nested folder2", "folder", r1?.data?.data?.id);
  //     // console.log("Create nested r1  folder", r1);
  //     // console.log("Create nested r2 folder", r2);
  //     // let c = manager.moveDirectory(r1?.data?.data?.id, r2?.data?.data?.id);
  //     // console.log("File moved of file done", c);
  //     // console.log("Is move succ", manager.getAllNodes())
  //   }
  // }, [])
  // console.log("rootId", rootId)
  // if (rootId) {
    //     let child = manager.create("file01", "file", root?.data?.data?.id);
    //     console.log("child", child)
    //     console.log("Rename is started");
    //     // let r = manager.reName(root?.data?.data?.id, "newFolderName")
    //     // console.log("Rename of folder done", r);
    //     // let c = manager.reName(child?.data?.data?.id, "newFileName")
    //     // console.log("Rename of file done", c);
    //     // let r1 = manager.create("Nested folder1", "folder", root?.data?.data?.id);
    //     // let r2 = manager.create("Nested folder2", "folder", r1?.data?.data?.id);
    //     // console.log("Create nested r1  folder", r1);
    //     // console.log("Create nested r2 folder", r2);
    //     // let c = manager.moveDirectory(r1?.data?.data?.id, r2?.data?.data?.id);
    //     // console.log("File moved of file done", c);
    //     // console.log("Is move succ", manager.getAllNodes())
    //   }

    return (
      <>
        <div>
          <h1>Directory Manager</h1>
          <header aria-label="History controls">
            <button type="button" onClick={manager.undo} disabled={!canUndo}>Undo</button>
            <button type="button" onClick={manager.redo} disabled={!canRedo}>Redo</button>
          </header>
          {/* Header caintain heading and undo redo */}
          {/* Search bar component*/}
          {/* filter component */}
          {/* Tree component */}

          {(typeof rootId === "string" && rootId.length) ? <TreeNode nodeId={rootId} level={0} /> : <CreateRoot />}
        </div>
      </>
    )
  }

  export default App
