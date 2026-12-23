

export default {
  async fetch(request) {
    const url = new URL(request.url);

    const headers = {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers });
    }

    if (url.pathname === "/") {
      return new Response(JSON.stringify({
        name: "LMT-MARKET-AI",
        status: "online",
        message: "Backend LMT AI aktif"
      }), { headers });
    }

    if (url.pathname === "/models") {
      try {
        const response = await fetch(
          "https://openrouter.ai/api/v1/models"
        );

        if (!response.ok) {
          return new Response(JSON.stringify({
            error: "Gagal mengambil katalog AI"
          }), { status: 502, headers });
        }

        const data = await response.json();

        const models = (data.data || [])
          .filter(m =>
            m.architecture?.output_modalities?.includes("text")
          )
          .slice(0, 32)
          .map(m => ({
            id: m.id,
            name: m.name,
            context_length: m.context_length
          }));

        return new Response(JSON.stringify({
          brand: "LMT-MARKET-AI",
          total: models.length,
          models
        }), { headers });

      } catch (error) {
        return new Response(JSON.stringify({
          error: "Server mengalami kesalahan"
        }), { status: 500, headers });
      }
    }

    return new Response(JSON.stringify({
      error: "Halaman tidak ditemukan"
    }), { status: 404, headers });
  }
};
