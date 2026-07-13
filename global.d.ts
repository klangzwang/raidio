export { };

declare global {
    interface Console {
        toast: (message: string) => void;
    }
}