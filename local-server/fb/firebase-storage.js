/* Local stand-in for Firebase Storage: photo uploads need the internet; offline they're skipped. */
export const getStorage = () => ({});
export const ref = (s, p) => ({ path: p });
export const uploadBytes = async () => { throw new Error("Uploads need the internet (local server mode)."); };
export const getDownloadURL = async () => { throw new Error("Uploads need the internet (local server mode)."); };
