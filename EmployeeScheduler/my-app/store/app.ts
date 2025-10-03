import {create} from 'zustand';

const useAppStore = create((set) => ({
    storeId: null,
    setStoreId: (id: number) => set((state: any) => ({storeId: id})),
}))

export default useAppStore;