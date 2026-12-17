
function isCryptoUUIDSupport(): boolean {
    return typeof globalThis?.crypto?.randomUUID === "function"
}

export {
    isCryptoUUIDSupport
}