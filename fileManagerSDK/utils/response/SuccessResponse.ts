// Defined formate structure of response.

import { SuccessData } from "../../types"


class SuccessResponse{
    success:boolean|null
    data : SuccessData<any>| null
    constructor(data:any,message:string,status:number){
        this.success=true,
        this.data={
            data:data,
            status:status,
            message:message
        }
        
    }
}

export{
    SuccessResponse
}

// {
//     success:true,
//     data:{
//         data:"actual data",
//         message:"",
//         status:
//     }
// }