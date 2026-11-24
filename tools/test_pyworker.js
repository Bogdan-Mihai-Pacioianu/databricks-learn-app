// Test pentru Python într-un Web Worker (A6, 1.62): aplicația servită prin http (ca în shell-ul Android nou),
// o buclă uriașă nu blochează interfața și e oprită la timeout; după oprire, motorul merge din nou.
//   node tools/test_pyworker.js app/assets
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path"), device = require("./device.js");
(async () => {
  const dir = path.resolve(process.argv[2] || "app/assets");
  const fail = m => { console.log("EȘEC:", m); process.exitCode = 1; };
  const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".json": "application/json", ".wasm": "application/wasm" };
  const server = http.createServer((req, res) => {
    const f = path.join(dir, decodeURIComponent(req.url.split("?")[0]).replace(/^\/+/, "") || "index.html");
    if (!f.startsWith(dir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { "Content-Type": types[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res);
  });
  await new Promise(r => server.listen(0, "127.0.0.1", r));
  const url = "http://127.0.0.1:" + server.address().port + "/index.html";
  const b = await chromium.launch(), ctx = await b.newContext(device.check), p = await ctx.newPage();
  const errs = []; p.on("pageerror", e => errs.push(String(e)));
  await p.goto(url); await p.waitForFunction(() => window.DECARDS && window.DECARDS.state && window.PYLAB, null, { timeout: 90000 });

  const ok = await p.evaluate(async () => ({ possible: window.PYLAB.workerPossible(), r: await window.PYLAB.call("run", ["", "x = sum(range(10))\nprint('salut')", "x"]) }));
  console.log("rulare simplă:", JSON.stringify(ok));
  if (!ok.possible) fail("sub http, Worker-ul ar trebui să fie disponibil");
  if (ok.r.ser !== "n45" || ok.r.log !== "salut") fail("rularea în Worker nu întoarce rezultatul corect");

  // Bucla uriașă: interfața răspunde cât rulează (un timer de 100 ms întârzie puțin), apoi rularea e oprită.
  const heavy = await p.evaluate(async () => {
    const started = Date.now(); let ticks = 0, worst = 0, last = Date.now();
    const iv = setInterval(() => { const now = Date.now(); worst = Math.max(worst, now - last); last = now; ticks++; }, 100);
    const r = await window.PYLAB.call("run", ["", "x = sum(range(10**9))", "x"], 3000);
    clearInterval(iv);
    return { r, ms: Date.now() - started, ticks, worst };
  });
  console.log("buclă uriașă:", JSON.stringify({ faza: heavy.r.faza, err: heavy.r.err, ms: heavy.ms, ticks: heavy.ticks, worst: heavy.worst }));
  if (heavy.r.faza !== "limita") fail("bucla uriașă ar trebui oprită la timeout");
  if (heavy.ticks < 15 || heavy.worst > 1000) fail("interfața a fost blocată în timpul rulării");
  const again = await p.evaluate(async () => (await window.PYLAB.call("run", ["", "y = 6 * 7", "y"])).ser);
  if (again !== "n42") fail("după oprire, motorul Python nu mai merge");

  console.log("erori:", errs.length ? errs.join(" | ") : "niciuna");
  if (errs.length) fail("erori în pagină");
  await b.close(); server.close();
})();
