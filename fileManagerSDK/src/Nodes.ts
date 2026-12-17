import { Node } from "../types";

export class Nodes {
    // Future when presite storage we manupulate this value
    #mapIdToNode: null | Map<string, Node> = new Map();
    #rootNodeId = null

    constructor() {
    }


}
