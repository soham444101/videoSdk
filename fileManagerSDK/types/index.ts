import { DirectoryType } from "../utils/types";

type childNodes = {
    id: string,
    sortOrder: number
}
type Node = {
    id: string,
    name: string,
    type: DirectoryType,
    parentNodeId: string,
    maxSortNo: number,
    childNodes: readonly childNodes[]
}
type ErrorResponseData = {
    message: string;
    status: number;
    status_code: string;
};
type ErrorResponse = {
    success: false;
    data: ErrorResponseData,
};
type SuccessData<T> = {
    data: T;
    message: string;
    status: number;
};

type SuccessResponse<T> = {
    success: true;
    data: SuccessData<T>,
};
type idFormat = "cryptoId" | "date"
type SDKResult<T> = SuccessResponse<T> | ErrorResponse;
type Operations = "CREATE_ROOT" | "CREATE" | "MOVE" | "DELETE_FILE" | "DELETE_FOLDER" | "RENAME";
type OneHistoryObj = {
    readonly id: string;
    readonly before: Node | null;
    readonly after: Node | null;
}
type HistoryStack = {
    readonly event: Operations;
    readonly changes: readonly OneHistoryObj[];
    readonly rootChange?: {
        readonly before: string | null;
        readonly after: string | null;
    };
}
type UndoRedoStates = {
    readonly canUndo: boolean;
    readonly canRedo: boolean;
}

export {
    Node,
    SDKResult,
    SuccessResponse,
    ErrorResponse,
    SuccessData,
    ErrorResponseData,
    idFormat,
    childNodes,
    Operations,
    HistoryStack,
    OneHistoryObj,
    UndoRedoStates
}
