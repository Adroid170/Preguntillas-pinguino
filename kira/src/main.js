export default async ({ req, res, log, error }) => {
  try {
    const body =
      typeof req.body === 'string' && req.body.length > 0
        ? JSON.parse(req.body)
        : req.body || {};

    const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';

    if (!prompt) {
      return res.json(
        {
          ok: false,
          error: 'Envía un campo "prompt" en el body, por ejemplo {"prompt":"Hola"}',
        },
        400
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.json(
        {
          ok: false,
          error: 'Falta la variable de entorno GEMINI_API_KEY en Appwrite',
        },
        500
      );
    }

    const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;

    log(`Kira enviando prompt a ${model}`);

    const geminiRes = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
      }),
    });

    const data = await geminiRes.json();

    if (!geminiRes.ok) {
      const msg = data?.error?.message || `Error HTTP ${geminiRes.status}`;
      error(`Gemini falló: ${msg}`);
      return res.json({ ok: false, error: msg }, 502);
    }

    const reply =
      data?.candidates?.[0]?.content?.parts
        ?.map((p) => p.text || '')
        .join('')
        .trim() || '';

    return res.json({
      ok: true,
      model,
      reply,
    });
  } catch (err) {
    error(`Error en Kira: ${err.message}`);
    return res.json({ ok: false, error: err.message }, 500);
  }
};
