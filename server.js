// Onda Sonora — servidor próprio (Node.js sem dependências externas)
// Rode com: node server.js  (precisa do Node.js 18 ou superior)
// O servidor serve o aplicativo, guarda as músicas enviadas em /uploads
// e salva os dados em data.json. Sem banco de dados externo.

const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, "data.json");
const UPLOADS_DIR = path.join(__dirname, "uploads");
const PUBLIC_DIR = path.join(__dirname, "public");
const MAX_BODY = 60 * 1024 * 1024; // 60 MB por envio

if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

// Carrega ou cria o banco de dados (arquivo JSON)
function loadData() {
  if (!fs.existsSync(DATA_FILE)) {
    const seed = {
      tracks: [
        { id: "demo-1", title: "Luz do Amanhecer", artist: "Coral Esperança", genre: "Gospel", audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3", likes: 12, demo: true },
        { id: "demo-2", title: "Maré Serena", artist: "Coral Esperança", genre: "MPB", audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3", likes: 8, demo: true },
        { id: "demo-3", title: "Grave Que Bate", artist: "DJ Horizonte", genre: "Funk", audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3", likes: 21, demo: true },
      ],
      playlists: [{ id: "pl-1", name: "Favoritas", trackIds: ["demo-1", "demo-3"] }],
    };
    fs.writeFileSync(DATA_FILE, JSON.stringify(seed, null, 2));
    return seed;
  }
  return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
}

function saveData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY) return reject(new Error("Arquivo muito grande (limite de 60 MB)."));
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".ogg": "audio/ogg",
  ".m4a": "audio/mp4",
};

function serveFile(res, filePath) {
  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    return res.end("Não encontrado.");
  }
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
  fs.createReadStream(filePath).pipe(res);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const pathname = url.pathname;

  try {
    // ---------- API ----------
    if (pathname === "/api/tracks" && req.method === "GET") {
      const data = loadData();
      return sendJson(res, 200, data.tracks);
    }

    if (pathname === "/api/tracks" && req.method === "POST") {
      const body = JSON.parse(await readBody(req));
      const { title, artist, genre, audioData, audioName } = body;
      if (!title || !artist || !audioData) {
        return sendJson(res, 400, { error: "Faltam título, artista ou áudio." });
      }
      // audioData é um data URL (ex: data:audio/mpeg;base64,...)
      const match = audioData.match(/^data:(audio\/[a-z0-9.+-]+);base64,(.+)$/i);
      if (!match) return sendJson(res, 400, { error: "Áudio inválido. Envie um arquivo MP3, WAV ou OGG." });
      const ext = match[1].split("/")[1].replace("mpeg", "mp3").replace("x-wav", "wav");
      const fileName = `track-${Date.now()}.${ext}`;
      fs.writeFileSync(path.join(UPLOADS_DIR, fileName), Buffer.from(match[2], "base64"));

      const data = loadData();
      const track = {
        id: `track-${Date.now()}`,
        title: String(title).slice(0, 100),
        artist: String(artist).slice(0, 100),
        genre: String(genre || "Outros").slice(0, 50),
        audioUrl: `/uploads/${fileName}`,
        audioName: String(audioName || fileName).slice(0, 120),
        likes: 0,
        demo: false,
      };
      data.tracks.unshift(track);
      saveData(data);
      return sendJson(res, 201, track);
    }

    const likeMatch = pathname.match(/^\/api\/tracks\/([^/]+)\/like$/);
    if (likeMatch && req.method === "POST") {
      const data = loadData();
      const track = data.tracks.find((t) => t.id === likeMatch[1]);
      if (!track) return sendJson(res, 404, { error: "Música não encontrada." });
      track.likes += 1;
      saveData(data);
      return sendJson(res, 200, { likes: track.likes });
    }

    if (pathname === "/api/playlists" && req.method === "GET") {
      const data = loadData();
      return sendJson(res, 200, data.playlists);
    }

    if (pathname === "/api/playlists" && req.method === "POST") {
      const body = JSON.parse(await readBody(req));
      if (!body.name) return sendJson(res, 400, { error: "Dê um nome para a playlist." });
      const data = loadData();
      const playlist = { id: `pl-${Date.now()}`, name: String(body.name).slice(0, 80), trackIds: [] };
      data.playlists.push(playlist);
      saveData(data);
      return sendJson(res, 201, playlist);
    }

    const addMatch = pathname.match(/^\/api\/playlists\/([^/]+)\/tracks$/);
    if (addMatch && req.method === "POST") {
      const body = JSON.parse(await readBody(req));
      const data = loadData();
      const playlist = data.playlists.find((p) => p.id === addMatch[1]);
      if (!playlist) return sendJson(res, 404, { error: "Playlist não encontrada." });
      if (!data.tracks.some((t) => t.id === body.trackId)) {
        return sendJson(res, 404, { error: "Música não encontrada." });
      }
      if (!playlist.trackIds.includes(body.trackId)) playlist.trackIds.push(body.trackId);
      saveData(data);
      return sendJson(res, 200, playlist);
    }

    // ---------- Arquivos ----------
    if (pathname.startsWith("/uploads/")) {
      const file = path.join(UPLOADS_DIR, path.basename(pathname));
      return serveFile(res, file);
    }

    const filePath = path.join(PUBLIC_DIR, pathname === "/" ? "index.html" : pathname);
    // Evita sair da pasta public
    if (!filePath.startsWith(PUBLIC_DIR)) {
      res.writeHead(403);
      return res.end("Acesso negado.");
    }
    return serveFile(res, filePath);
  } catch (err) {
    console.error(err);
    return sendJson(res, 500, { error: err.message || "Erro no servidor." });
  }
});

server.listen(PORT, () => {
  console.log(`🎵 Onda Sonora rodando em http://localhost:${PORT}`);
});
