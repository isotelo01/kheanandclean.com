/* Keep the camera and mic on once they're allowed.
   The first time a page asks for the camera or mic, the live connection is kept open while the page is open.
   Later requests on the same page get a copy of it, so the phone doesn't ask again and the camera doesn't
   restart. The page can still "stop" its copy; the kept connection stays on until the page is closed. */
(function () {
  var md = navigator.mediaDevices;
  if (!md || !md.getUserMedia || md.__camKeep) return;
  var orig = md.getUserMedia.bind(md), kept = {};
  md.__camKeep = true;
  md.getUserMedia = function (c) {
    var key = JSON.stringify(c || {}), s = kept[key];
    var live = s && s.getTracks().length && s.getTracks().every(function (t) { return t.readyState === 'live'; });
    if (live) return Promise.resolve(new MediaStream(s.getTracks().map(function (t) { return t.clone(); })));
    return orig(c).then(function (st) { kept[key] = st; return new MediaStream(st.getTracks().map(function (t) { return t.clone(); })); });
  };
})();
