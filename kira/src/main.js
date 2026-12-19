export default async ({ req, res, log, error }) => {
  try {
    const body =
      typeof req.body === 'string' && req.body.length > 0
        ? JSON.parse(req.body)
        : req.body || {};

    log(`Kira recibió ${req.method} en ${req.path}`);

    return res.json({
      ok: true,
      message: 'Kira funcionando en Appwrite',
      method: req.method,
      path: req.path,
      received: body,
    });
  } catch (err) {
    error(`Error en Kira: ${err.message}`);
    return res.json(
      {
        ok: false,
        error: err.message,
      },
      500
    );
  }
};

