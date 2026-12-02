/* Local live reload: on localhost, poll the page and its shared files once a second and reload when one changes. */
(function () {
  if (!/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return;
  const files = [location.pathname, "common.js", "common.css", "bruno.js", "green-graphite.css", "livereload.js"];
  const seen = {};
  async function check() {
    for (const f of files) {
      try {
        const r = await fetch(f, { method: "HEAD", cache: "no-store" });
        if (!r.ok) continue;
        const sig = r.headers.get("Last-Modified") + "|" + r.headers.get("Content-Length");
        if (seen[f] && seen[f] !== sig) { location.reload(); return; }
        seen[f] = sig;
      } catch (e) { /* server briefly down: keep polling */ }
    }
    setTimeout(check, 1000);
  }
  check();
})();
