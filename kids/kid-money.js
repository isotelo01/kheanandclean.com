/* One piggy bank for each kid, shared by Unicorn Math, Unicorn Reading and Molly's Wonderland, on every iPad.
   Each iPad keeps the amount in unicornMath:<kid> (money) so it works without internet. What's kept on the website is changed by
   how much was earned or spent since last time ("-20"), never by writing over the total, so one game can't undo what another did.
   kidMoney:<kid> { base } is the website's amount when this iPad last heard it. */
(function () {
  var DOC = "projects/khean-estimator-78f3e/databases/(default)/documents/kidVoices/", API = "https://firestore.googleapis.com/v1/";
  function get(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } }
  function put(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function saved(id) { return get("unicornMath:" + id); }
  function read(id) { var s = saved(id); return Math.max(0, (s && +s.money) || 0); }
  function write(id, n) { var s = saved(id) || { stars: 0, friends: [] }; s.money = Math.max(0, n); put("unicornMath:" + id, s); return s.money; }
  // earned (+) or spent (-): goes on top of whatever is in the bank right now, whichever game put it there
  function add(id, n) { var now = write(id, read(id) + (n || 0)); if (n) sync(id); return now; }
  function ask(id) { return fetch(API + DOC + encodeURIComponent(id) + "?mask.fieldPaths=money").then(function (r) { if (r.status === 404) return null; if (!r.ok) throw 0; return r.json(); })
    .then(function (j) { var m = j && j.fields && j.fields.money; return m ? +(m.integerValue || m.doubleValue || 0) : null; }); }
  function change(id, n) { return fetch(API + "projects/khean-estimator-78f3e/databases/(default)/documents:commit", { method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ writes: [{ transform: { document: DOC + id, fieldTransforms: [{ fieldPath: "money", increment: { integerValue: String(n) } }] } }] }) })
    .then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { return +j.writeResults[0].transformResults[0].integerValue; }); }
  function once(id) {
    var B = get("kidMoney:" + id), had = !!saved(id), m = read(id), done = function (n) { write(id, n + read(id) - m); put("kidMoney:" + id, { base: n }); return read(id); };   // (something bought while waiting still counts)
    if (!B) return ask(id).then(function (n) {   // first time on this iPad: start from what the website has
      if (n === null) return m ? change(id, m).then(done) : done(0);
      if (had && n !== m) put("kidMoneyOld:" + id, m); return done(n); });
    var d = m - B.base; return (d ? change(id, d) : ask(id).then(function (n) { return n === null ? 0 : n; })).then(done);
  }
  var line = Promise.resolve(), ears = [];
  function sync(id) {   // one at a time, on this page and across open pages
    line = line.then(function () { var go = function () { return once(id); }; return navigator.locks ? navigator.locks.request("kidMoney", go) : go(); }).then(function (n) { tell(id); return n; }, function () { return read(id); });   // no internet: it goes next time
    return line; }
  function tell(id) { ears.forEach(function (f) { try { f(id, read(id)); } catch (e) {} }); }
  // coming back to a game that was left open: look at the bank again
  function back() { var p = window.KidVoice && KidVoice.active(); if (!p || document.hidden) return; tell(p.id); sync(p.id); }
  addEventListener("pageshow", function (e) { if (e.persisted) back(); }); document.addEventListener("visibilitychange", back); addEventListener("online", back);
  addEventListener("storage", function (e) { var p = window.KidVoice && KidVoice.active(); if (p && e.key === "unicornMath:" + p.id) tell(p.id); });
  window.KidMoney = { read: read, add: add, sync: sync, onChange: function (f) { ears.push(f); } };
})();
