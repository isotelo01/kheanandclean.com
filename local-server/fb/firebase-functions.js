/* Local stand-in for Firebase Functions: cloud functions (texts, AI, email) need the internet. */
export const getFunctions = () => ({});
export const httpsCallable = () => async () => { throw new Error("This needs the internet (local server mode)."); };
