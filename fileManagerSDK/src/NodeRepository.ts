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
    readonly mapIdToNode: null | Map<string, Node> = new Map();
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
        return new SuccessResponse([], `Successfuly rename to ${name}`, StatusCode.OK)
    }


}
