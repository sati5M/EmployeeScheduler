import {createContext} from 'react';

interface ContextProps {
    // Initalises global variables and their setters
    storeId: number; // The storeId
    setStoreId: (n: number) => void; // Setter for storeId

    storeName: string; // The storeName
    setStoreName: (s: string) => void; // Setter for storeName

    name: string; // User's name
    setName: (s: string) => void; // Setter for name

}

export const Context = createContext<ContextProps>({} as ContextProps);
