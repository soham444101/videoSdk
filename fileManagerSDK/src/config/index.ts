import { idFormat } from "../../types";
import { isCryptoUUIDSupport } from "../../utils/Helper";

class Config {
    idCreateType: idFormat = "date";

    constructor() {
        this.#runPreNeedFunction()
    }
    #runPreNeedFunction() {
        if (isCryptoUUIDSupport()) {
            this.idCreateType = "cryptoId"
        }
    }

}
export { Config }