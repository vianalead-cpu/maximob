// O Cloudflare entrega arquivos estáticos sem suporte a "Range", e o Safari (iPhone/Mac)
// não toca vídeo sem isso. Este código devolve só o trecho do vídeo que o navegador pediu.
export default {
  async fetch(request, env) {
    const range = request.headers.get("Range");
    if (request.method !== "GET" || !range) {
      const res = await env.ASSETS.fetch(request);
      const out = new Response(res.body, res);
      if (res.ok) out.headers.set("Accept-Ranges", "bytes");
      return out;
    }

    // Pede o arquivo inteiro, sem cabeçalhos condicionais que poderiam gerar um 304.
    const res = await env.ASSETS.fetch(new Request(request.url));
    if (res.status !== 200) return res;

    const headers = new Headers(res.headers);
    headers.set("Accept-Ranges", "bytes");

    // Se o arquivo mudou desde o último trecho, o navegador precisa recebê-lo inteiro.
    const ifRange = request.headers.get("If-Range");
    const match = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
    if (!match || (!match[1] && !match[2]) || (ifRange && ifRange !== headers.get("ETag"))) {
      return new Response(res.body, { status: 200, headers });
    }

    const file = await res.arrayBuffer();
    const size = file.byteLength;
    const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
    const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
    if (start >= size || start > end) {
      return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
    }

    headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
    headers.set("Content-Length", String(end - start + 1));
    return new Response(file.slice(start, end + 1), { status: 206, headers });
  },
};
