// Seat Module firmware 2 - Seeed XIAO ESP32-C3 + GY-906 (MLX90614)
// Someone sits down / gets up -> tells the Player Tracker server PC (no internet needed). If it can't reach that PC, it tells the
// website instead, like version 1. Its own page (http://<its address>/) shows the readings and changes its Wi-Fi: if the new one
// doesn't connect, it goes back to the old one by itself.
//
// Wiring (GY-906 -> XIAO):   VIN -> 3V3     GND -> GND     SDA -> D4     SCL -> D5
// Libraries: "Adafruit MLX90614 Library" by Adafruit, "WiFiManager" by tzapu
// Board: esp32 by Espressif -> "XIAO_ESP32C3", Tools > USB CDC On Boot: Enabled
// secret.h (next to this file, only on the PC that uploads it):  #define OTA_PASS "..."

#include <WiFi.h>
#include <WiFiManager.h>
#include <WebServer.h>
#include <ArduinoOTA.h>
#include <HTTPClient.h>
#include <WiFiClientSecure.h>
#include <Preferences.h>
#include <time.h>
#include <Wire.h>
#include <Adafruit_MLX90614.h>
#include "secret.h"

const char* SEAT_ID     = "1_1";                        // table_seat - matches Player Tracker
const char* SERVER_URL  = "http://192.168.2.200:8080/api/seat";   // the server PC
const char* FB_PROJECT  = "khean-estimator-78f3e";
const char* FB_KEY      = "AIzaSyCC1AXsqeWVBS792gor4BA6MLmz1yLypqg";
const char* SETUP_AP    = "SeatModule-Setup";           // hotspot name if no Wi-Fi works
const float SIT_DELTA   = 2.0;                          // degrees C above room temp = someone there
const unsigned long SIT_MS = 3000, LEAVE_MS = 5000, HEARTBEAT_MS = 300000, STATUS_MS = 10000;

Adafruit_MLX90614 mlx;
WebServer web(80);
Preferences prefs;
bool seated = false, sensorOK = false, viaServer = false;
unsigned long lastStatus = 0, changeStart = 0, lastBeat = 0, offSince = 0, serverRest = 0;
float obj = 0, amb = 0;
String newSsid, newPass; bool change = false;

bool clockOK() { return time(nullptr) > 1700000000; }
bool num(float v) { return !isnan(v) && v > -70 && v < 400; }

// The server PC puts its own time on it. Left alone for a minute when it isn't there (at home on the other Wi-Fi).
bool toServer() {
  if (serverRest && millis() - serverRest < 60000) return false;
  char body[260];
  snprintf(body, sizeof(body), "{\"seat\":\"%s\",\"obj\":%.2f,\"amb\":%.2f,\"warm\":%s,\"sensor\":%s,\"delta\":%.1f,\"rssi\":%d,\"ip\":\"%s\",\"up\":%lu}",
    SEAT_ID, num(obj) ? obj : 0, num(amb) ? amb : 0, seated ? "true" : "false", sensorOK ? "true" : "false", SIT_DELTA, WiFi.RSSI(), WiFi.localIP().toString().c_str(), millis() / 1000);
  WiFiClient client; HTTPClient http;
  http.setConnectTimeout(1200); http.setTimeout(2000);
  if (!http.begin(client, SERVER_URL)) return false;
  http.addHeader("Content-Type", "application/json");
  int code = http.POST(body); http.end();
  serverRest = code == 200 ? 0 : (millis() ? millis() : 1);
  return code == 200;
}

void toFirebase(const char* docName, const char* fields) {
  if (!clockOK()) return;                               // no internet: nothing to send to
  char url[300]; static char body[520];
  snprintf(url, sizeof(url), "https://firestore.googleapis.com/v1/projects/%s/databases/(default)/documents/playerTracker/%s?updateMask.fieldPaths=%%60%s%%60&key=%s", FB_PROJECT, docName, SEAT_ID, FB_KEY);
  snprintf(body, sizeof(body), "{\"fields\":{\"%s\":{\"mapValue\":{\"fields\":{%s\"at\":{\"integerValue\":\"%llu\"}}}}}}", SEAT_ID, fields, (unsigned long long)time(nullptr) * 1000ULL);
  WiFiClientSecure client; client.setInsecure();        // fine for testing
  HTTPClient http; http.setConnectTimeout(4000); http.setTimeout(5000);
  if (!http.begin(client, url)) return;
  http.addHeader("Content-Type", "application/json");
  int code = http.PATCH(body); if (code != 200) Serial.printf("  website said %d\n", code);
  http.end();
}

void report(bool event) {                               // event: sat down, got up, or the five-minute check-in
  if (WiFi.status() != WL_CONNECTED) return;
  viaServer = toServer(); if (viaServer) return;
  char f[340];
  if (event) { snprintf(f, sizeof(f), "\"warm\":{\"booleanValue\":%s},", seated ? "true" : "false"); toFirebase("heat", f); }
  snprintf(f, sizeof(f), "\"obj\":{\"doubleValue\":%.2f},\"amb\":{\"doubleValue\":%.2f},\"warm\":{\"booleanValue\":%s},\"sensor\":{\"booleanValue\":%s},\"delta\":{\"doubleValue\":%.1f},\"rssi\":{\"integerValue\":\"%d\"},\"ip\":{\"stringValue\":\"%s\"},\"up\":{\"integerValue\":\"%lu\"},",
    num(obj) ? obj : 0, num(amb) ? amb : 0, seated ? "true" : "false", sensorOK ? "true" : "false", SIT_DELTA, WiFi.RSSI(), WiFi.localIP().toString().c_str(), millis() / 1000);
  toFirebase("sensors", f);
}

String safe(String s) { s.replace("&", "&amp;"); s.replace("<", "&lt;"); s.replace("\"", "&quot;"); return s; }
const char* HEAD = "<!doctype html><meta name=viewport content='width=device-width,initial-scale=1'><title>Seat sensor</title><style>body{background:#172239;color:#fff;font:18px/1.5 system-ui,Arial;margin:0;padding:22px;max-width:520px}b{color:#E3B64A}input{display:block;width:100%;box-sizing:border-box;font:inherit;padding:12px;margin:6px 0 14px;border-radius:10px;border:0}button{font:inherit;font-weight:700;background:#E3B64A;border:0;border-radius:10px;padding:14px 20px}</style>";
void page() {
  String h = HEAD; h += "<h1>Seat sensor " + String(SEAT_ID) + "</h1><p>Seat: <b>" + (seated ? "someone's there" : "empty") + "</b><br>Aimed spot: <b>" + String(obj * 9 / 5 + 32, 1) + "&deg;F</b>, room: <b>" + String(amb * 9 / 5 + 32, 1) + "&deg;F</b><br>Wi-Fi: <b>" + safe(WiFi.SSID()) + "</b><br>Reports to: <b>" + (viaServer ? "the server PC" : "the website") + "</b></p>";
  h += "<h2>Change its Wi-Fi</h2><form method=post action=/wifi><label>Wi-Fi name<input name=s value=playerTracker maxlength=32 autocapitalize=off></label><label>Password<input name=p type=password maxlength=63></label><button>Switch</button></form><p>If it can't connect, it comes back to this one in about a minute.</p>";
  web.send(200, "text/html; charset=utf-8", h);
}
void saveWifi() {
  if (web.hasHeader("Origin") && web.header("Origin") != "http://" + WiFi.localIP().toString()) { web.send(403, "text/plain", "No"); return; }   // only from its own page
  newSsid = web.arg("s"); newPass = web.arg("p"); newSsid.trim();
  if (!newSsid.length()) { web.send(400, "text/plain", "Type the Wi-Fi name."); return; }
  web.send(200, "text/html; charset=utf-8", String(HEAD) + "<h1>Switching to " + safe(newSsid) + "</h1><p>Give it a minute. If this page still opens after that, the new Wi-Fi didn't work. Check the password and try again.</p>");
  change = true;
}
bool join(const String& s, const String& p, unsigned long ms) { WiFi.disconnect(); delay(300); WiFi.begin(s.c_str(), p.c_str()); unsigned long t = millis(); while (WiFi.status() != WL_CONNECTED && millis() - t < ms) delay(200); return WiFi.status() == WL_CONNECTED; }
void switchWifi() {
  change = false; String oldS = WiFi.SSID(), oldP = WiFi.psk(); delay(800);
  if (join(newSsid, newPass, 30000)) { prefs.putString("s2", oldS); prefs.putString("p2", oldP); Serial.println("Switched Wi-Fi"); }   // keeps the last one that worked too
  else { Serial.println("New Wi-Fi didn't work, going back"); join(oldS, oldP, 30000); }
  newPass = ""; serverRest = 0; lastStatus = 0; offSince = 0;
}

void setup() {
  Serial.begin(115200); delay(1000);
  prefs.begin("seat");
  Wire.begin(); sensorOK = mlx.begin();
  WiFi.mode(WIFI_STA); WiFi.persistent(true); WiFi.setAutoReconnect(true);
  WiFi.begin(); unsigned long t = millis(); while (WiFi.status() != WL_CONNECTED && millis() - t < 20000) delay(200);   // the one it was on
  if (WiFi.status() != WL_CONNECTED && prefs.isKey("s2")) join(prefs.getString("s2"), prefs.getString("p2"), 20000);   // the one before that
  if (WiFi.status() != WL_CONNECTED) { WiFiManager wm; wm.setConfigPortalTimeout(180); if (!wm.autoConnect(SETUP_AP)) ESP.restart(); }
  ArduinoOTA.setHostname(SEAT_ID); ArduinoOTA.setPassword(OTA_PASS); ArduinoOTA.begin();
  configTime(0, 0, "pool.ntp.org", "time.google.com");  // only the website needs the clock; it never waits for it
  const char* keep[] = {"Origin"}; web.collectHeaders(keep, 1);
  web.on("/", HTTP_GET, page); web.on("/wifi", HTTP_POST, saveWifi); web.begin();
}

void loop() {
  ArduinoOTA.handle(); web.handleClient();
  if (change) switchWifi();
  unsigned long now = millis();
  if (WiFi.status() != WL_CONNECTED) { if (!offSince) offSince = now; else if (now - offSince > 180000) ESP.restart(); } else offSince = 0;   // gone for three minutes: start over and look for either Wi-Fi

  if (!sensorOK) {
    static unsigned long lastTry = 0;
    if (now - lastTry > 5000) { lastTry = now; sensorOK = mlx.begin(); }
  } else {
    float o = mlx.readObjectTempC(), a = mlx.readAmbientTempC();
    if (num(o) && num(a)) {
      obj = o; amb = a; bool warm = (obj - amb) > SIT_DELTA;
      if (warm != seated) {
        if (!changeStart) changeStart = now;
        if (now - changeStart >= (warm ? SIT_MS : LEAVE_MS)) { seated = warm; changeStart = 0; report(true); lastStatus = lastBeat = millis(); }
      } else changeStart = 0;
    }
  }
  now = millis();
  if (!lastBeat || now - lastBeat >= HEARTBEAT_MS) { lastBeat = lastStatus = now ? now : 1; report(true); }
  else if (!lastStatus || now - lastStatus >= STATUS_MS) { lastStatus = now ? now : 1; report(false); }
  delay(50);
}
