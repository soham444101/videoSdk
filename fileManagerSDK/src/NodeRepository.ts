import { childNodes, Node } from "../types";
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

    constructor(config: Config) {
        this.#config = config;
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
        console.info(`[${UNIQUE_FILE_NAME}] [create] parameters`, { name, type, parentId });

        if (parentId === "root") {
            if (this.rootNodeId) {
                return new ErrorResponse("RootDirectory already exit: Currently we only support one root directory", StatusCode.CONFLICT, CustomStatusCode.ROOT_ALREADY_EXISTS);
            }
            // id creation 
            // from a default node
            // add that node to map
            // response return
            if (type != "folder") {
                return new ErrorResponse(`Root Directory we only create Folder not ${type}`, StatusCode.BAD_REQUEST, CustomStatusCode.INVALID_NODE_TYPE);
            }
            const { id, node } = this.#createAndSetNode(name, type, "");
            console.info(`[${UNIQUE_FILE_NAME}] [create]  after creat node`, this.mapIdToNode?.get(id));
            this.rootNodeId = id;
            if (node?.type === "folder") {
                this.mapOfIdOfFolders?.set(node?.id,
                    node?.name
                );
            }
            return new SuccessResponse(
                this.mapIdToNode?.get(id),
                `SuccessFuly created ${type}`,
                StatusCode.CREATED
            )
        }

        if (!this.mapIdToNode?.has(parentId)) {
            return new ErrorResponse("Parent ID not found", StatusCode.NOT_FOUND, CustomStatusCode.NODE_NOT_FOUND)
        }
        const { id, node } = this.#createAndSetNode(name, type, parentId);
        // this.mapIdToNode.set(id, node);
        console.info(`[${UNIQUE_FILE_NAME}] [create]  after creat node`, this.mapIdToNode.get(id));
        if (node?.type === "folder") {
            this.mapOfIdOfFolders?.set(node?.id,
                node?.name
            );
        }
        return new SuccessResponse(
            this.mapIdToNode?.get(id),
            `SuccessFuly created ${type}`,
            StatusCode.CREATED
        )

    }
    #createAndSetNode(name: string, type: DirectoryType, parentId: string) {
        const id = this.#creteNewId();
        const node: Node = Object.freeze({
            id: id,
            name: name,
            type: type,
            parentNodeId: parentId,
            maxSortNo: 0,
            childNodes: [],
        })
        if (!parentId) {
            this.mapIdToNode?.set(id, node);
            return { id, node };
        }
        const parentNode = this.mapIdToNode?.get(parentId);
        // parentNode check we did 
        if (parentNode) {
            this.mapIdToNode?.set(parentId, Object.freeze({
                ...parentNode,
                childNodes: [
                    ...parentNode.childNodes,
                    Object.freeze({
                        id,
                        sortOrder: parentNode.maxSortNo + 1,
                    }),
                ],
                maxSortNo: parentNode.maxSortNo + 1,
            }));
        }

        this.mapIdToNode?.set(id, node);
        return { id, node };
    }
    public reName(id: string, name: string) {
        const node = this.mapIdToNode?.get(id)
        if (!node) {
            return new ErrorResponse("ID not found", StatusCode.NOT_FOUND, CustomStatusCode.NODE_NOT_FOUND)
        }
        this.mapIdToNode?.set(id, Object.freeze({
            ...node,
            name: name
        }))
        if (node?.type === "folder") {
            this.mapOfIdOfFolders?.set(node?.id,
                name
            );
        }
        return new SuccessResponse([], `Successfuly rename to ${name}`, StatusCode.OK)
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
        this.mapIdToNode?.set(changeToId, Object.freeze({
            ...changeToNode,
            childNodes: Object.freeze([
                ...changeToNode.childNodes,
                Object.freeze({
                    id: changId,
                    sortOrder: changeToNode.maxSortNo + 1
                })
            ]),
            maxSortNo: changeToNode.maxSortNo + 1
        }))
        this.mapIdToNode?.set(changNode?.parentNodeId, Object.freeze({
            ...tempParent,
            childNodes: tempParent.childNodes.filter(({ id }, index) => id != changId)
        }))
        this.mapIdToNode?.set(changId, Object.freeze({
            ...changNode,
            parentNodeId: changeToId,
        }))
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


}
