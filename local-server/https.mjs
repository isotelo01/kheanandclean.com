/* The secure address (https), so tablets let the pages use their camera. Browsers only allow it on https.
   The first time it runs, this computer makes its own certificate authority (data/https/). Each tablet trusts it once, from the
   /camera page. It's limited to addresses on a private network (nameConstraints), so it can't be used to pass for a real website
   even if somebody copied it off this computer. The server's own certificate is made fresh at every start, for the address it has. */
import fs from "node:fs"; import path from "node:path"; import crypto from "node:crypto"; import { createRequire } from "node:module";
const forge = createRequire(import.meta.url)("./vendor/forge.min.cjs"), { pki, asn1, md } = forge, DAY = 864e5, NAME = "Player Tracker";
const pair = () => { const k = crypto.generateKeyPairSync("rsa", { modulusLength: 2048, publicKeyEncoding: { type: "spki", format: "pem" }, privateKeyEncoding: { type: "pkcs8", format: "pem" } }); return { pub: pki.publicKeyFromPem(k.publicKey), pem: k.privateKey }; };
const SHA256 = Buffer.from("3031300d060960864801650304020105000420", "hex");   // Node does the signing; forge only builds the certificate
const signer = pem => { const key = crypto.createPrivateKey(pem); return { sign: h => crypto.privateEncrypt({ key, padding: crypto.constants.RSA_PKCS1_PADDING }, Buffer.concat([SHA256, Buffer.from(h.digest().getBytes(), "latin1")])).toString("latin1") }; };
const serial = () => "00" + crypto.randomBytes(15).toString("hex"), names = cn => [{ name: "commonName", value: cn }, { name: "organizationName", value: NAME }];
const T = asn1.Type, C = asn1.Class, sub = (t, bytes) => asn1.create(C.UNIVERSAL, T.SEQUENCE, true, [asn1.create(C.CONTEXT_SPECIFIC, t, false, bytes)]), ip = L => String.fromCharCode(...L);
const LIMITS = asn1.toDer(asn1.create(C.UNIVERSAL, T.SEQUENCE, true, [asn1.create(C.CONTEXT_SPECIFIC, 0, true, [sub(2, "localhost"), sub(7, ip([10, 0, 0, 0, 255, 0, 0, 0])), sub(7, ip([172, 16, 0, 0, 255, 240, 0, 0])), sub(7, ip([192, 168, 0, 0, 255, 255, 0, 0])), sub(7, ip([127, 0, 0, 0, 255, 0, 0, 0]))])])).getBytes();
const isPrivate = a => /^(10\.|127\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a || "");
/* made: when this copy was made. A computer with a dead clock battery can think it's years ago; the tablets know better. */
export function authority(dir, made) {
  const now = () => Math.max(Date.now(), Date.parse(String(made || "").replace(" ", "T") + ":00Z") || 0), K = path.join(dir, "authority.key"), F = path.join(dir, "authority.crt"); let ca;
  try { ca = { key: signer(fs.readFileSync(K, "utf8")), crt: pki.certificateFromPem(fs.readFileSync(F, "utf8")) }; if (ca.crt.validity.notAfter < now() + 30 * DAY) ca = null; } catch (e) { ca = null; }
  if (!ca) { const k = pair(), c = pki.createCertificate(), id = crypto.randomBytes(2).toString("hex").toUpperCase(); c.publicKey = k.pub; c.serialNumber = serial(); c.validity.notBefore = new Date(now() - 2 * DAY); c.validity.notAfter = new Date(now() + 3650 * DAY);
    c.setSubject(names(NAME + " " + id)); c.setIssuer(names(NAME + " " + id)); c.setExtensions([{ name: "basicConstraints", cA: true, pathLenConstraint: 0, critical: true }, { name: "keyUsage", keyCertSign: true, cRLSign: true, critical: true }, { name: "subjectKeyIdentifier" }, { id: "2.5.29.30", critical: true, value: LIMITS }]);
    const key = signer(k.pem); c.sign(key, md.sha256.create()); fs.mkdirSync(dir, { recursive: true, mode: 0o700 }); fs.writeFileSync(K, k.pem, { mode: 0o600 }); fs.writeFileSync(F, pki.certificateToPem(c)); ca = { key, crt: c }; }
  const pem = pki.certificateToPem(ca.crt), der = Buffer.from(asn1.toDer(pki.certificateToAsn1(ca.crt)).getBytes(), "latin1"), title = ca.crt.subject.getField("CN").value;
  const uuid = s => { const h = crypto.createHash("sha256").update(s).update(der).digest("hex"); return [h.slice(0, 8), h.slice(8, 12), "4" + h.slice(13, 16), "a" + h.slice(17, 20), h.slice(20, 32)].join("-"); };
  return { der, pem, title,
    serverCert(addr) { const k = pair(), c = pki.createCertificate(); c.publicKey = k.pub; c.serialNumber = serial(); c.validity.notBefore = new Date(now() - DAY); c.validity.notAfter = new Date(now() + 700 * DAY); c.setSubject([{ name: "commonName", value: addr || "localhost" }]); c.setIssuer(ca.crt.subject.attributes);   // Apple won't take more than 825 days
      c.setExtensions([{ name: "basicConstraints", cA: false, critical: true }, { name: "keyUsage", digitalSignature: true, keyEncipherment: true, critical: true }, { name: "extKeyUsage", serverAuth: true }, { name: "subjectKeyIdentifier" }, { name: "authorityKeyIdentifier", keyIdentifier: ca.crt.generateSubjectKeyIdentifier().getBytes() },
        { name: "subjectAltName", altNames: [{ type: 2, value: "localhost" }, { type: 7, ip: "127.0.0.1" }, ...(isPrivate(addr) && addr !== "127.0.0.1" ? [{ type: 7, ip: addr }] : [])] }]);
      c.sign(ca.key, md.sha256.create()); return { key: k.pem, cert: pki.certificateToPem(c) + pem }; },
    profile() { return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict><key>PayloadContent</key><array><dict><key>PayloadCertificateFileName</key><string>player-tracker.crt</string><key>PayloadContent</key><data>${der.toString("base64")}</data><key>PayloadDisplayName</key><string>${title}</string><key>PayloadIdentifier</key><string>local.playertracker.cert.${uuid("c")}</string><key>PayloadType</key><string>com.apple.security.root</string><key>PayloadUUID</key><string>${uuid("c")}</string><key>PayloadVersion</key><integer>1</integer></dict></array>
<key>PayloadDescription</key><string>Lets this device use its camera with Player Tracker on this network. It only works for addresses on a private network.</string><key>PayloadDisplayName</key><string>${title}</string><key>PayloadIdentifier</key><string>local.playertracker.${uuid("p")}</string><key>PayloadRemovalDisallowed</key><false/><key>PayloadType</key><string>Configuration</string><key>PayloadUUID</key><string>${uuid("p")}</string><key>PayloadVersion</key><integer>1</integer></dict></plist>
`; } };
}
