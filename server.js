const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

app.post('/claude', async (req, res) => {
  try {
    const { apiKey, payload } = req.body;
    if (!apiKey) return res.status(400).json({ error: { message: 'API key no proporcionada' } });
    if (!payload) return res.status(400).json({ error: { message: 'Payload vacío' } });

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();
    res.status(response.status).json(data);
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.get('/health', (req, res) => res.json({ status: 'ok', service: 'Tasty Care API' }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Tasty Care server running on port ${PORT}`));

// Ruta para generar posts completos desde la app
app.post('/generar', async (req, res) => {
  try {
    const { apiKey, semana, evento, tonoGeneral, slots, brand } = req.body;
    if (!apiKey) return res.status(400).json({ error: 'API key no proporcionada' });
    if (!slots || !slots.length) return res.status(400).json({ error: 'Sin slots configurados' });

    const tonosDesc = {
      motivacional: 'inspiracional, que motive a cambiar hábitos, energético',
      urgente: 'con urgencia suave, disponibilidad limitada, llama a actuar hoy',
      suave: 'informativo y tranquilo, sin presión, explica el servicio',
      festivo: `relacionado con el evento especial: "${evento || 'evento de la semana'}"`,
      educativo: 'enseña algo sobre nutrición, hábitos o el proceso, no vende directamente',
      neutro: 'directo y claro, sin tono específico dominante'
    };

    const tipoImagenes = {
      platillo: 'usa el término específico del platillo en inglés',
      marca: 'motivational healthy lifestyle person fitness',
      cta: 'happy person healthy food delivery smiling',
      educativo: 'nutrition food ingredients healthy education',
      conversacional: 'people enjoying food together social meal',
      festivo: 'celebration food festive colorful meal',
      valores: 'fresh real ingredients cooking natural food'
    };

    const slotLines = slots.map(s =>
      `- ${s.diaLabel} (${s.horario === 'manana' ? '☀️ 9 AM' : '🌙 6 PM'}): tipo="${s.tipoLabel}" | platillo="${s.platillo || 'N/A'}" | tono="${s.tonoLabel}"`
    ).join('\n');

    const prompt = `Eres el experto en marketing de ${brand.nombre}. ${brand.desc}. Tono de voz: ${brand.tono}.

SEMANA: ${semana}${evento ? `\nEVENTO ESPECIAL: ${evento}` : ''}
TONO GENERAL: ${tonosDesc[tonoGeneral] || tonoGeneral}

POSTS A GENERAR:
${slotLines}

GUÍA DE TIPOS:
- Platillo: muestra el platillo apetitoso, explica que es balanceado, CTA a escribir
- Marca: inspira cambio de hábitos, visión de ${brand.nombre}, no vende directamente
- CTA directo: llamada clara a escribir por WhatsApp, probar, referir
- Educativo: enseña algo útil sobre nutrición o el servicio, sin vender
- Conversacional: pregunta a la audiencia, invita a comentar
- Festivo: conecta con el evento especial de forma natural
- Valores: ingredientes reales, transparencia, sin culpa, sin dieta aburrida

REGLA DE IMÁGENES por tipo:
- Platillo → término específico del platillo en inglés (ej: "shrimp louisiana spicy food")
- Marca → "motivational healthy lifestyle fitness person"
- CTA → "happy person healthy food delivery smiling"
- Educativo → "nutrition fresh ingredients healthy education"
- Conversacional → "people enjoying food together social"
- Festivo → "celebration festive colorful food party"
- Valores → "fresh real ingredients natural cooking"

Para CADA slot genera un objeto JSON con:
- dia, horario, tipo, platillo, caption (3-4 párrafos + CTA con 💬 o 📦), hashtags (10-12 incluyendo ${brand.hashtags}), primer_comentario, busqueda_imagen

Responde ÚNICAMENTE con array JSON válido. Sin texto, sin backticks.`;

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': apiKey, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: 'claude-sonnet-4-6', max_tokens: 5000, messages: [{ role: 'user', content: prompt }] })
    });

    const data = await response.json();
    if (!data.content) return res.status(500).json({ error: data.error?.message || 'Error en Claude' });

    const texto = data.content.map(b => b.text || '').join('');
    const clean = texto.replace(/```json|```/g, '').trim();
    const posts = JSON.parse(clean);

    res.json({ posts });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
