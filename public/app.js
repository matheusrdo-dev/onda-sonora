// Onda Sonora — aplicativo web (fala com o servidor próprio em /api)
let musicas = [];
let playlists = [];
let indiceAtual = -1;

const audio = document.getElementById("audio");
const tocandoEl = document.getElementById("tocando");
const listaEl = document.getElementById("lista-musicas");
const listaPlEl = document.getElementById("lista-playlists");

async function carregar() {
  musicas = await (await fetch("/api/tracks")).json();
  playlists = await (await fetch("/api/playlists")).json();
  renderizarMusicas();
  renderizarPlaylists();
}

function renderizarMusicas() {
  const termo = (document.getElementById("busca").value || "").toLowerCase();
  const filtradas = musicas.filter((m) =>
    `${m.title} ${m.artist} ${m.genre}`.toLowerCase().includes(termo)
  );
  listaEl.innerHTML = filtradas.length
    ? filtradas
        .map((m) => {
          const i = musicas.indexOf(m);
          return `
          <div class="musica">
            <div class="info">
              <strong>${m.title}</strong>
              <span>${m.artist} · ${m.genre} · ❤️ ${m.likes}</span>
            </div>
            <div class="acoes">
              <button onclick="tocar(${i})">▶ Ouvir</button>
              <button onclick="curtir('${m.id}')">❤️</button>
            </div>
          </div>`;
        })
        .join("")
    : "<p>Nenhuma música encontrada.</p>";
}

function renderizarPlaylists() {
  listaPlEl.innerHTML = playlists
    .map((p) => {
      const nomes = p.trackIds
        .map((id) => musicas.find((m) => m.id === id)?.title)
        .filter(Boolean);
      return `
      <div class="playlist">
        <strong>${p.name}</strong>
        <span>${nomes.length ? nomes.join(" · ") : "Playlist vazia — ouça uma música e adicione por aqui em breve."}</span>
      </div>`;
    })
    .join("");
}

function tocar(i) {
  indiceAtual = i;
  const m = musicas[i];
  audio.src = m.audioUrl;
  audio.play();
  tocandoEl.textContent = `🎵 ${m.title} — ${m.artist}`;
}

async function curtir(id) {
  const res = await fetch(`/api/tracks/${id}/like`, { method: "POST" });
  if (res.ok) {
    const m = musicas.find((x) => x.id === id);
    const data = await res.json();
    m.likes = data.likes;
    renderizarMusicas();
  }
}

document.getElementById("busca").addEventListener("input", renderizarMusicas);

document.getElementById("proxima").addEventListener("click", () => {
  if (!musicas.length) return;
  tocar((indiceAtual + 1) % musicas.length);
});

document.getElementById("anterior").addEventListener("click", () => {
  if (!musicas.length) return;
  tocar((indiceAtual - 1 + musicas.length) % musicas.length);
});

audio.addEventListener("ended", () => {
  if (musicas.length) tocar((indiceAtual + 1) % musicas.length);
});

document.getElementById("form-upload").addEventListener("submit", async (e) => {
  e.preventDefault();
  const status = document.getElementById("up-status");
  const arquivo = document.getElementById("up-arquivo").files[0];
  if (!arquivo) return;
  status.textContent = "Enviando...";
  const reader = new FileReader();
  reader.onload = async () => {
    const res = await fetch("/api/tracks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: document.getElementById("up-titulo").value,
        artist: document.getElementById("up-artista").value,
        genre: document.getElementById("up-genero").value || "Outros",
        audioData: reader.result,
        audioName: arquivo.name,
      }),
    });
    if (res.ok) {
      status.textContent = "✅ Música publicada!";
      e.target.reset();
      carregar();
    } else {
      const err = await res.json().catch(() => ({}));
      status.textContent = "❌ " + (err.error || "Não foi possível publicar.");
    }
  };
  reader.readAsDataURL(arquivo);
});

document.getElementById("form-playlist").addEventListener("submit", async (e) => {
  e.preventDefault();
  const nome = document.getElementById("pl-nome").value;
  const res = await fetch("/api/playlists", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: nome }),
  });
  if (res.ok) {
    e.target.reset();
    carregar();
  }
});

carregar();
