import { useEffect } from "react";
import { useSdkManager } from "./hooks/useSdkManager";

function App() {
  // const [flag, setFlag] = useState(false)
  const { node, manager, initFail, message } = useSdkManager();
  useEffect(() => {
    let root = manager.createRootDirectory("folder1", "folder", "root");
    console.log("manager",manager.create);
    let child = manager.create("file1", "file", root?.data?.data?.id);
    console.log("root", root);
    console.log("child", child);
  }, [])
  return (
    <>
      <div>
        <h1>Working</h1>
        {Array.isArray(node) && node.map((value, index) => {
          return (
            <div key={index}>
              <p>Index {index}</p>
              <p>Value {value}</p>
            </div>
          )
        })}
        <button
          title="Add dummy change"
          onClick={manager.testUpdate}
          style={
            { height: 20 }
          }
        />
      </div>
    </>
  )
}

export default App
