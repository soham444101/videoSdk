import { HistoryStack, Node, Operations, UndoRedoStates } from "../types";
import { smallAToZ } from "../utils/constant";
import { CustomStatusCode, StatusCode } from "../utils/enums";
import { ErrorResponse } from "../utils/response/ErrorResponse";
import { SuccessResponse } from "../utils/response/SuccessResponse";
import { DirectoryType } from "../utils/types";
import { Config } from "./config"
const UNIQUE_FILE_NAME = "NODEREPO"
export class NodeRepository {
    // Future when presite storage we manupulate this value
    readonly mapIdToNode: Map<string, Node> = new Map();
    readonly mapOfIdOfFolders: Map<string, string> = new Map();
    public rootNodeId: null | string = null;
    #config: Config | null = null;
    #undoStack: HistoryStack[] = []
    #reduStack: HistoryStack[] = []
    #undoRedoStates: UndoRedoStates = Object.freeze({ canUndo: false, canRedo: false });

    constructor(config: Config) {
        this.#config = config;
    }
    public getUndoRedoStates = () => this.#undoRedoStates;
    public undo() {
        const event = this.#undoStack.pop();
        if (!event) return new ErrorResponse("Nothing to undo.", StatusCode.BAD_REQUEST, CustomStatusCode.HISTORY_EMPTY);
        this.#applyEvent(event, "before");
        this.#reduStack.push(event);
        this.#updateUndoRedoStates();
        return new SuccessResponse([], `Undid ${event.event.toLowerCase().replace(/_/g, " ")}.`, StatusCode.OK);
    }
    public redo() {
        const event = this.#reduStack.pop();
        if (!event) return new ErrorResponse("Nothing to redo.", StatusCode.BAD_REQUEST, CustomStatusCode.HISTORY_EMPTY);
        this.#applyEvent(event, "after");
        this.#undoStack.push(event);
        this.#updateUndoRedoStates();
        return new SuccessResponse([], `Redid ${event.event.toLowerCase().replace(/_/g, " ")}.`, StatusCode.OK);
    }
    #recordHistory(event: HistoryStack) {
        this.#undoStack.push(Object.freeze({
            ...event,
            changes: Object.freeze(event.changes.map((change) => Object.freeze({ ...change }))),
            ...(event.rootChange ? { rootChange: Object.freeze({ ...event.rootChange }) } : {}),
        }));
        this.#reduStack = [];
        this.#updateUndoRedoStates();
    }
    #updateUndoRedoStates() {
        this.#undoRedoStates = Object.freeze({
            canUndo: this.#undoStack.length > 0,
            canRedo: this.#reduStack.length > 0,
        });
    }
    #applyEvent(event: HistoryStack, direction: "before" | "after") {
        for (const change of event.changes) {
            const node = change[direction];
            if (node === null) this.mapIdToNode.delete(change.id);
            else this.mapIdToNode.set(change.id, node);
        }
        if (event.rootChange) this.rootNodeId = event.rootChange[direction];
        this.#refreshFolderNames();
    }
    #refreshFolderNames() {
        this.mapOfIdOfFolders.clear();
        for (const [id, node] of this.mapIdToNode) {
            if (node.type === "folder") this.mapOfIdOfFolders.set(id, node.name);
        }
    }
    #creteNewId(): string {
        if (this.#config?.idCreateType === "cryptoId") {
            return this.#createIdUsingCrypto();
        } else {
            return this.#cretaIdUsingDate()
        }
    }
    #createIdUsingCrypto() {
        return globalThis.crypto.randomUUID()
    }
    #cretaIdUsingDate() {
        const date = Date.now();
        const randomLetter = this.#creteRandomLetter(4);
        return `${date}-${randomLetter}`
    }
    #creteRandomLetter(length: number = 4) {
        let suffix = "";

        for (let i = 0; i < length; i++) {
            suffix += smallAToZ[Math.floor(Math.random() * smallAToZ?.length)];
        }
        return suffix;
    }

    public create(name: string, type: DirectoryType, parentId: string) {
        // console.info(`[${UNIQUE_FILE_NAME}] [create] parameters`, { name, type, parentId });
        if (parentId === "root") {
            if (this.rootNodeId) {
                return new ErrorResponse("RootDirectory already exit: Currently we only support one root directory", StatusCode.CONFLICT, CustomStatusCode.ROOT_ALREADY_EXISTS);
            }
            if (type != "folder") {
                return new ErrorResponse(`Root Directory we only create Folder not ${type}`, StatusCode.BAD_REQUEST, CustomStatusCode.INVALID_NODE_TYPE);
            }
            const node = this.#createNode(name, type, "");
            const previousRootId = this.rootNodeId;
            const historyEvent: HistoryStack = {
                event: "CREATE_ROOT",
                changes: [{ id: node.id, before: null, after: node }],
                rootChange: { before: previousRootId, after: node.id },
            };
            this.mapIdToNode.set(node.id, node);
            this.rootNodeId = node.id;
            this.mapOfIdOfFolders.set(node.id, node.name);
            this.#recordHistory(historyEvent);
            return new SuccessResponse(node, `Successfully created ${type}`, StatusCode.CREATED);
        }

        const parent = this.mapIdToNode.get(parentId);
        if (!parent) {
            return new ErrorResponse("Parent ID not found", StatusCode.NOT_FOUND, CustomStatusCode.NODE_NOT_FOUND)
        }
        const node = this.#createNode(name, type, parentId);
        const updatedParent: Node = Object.freeze({
            ...parent,
            childNodes: Object.freeze([
                ...parent.childNodes,
                Object.freeze({ id: node.id, sortOrder: parent.maxSortNo + 1 }),
            ]),
            maxSortNo: parent.maxSortNo + 1,
        });
        const historyEvent: HistoryStack = {
            event: "CREATE",
            changes: [
                { id: parentId, before: parent, after: updatedParent },
                { id: node.id, before: null, after: node },
            ],
        };
        this.mapIdToNode.set(parentId, updatedParent);
        this.mapIdToNode.set(node.id, node);
        if (type === "folder") this.mapOfIdOfFolders.set(node.id, node.name);
        this.#recordHistory(historyEvent);
        return new SuccessResponse(node, `Successfully created ${type}`, StatusCode.CREATED);
    }
    #createNode(name: string, type: DirectoryType, parentId: string) {
        const id = this.#creteNewId();
        return Object.freeze({
            id,
            name: name,
            type: type,
            parentNodeId: parentId,
            maxSortNo: 0,
            childNodes: Object.freeze([]),
        }) as Node;
    }
    public reName(id: string, name: string) {
        const node = this.mapIdToNode.get(id)
        if (!node) {
            return new ErrorResponse("ID not found", StatusCode.NOT_FOUND, CustomStatusCode.NODE_NOT_FOUND)
        }
        if (node.name === name) {
            return new SuccessResponse([], `Name is already ${name}.`, StatusCode.OK);
        }
        const updatedNode: Node = Object.freeze({
            ...node,
            name: name
        });
        const historyEvent: HistoryStack = { event: "RENAME", changes: [{ id, before: node, after: updatedNode }] };
        this.mapIdToNode.set(id, updatedNode);
        if (node.type === "folder") this.mapOfIdOfFolders.set(node.id, name);
        this.#recordHistory(historyEvent);
        return new SuccessResponse([], `Successfuly rename to ${name}`, StatusCode.OK)
    }

    public deleteDirectory(id: string) {
        const node = this.mapIdToNode.get(id);
        if (!node) {
            return new ErrorResponse("ID not found", StatusCode.NOT_FOUND, CustomStatusCode.NODE_NOT_FOUND);
        }
        if (node.id === this.rootNodeId) {
            return new ErrorResponse("The root folder cannot be deleted.", StatusCode.FORBIDDEN, CustomStatusCode.ROOT_MOVE_FORBIDDEN);
        }

        const parent = this.mapIdToNode.get(node.parentNodeId);
        if (!parent) {
            return new ErrorResponse("Parent folder not found", StatusCode.NOT_FOUND, CustomStatusCode.NODE_NOT_FOUND);
        }

        const subtree: Node[] = [];
        const collectSubtree = (current: Node) => {
            for (const child of current.childNodes) {
                const childNode = this.mapIdToNode.get(child.id);
                if (childNode) collectSubtree(childNode);
            }
            subtree.push(current);
        };
        collectSubtree(node);

        const updatedParent: Node = Object.freeze({
            ...parent,
            childNodes: Object.freeze(parent.childNodes.filter((child) => child.id !== id)),
        });
        const changes = [
            { id: parent.id, before: parent, after: updatedParent },
            ...subtree.map((child) => ({ id: child.id, before: child, after: null })),
        ];
        const historyEvent: HistoryStack = {
            event: node.type === "file" ? "DELETE_FILE" : "DELETE_FOLDER",
            changes,
        };

        this.mapIdToNode.set(parent.id, updatedParent);
        for (const child of subtree) {
            this.mapIdToNode.delete(child.id);
            this.mapOfIdOfFolders.delete(child.id);
        }
        this.#recordHistory(historyEvent);
        return new SuccessResponse([], `Deleted ${node.name}.`, StatusCode.OK);
    }

    public moveDirectory(changId: string, changeToId: string) {
        const changNode = this.mapIdToNode?.get(changId);
        if (!changNode) {
            return new ErrorResponse(`Invalide Id ${changId}`, StatusCode.NOT_FOUND, CustomStatusCode.NODE_NOT_FOUND);
        }
        if (changNode?.id === this.rootNodeId) {
            return new ErrorResponse(`Can't move root folder: ${changNode.name}`, StatusCode.FORBIDDEN, CustomStatusCode.ROOT_MOVE_FORBIDDEN);
        }
        if (changNode.parentNodeId === changeToId) {
            return new SuccessResponse(
                [],
                "Node is already in the destination folder.",
                StatusCode.OK
            );
        }
        const changeToNode = this.mapIdToNode?.get(changeToId);
        if (!changeToNode) {
            return new ErrorResponse(`Invalide Id ${changeToId}`, StatusCode.NOT_FOUND, CustomStatusCode.NODE_NOT_FOUND);
        }
        if (changeToNode?.type !== "folder") {
            return new ErrorResponse(`Can't move to type: ${changeToNode.type}`, StatusCode.BAD_REQUEST, CustomStatusCode.INVALID_NODE_TYPE);
        }
        //  checkMove is appropriate
        const validation = this.#valideMoveDirectory(changId, changeToId);
        if (!validation.success) {
            return validation;
        }
        // move
        // 1. In changToNode add the new child data free
        // 2. In current parentNode present in changNode go to that node its possible (checked)
        // 3. remove the chageId from their child node.
        // 4. Add changToNode as a parentId in changeNode
        const tempParent = this.mapIdToNode?.get(changNode?.parentNodeId);
        if (!tempParent) {
            return new ErrorResponse(`ParentId field missing in ${changNode?.name}`, StatusCode.BAD_REQUEST, CustomStatusCode.INVALID_PARENT)
        }
        const updatedDestination: Node = Object.freeze({
            ...changeToNode,
            childNodes: Object.freeze([
                ...changeToNode.childNodes,
                Object.freeze({
                    id: changId,
                    sortOrder: changeToNode.maxSortNo + 1
                })
            ]),
            maxSortNo: changeToNode.maxSortNo + 1
        });
        const updatedSource: Node = Object.freeze({
            ...tempParent,
            childNodes: Object.freeze(tempParent.childNodes.filter(({ id }) => id !== changId)),
        });
        const updatedNode: Node = Object.freeze({
            ...changNode,
            parentNodeId: changeToId,
        });
        const historyEvent: HistoryStack = {
            event: "MOVE",
            changes: [
                { id: changId, before: changNode, after: updatedNode },
                { id: tempParent.id, before: tempParent, after: updatedSource },
                { id: changeToNode.id, before: changeToNode, after: updatedDestination },
            ],
        };
        this.mapIdToNode.set(changeToId, updatedDestination);
        this.mapIdToNode.set(tempParent.id, updatedSource);
        this.mapIdToNode.set(changId, updatedNode);
        this.#recordHistory(historyEvent);
        return new SuccessResponse([], `Move happen succefully`, StatusCode.OK);
    }
    #valideMoveDirectory(changId: string, changeToId: string) {
        if (changId === changeToId) {
            return new ErrorResponse(
                "Cannot move a folder into itself",
                StatusCode.BAD_REQUEST,
                CustomStatusCode.INVALID_MOVE
            );
        }
        const changNode = this.mapIdToNode?.get(changId);
        let movingNode = this.mapIdToNode?.get(changeToId);

        while (movingNode?.parentNodeId) {
            const parentNodeId = movingNode.parentNodeId;
            if (parentNodeId === changNode?.id) {
                return new ErrorResponse(`Unable to move ${changNode.name} to decendent folder`, StatusCode.BAD_REQUEST, CustomStatusCode.INVALID_MOVE);
            }
            movingNode = this.mapIdToNode?.get(parentNodeId);
        }
        if (movingNode?.id !== this.rootNodeId) {
            return new ErrorResponse(`SDK Issue while validation in time of move ${changNode?.id}`, StatusCode.INTERNAL_ERROR, CustomStatusCode.INTERNAL_ERROR);
        }
        //  Need tovalidate that name based
        return { success: true };
    }
    // #wrapperUndoRedo(event: Operations) {

    //     switch (event) {
    //         case "CREATE":



    //     }

    // }


}
