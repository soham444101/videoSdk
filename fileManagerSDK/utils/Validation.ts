import { idFormat } from "../types";
import { CryptoUUIDRegex, CustomDateIDRegex } from "./regex/regex";

function isNullUndefined(value: any) {
    return (value === null || value === undefined)
}

function isValideString(value: string, minSize: number = 3) {
    return typeof (value) === "string" && value.length >= minSize;
}
function valideCryptoUUID(value: string) {
    // string validation we avoid 
    return CryptoUUIDRegex.test(value);
}
function isValideId(value: string, validOn: idFormat = "date") {
    if (value === "root") return true;
    if (validOn === "cryptoId") {
        return valideCryptoUUID(value);
    }
    return CustomDateIDRegex.test(value);
}


export {
    isNullUndefined,
    isValideString,
    isValideId
}