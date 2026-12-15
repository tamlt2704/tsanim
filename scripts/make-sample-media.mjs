// Makes the sample media for the video-editing examples (examples/media/), so they need no
// downloaded files: a short music loop and a sound effect (WAV, computed here) and a video clip
// (an MP4, drawn frame by frame on a canvas and encoded in headless Chrome). Run: node scripts/make-sample-media.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";

const out = new URL("../examples/media/", import.meta.url);
mkdirSync(out, { recursive: true });

// --- sounds -------------------------------------------------------------------------------
function wav(samples, rate) {
  const data = Buffer.alloc(samples.length * 2);
  samples.forEach((v, i) => data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32000), i * 2));
  const head = Buffer.alloc(44);
  head.write("RIFF", 0); head.writeUInt32LE(36 + data.length, 4); head.write("WAVE", 8);
  head.write("fmt ", 12); head.writeUInt32LE(16, 16); head.writeUInt16LE(1, 20); head.writeUInt16LE(1, 22);
  head.writeUInt32LE(rate, 24); head.writeUInt32LE(rate * 2, 28); head.writeUInt16LE(2, 32); head.writeUInt16LE(16, 34);
  head.write("data", 36); head.writeUInt32LE(data.length, 40);
  return Buffer.concat([head, data]);
}
const rate = 22050;
const note = (n) => 440 * 2 ** ((n - 69) / 12);          // MIDI note number -> Hz

// music: a calm arpeggio over a bass line, 8 bars of 1 second
const chords = [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 67]];
const music = new Float32Array(rate * 8);
for (let bar = 0; bar < 8; bar++) {
  const ch = chords[bar % 4];
  for (let k = 0; k < 4; k++) {                          // four notes a bar
    const f = note(ch[k] + 12), t0 = bar + k * 0.25;
    for (let i = 0; i < rate * 0.6; i++) {
      const t = i / rate, j = Math.floor((t0 + t) * rate);
      if (j >= music.length) break;
      music[j] += 0.18 * Math.sin(2 * Math.PI * f * t) * Math.exp(-4 * t);
    }
  }
  const fb = note(ch[0] - 12);
  for (let i = 0; i < rate; i++) {
    const j = bar * rate + i;
    music[j] += 0.16 * Math.sin(2 * Math.PI * fb * (i / rate)) * (1 - i / rate);
  }
}
writeFileSync(new URL("music.wav", out), wav(music, rate));

// a "ding": two bell-like partials, half a second
const ding = new Float32Array(rate * 0.6);
for (let i = 0; i < ding.length; i++) {
  const t = i / rate;
  ding[i] = (0.5 * Math.sin(2 * Math.PI * 1320 * t) + 0.25 * Math.sin(2 * Math.PI * 2640 * t)) * Math.exp(-7 * t);
}
writeFileSync(new URL("ding.wav", out), wav(ding, rate));

// --- video: draw each frame on a canvas, encode it (VP9) and write an indexed, seekable MP4 ------
// (a MediaRecorder recording would be simpler, but it has no index, so players cannot seek in it)
const page = `<!doctype html><canvas id=c width=640 height=360></canvas><script type=module>
import * as mux from "/mp4-muxer.mjs";
const c = document.getElementById("c"), g = c.getContext("2d");
function draw(t) {
  const sky = g.createLinearGradient(0, 0, 0, 360);
  sky.addColorStop(0, "#1e3a8a"); sky.addColorStop(1, "#f59e0b");
  g.fillStyle = sky; g.fillRect(0, 0, 640, 360);
  g.fillStyle = "#fde68a"; g.beginPath(); g.arc(80 + 60 * t, 220 - 18 * t, 34, 0, 7); g.fill();          // the sun rises
  g.fillStyle = "#14532d"; g.beginPath(); g.moveTo(0, 290);
  for (let x = 0; x <= 640; x += 20) g.lineTo(x, 280 - 25 * Math.sin(x / 70));
  g.lineTo(640, 360); g.lineTo(0, 360); g.fill();
  const x = (40 + 75 * t) % 700 - 30;                                                                    // a car drives by
  g.fillStyle = "#dc2626"; g.fillRect(x, 300, 70, 24); g.fillRect(x + 14, 286, 40, 16);
  g.fillStyle = "#111"; g.beginPath(); g.arc(x + 15, 326, 8, 0, 7); g.arc(x + 55, 326, 8, 0, 7); g.fill();
  g.fillStyle = "rgba(0,0,0,.45)"; g.fillRect(470, 12, 158, 30);
  g.fillStyle = "#fff"; g.font = "18px sans-serif"; g.fillText("sample clip " + t.toFixed(1) + " s", 482, 33);
}
window.make = async (secs, fps) => {
  const muxer = new mux.Muxer({ target: new mux.ArrayBufferTarget(), video: { codec: "vp9", width: 640, height: 360 }, fastStart: "in-memory" });
  const enc = new VideoEncoder({ output: (ch, meta) => muxer.addVideoChunk(ch, meta), error: (e) => { throw e; } });
  enc.configure({ codec: "vp09.00.10.08", width: 640, height: 360, bitrate: 900000, framerate: fps });
  for (let i = 0; i < secs * fps; i++) {
    draw(i / fps);
    const f = new VideoFrame(c, { timestamp: Math.round(i * 1e6 / fps), duration: Math.round(1e6 / fps) });
    enc.encode(f, { keyFrame: i % fps === 0 });                                    // a key frame every second
    f.close();
  }
  await enc.flush();
  muxer.finalize();
  const bytes = new Uint8Array(muxer.target.buffer);
  let s = ""; for (let i = 0; i < bytes.length; i += 32768) s += String.fromCharCode(...bytes.subarray(i, i + 32768));
  return btoa(s);
};
window.ready = true;
</script>`;
const muxerFile = new URL("../node_modules/mp4-muxer/build/mp4-muxer.mjs", import.meta.url);
const { readFileSync } = await import("node:fs");
const server = createServer((q, r) => q.url === "/mp4-muxer.mjs"
  ? r.writeHead(200, { "content-type": "text/javascript" }).end(readFileSync(muxerFile))
  : r.writeHead(200, { "content-type": "text/html" }).end(page)).listen(0);
await new Promise((ok) => server.once("listening", ok));
const { default: puppeteer } = await import("puppeteer-core");
const chrome = process.env.TSANIM_CHROME ?? "/usr/bin/chromium-browser";
const browser = await puppeteer.launch({ executablePath: chrome, headless: true, args: ["--no-sandbox"] });
const tab = await browser.newPage();
await tab.goto(`http://127.0.0.1:${server.address().port}/`);
await tab.waitForFunction("window.ready === true");
const base64 = await tab.evaluate(() => window.make(8, 30));
writeFileSync(new URL("sample.mp4", out), Buffer.from(base64, "base64"));
await browser.close();
server.close();
console.log("wrote examples/media/music.wav, ding.wav and sample.mp4");
