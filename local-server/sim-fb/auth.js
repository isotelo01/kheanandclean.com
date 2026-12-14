const user = { uid: "local-sim" };
export const getAuth = () => ({ currentUser: user }), onAuthStateChanged = (a, cb) => { setTimeout(() => cb(user), 0); return () => {}; };
