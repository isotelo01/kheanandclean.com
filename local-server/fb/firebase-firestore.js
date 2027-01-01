/* Local stand-in for Firebase Firestore. Same function names the pages use; the data lives on this casino's own computer (server.js).
   The connection itself is pt-live.js (the website uses the same one to reach the server from anywhere). */
import { start } from "/app/pt-live.js";
export * from "/app/pt-live.js";
export const onServer = () => false, simHere = () => true, frontDesk = async () => null;   // simHere: pt-sim.js asks whether it may run
start();
