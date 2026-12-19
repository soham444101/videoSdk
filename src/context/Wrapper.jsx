import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { CreateManager } from "../../fileManagerSDK";



const WrapperContext = createContext(null);
export const WrapperContextProvider = ({ children }) => {
    const [isManagerCreated, setIsManagerCreatedy] = useState(false);
    const manager = useRef(null);

    if (manager.current === null) {
        manager.current = CreateManager();
        setIsManagerCreatedy(false)
    }

    return (
        <WrapperContext.Provider value={{ isManagerCreated, manager: manager.current }}>{children}</WrapperContext.Provider>
    );
};

export function useWrapperData() {
    const wrapperData = useContext(WrapperContext);
    // console.log("W", wrapperData)
    if (!wrapperData) {
        throw new Error('useWrapperData() must be used within a <WrapperContext>');
    }
    return wrapperData;
}
