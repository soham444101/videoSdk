// This is store our struct and return a defined error response.
import { ErrorResponseData } from "../../types"
class ErrorResponse {
    success: boolean | null
    data: ErrorResponseData | null
    constructor(message: string, status: number, status_code: string) {
        this.success = false,
            this.data = {
                status: status,
                message: message,
                status_code: status_code
            }

    }

}

export {
    ErrorResponse
}
// {
//     success:false,
//     data:{
//         message :"",
//         status:400,
//         status_code:"Custom codes",
//     }
// }
