/* Local stand-in for Firebase Auth: on the casino's own network everyone on it counts as staff (no Google sign-in offline). */
const user = { uid: "local-staff", email: "staff@local", displayName: "Local staff", isAnonymous: false, getIdToken: async () => "local" };
export const getAuth = () => ({ currentUser: user });
export const onAuthStateChanged = (auth, cb) => { setTimeout(() => cb(user), 0); return () => {}; };
export const updateCurrentUser = async () => {};
export const signOut = async () => {};
export const signInWithEmailAndPassword = async () => ({ user });
export const signInAnonymously = async () => ({ user });
export const setPersistence = async () => {};
export const browserLocalPersistence = {};
export const GoogleAuthProvider = function () {};
export const signInWithPopup = async () => ({ user });
export const sendPasswordResetEmail = async () => {};
export const createUserWithEmailAndPassword = async () => ({ user });
export const updateProfile = async () => {};
