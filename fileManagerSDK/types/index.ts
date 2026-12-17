import { DirectoryType } from "../utils/types";

type Node = {
    id: string,
    name: string,
    type: DirectoryType,
    parentNodeId: string,
    childNodeId: [string] | []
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
export {
    Node,
    SDKResult,
    SuccessResponse,
    ErrorResponse,
    SuccessData,
    ErrorResponseData,
    idFormat
}