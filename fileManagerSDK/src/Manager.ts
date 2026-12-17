import { Nodes } from "./Nodes";

type cb = () => void;
let instanceCreated = false;
let instance: Manager | null = null;
class Manager {
    private nodes
    private subsribers = new Set<cb>();
    private externalState = {
        node: ["Hello"]
    };
    public isCreated = false;
    constructor() {
        this.nodes = new Nodes();
        this.isCreated = true;
    }

    public subscribe = (cb: cb) => {
        this.subsribers.add(cb);
        // this.notify();
        return () => {
            this.subsribers.delete(cb);
        }
    }
    public getSnapshot = () => {
        return this.externalState;
    }
    private notify(): void {
        for (const fun of this.subsribers) {
            console.log("Notify happen", fun)
            fun();
        }
    }
    public testUpdate = () => {
        this.updateState();
        this.notify()
    }

    private updateState() {
        console.log("us called")
        this.externalState = {
            ...this.externalState,
            node: [...this.externalState.node, "World"]
        }
        console.log("us called", this.externalState)
    }



    // create(//name , // type, //parentId(if / then root folder we have to manger), )
    // create(name,type,parentId){
    // Validate all fields
    // Send to node createFunction to create node 
    // perform reload on getStructre so new structure frontend get


    // }
    // 
    // reload(){

    // }



}
function CreateManager() {
    console.log("instanceCreated", instanceCreated)
    if (!instanceCreated) {
        instance = new Manager();
        instanceCreated = true;
        return instance;
    }
    return instance;
}

export { CreateManager }