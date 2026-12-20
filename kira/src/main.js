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
          ok: false,Migrate this project to gemini-3.8-flash using https://aistudio.google.com/docs/models/gemini-3.8-flash.md and https://raw.githubusercontent.com/google-gemini/gemini-skills/main/skills/gemini-api-dev/SKILL.md. Ask me to confirm which files or directories to edit first.
          error: 'Falta la variable de entorno GEMINI_API_KEY en Appwrite',
        },
        500
      );
    }

    const model = process.env.GEMINI_MODEL || 'gemini-4-hydrogen';
    const url = 'https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}'`;`



    log(`Kira enviando prompt a ${model} via interactions`);

    const geminiRes = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        model,
        input: prompt,
      }),
      signal: AbortSignal.timeout(10000),
    });

    const rawText = await geminiRes.text();
    let data = {};
    try {
      data = rawText ? JSON.parse(rawText) : {};
    } catch {
      data = { raw: rawText };
    }

    if (!geminiRes.ok) {
      const msg =
        data?.error?.message ||
        data?.message ||
        rawText ||
        `Error HTTP ${geminiRes.status}`;
      error(`Gemini falló (${geminiRes.status}): ${msg}`);
      return res.json({ ok: false, status: geminiRes.status, error: msg }, 502);
    }

    const outputs = Array.isArray(data?.outputs) ? data.outputs : [];
    const reply =
      outputs
        .map((item) => item?.text ?? item?.content ?? '')
        .filter((v) => typeof v === 'string')
        .join('')
        .trim() ||
      data?.output_text ||
      '';

    const payload = {
      ok: true,
      model,
      reply,
    };
    if (!reply) {
      payload.raw = data;
    }

    return res.json(payload);
  } catch (err) {
    error(`Error en Kira: ${err.message}`);
    return res.json({ ok: false, error: err.message }, 500);
  }
};
