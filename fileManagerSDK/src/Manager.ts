import { SDKResult, SuccessResponse } from "../types";
import { isNullUndefined, isValideId, isValideString } from "../utils/Validation";
import { CustomStatusCode, Directories, StatusCode } from "../utils/enums";
import { ErrorResponse } from "../utils/response/ErrorResponse";
import { DirectoryType } from "../utils/types";
import { NodeRepository } from "./NodeRepository";
import { Config } from "./config"

type cb = () => void;
const EMPTY_UNDO_REDO_STATES = Object.freeze({ canUndo: false, canRedo: false });

const UNIQUE_FILE_NAME = "MANAGER";
class Manager {
    #nodesRepo: NodeRepository | null;
    #subsribers = new Set<cb>();
    #externalState = {
        node: ["Hello"]
    };
    #config: Config | null = null;
    static instanceCreated = false;
    static instance: Manager | null = null;
    public isCreated = false;

    constructor() {
        this.#config = new Config()
        this.#nodesRepo = new NodeRepository(this.#config);
        this.isCreated = true;
    }
    public create(name: string, type: DirectoryType, parentId: string) {
        // console.info(`[${UNIQUE_FILE_NAME}][create] before validation`, { name, type, parentId });
        const validate = this.#validateCreateParemeter(name, type, parentId, "both");
        // console.warn(`[${UNIQUE_FILE_NAME}][create]validaton result`, validate);
        if (!validate.success) {
            return validate;
        }
        const res = this.#nodesRepo?.create(name, type, parentId);
        // console.info(`[${UNIQUE_FILE_NAME}] [create] nodeRepo result`, res);
        if (!res?.success) return res;
        this.#updateState();
        this.#notify();
        return res;
    }
    public createRootDirectory(name: string, type: DirectoryType, parentId: string) {
        const validate = this.#validateCreateParemeter(name, type, parentId, "root");
        if (!validate.success) {
            return validate;
        }
        const res = this.#nodesRepo?.create(name, type, "root");
        if (!res?.success) return res;
        this.#updateState();
        this.#notify();
        return res;
    }
    public subscribe = (cb: cb) => {
        this.#subsribers.add(cb);
        // this.#notify();
        return () => {
            this.#subsribers.delete(cb);
        }
    }
    public getRootId = () => {
        // console.log("getRootId called", this.#nodesRepo?.rootNodeId)
        return this.#nodesRepo?.rootNodeId;
    }
    public getParticularNode = (id: string) => {
        return this.#nodesRepo?.mapIdToNode?.get(id);
    }
    public getAllNodes = () => {
        return new Map(this.#nodesRepo?.mapIdToNode)
    }
    public getAllFolders = () => {
        return new Map(this.#nodesRepo?.mapOfIdOfFolders);
    }
    public getUndoRedoStates = () => this.#nodesRepo?.getUndoRedoStates() ?? EMPTY_UNDO_REDO_STATES;
    public undo = () => {
        const result = this.#nodesRepo?.undo();
        if (!result?.success) return result;
        this.#notify();
        return result;
    }
    public redo = () => {
        const result = this.#nodesRepo?.redo();
        if (!result?.success) return result;
        this.#notify();
        return result;
    }
    public reName = (id: string, name: string) => {
        if (isNullUndefined(name) || !isValideString(name)) {
            return new ErrorResponse("Invalide name", StatusCode.BAD_REQUEST, CustomStatusCode.INVALID_NAME)
        }
        if (!isValideString(id) || !isValideId(id, this.#config?.idCreateType)) {
            return new ErrorResponse("Invalide Id", StatusCode.BAD_REQUEST, CustomStatusCode.INVALID_ID)
        }
        const res = this.#nodesRepo?.reName(id, name);
        // console.info(`[${UNIQUE_FILE_NAME}] [create] nodeRepo result`, res);
        if (!res?.success) return res;
        this.#updateState();
        this.#notify();
        return res;
    }
    public moveDirectory(changId: string, changeToId: string) {
        if (!isValideString(changId) || !isValideId(changeToId, this.#config?.idCreateType)) {
            return new ErrorResponse(`Invalide Id ${changId}`, StatusCode.BAD_REQUEST, CustomStatusCode.INVALID_MOVE_ID)
        }
        if (!isValideString(changeToId) || !isValideId(changeToId, this.#config?.idCreateType)) {
            return new ErrorResponse(`Invalide Id ${changeToId}`, StatusCode.BAD_REQUEST, CustomStatusCode.INVALID_MOVETO_ID)
        }
        const res = this.#nodesRepo?.moveDirectory(changId, changeToId);
        if (!res?.success) {
            return res;
        }
        this.#notify();
        return res;
    }
    public deleteDirectory = (id: string) => {
        if (!isValideString(id) || !isValideId(id, this.#config?.idCreateType)) {
            return new ErrorResponse("Invalid ID", StatusCode.BAD_REQUEST, CustomStatusCode.INVALID_ID);
        }
        const res = this.#nodesRepo?.deleteDirectory(id);
        if (!res?.success) return res;
        this.#notify();
        return res;
    }
    #notify(): void {
        for (const fun of this.#subsribers) {
            // console.log("Notify happen", fun)
            fun();
        }
    }
    #validateCreateParemeter(name: string, type: DirectoryType, parentId: string, validFor: string = "both") {
        // console.info(`[${UNIQUE_FILE_NAME}][validateCreateParemeter] validating name start`, !isValideString(name));

        if (isNullUndefined(name) || !isValideString(name)) {
            return new ErrorResponse("Invalide name", StatusCode.BAD_REQUEST, CustomStatusCode.INVALID_NAME)
        }
        // console.info(`[${UNIQUE_FILE_NAME}][validateCreateParemeter] valide name`);
        if (isNullUndefined(type) || !isValideString(type) || ![Directories.FILE, Directories.FOLDER]?.includes(type)) {
            return new ErrorResponse("Invalide type", StatusCode.BAD_REQUEST, CustomStatusCode.INVALID_DIRECTORY_TYPE)
        }
        // console.info(`[${UNIQUE_FILE_NAME}][validateCreateParemeter] valide type`);
        if (!isValideString(parentId) || (validFor === "both" && !isValideId(parentId, this.#config?.idCreateType)) || (validFor === "root" && parentId !== "root")) {
            return new ErrorResponse("Invalide parent", StatusCode.BAD_REQUEST, CustomStatusCode.INVALID_PARENT)
        }
        // console.info(`[${UNIQUE_FILE_NAME}][validateCreateParemeter] valide parentId`);
        return {
            success: true
        }
    }
    #updateState() {
        // This we handle in time or get data.
        // console.log("us called")
        this.#externalState = {
            ...this.#externalState,
            node: [...this.#externalState.node, "World"]
        }
        // console.log("us called", this.#externalState)
    }



    // public testUpdate = () => {
    //     this.#updateState();
    //     this.#notify()
    // }
    // create(//name , // type, //parentId(if / then root folder we have to manger), )
    // create(name,type,parentId){
    // Validate all fields
    // Send to node createFunction to create node 
    // perform reload on getStructre so new structure frontend get


    // }



}
function CreateManager() {
    // console.log("instanceCreated", Manager.instanceCreated)
    if (!Manager.instanceCreated) {
        Manager.instance = new Manager();
        Manager.instanceCreated = true;
        // return ;
    }
    return Manager.instance;
}

export { CreateManager }
