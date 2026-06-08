const { Client, LocalAuth } = require("whatsapp-web.js");
const qrcode = require("qrcode-terminal");
const Anthropic = require("@anthropic-ai/sdk");

// ─── CONFIGURACIÓN ───────────────────────────────────────────────────────────
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY || "TU_API_KEY_AQUI";

const SYSTEM_PROMPT = `Eres un asistente amigable que responde mensajes de WhatsApp.
Responde siempre de forma concisa, natural y en el mismo idioma que el usuario.
Evita respuestas muy largas. Sé útil y directo.`;

// Números que el bot IGNORARÁ (escribe los números con código de país, sin +)
// Ejemplo: "591XXXXXXXX" para Bolivia
const IGNORAR_NUMEROS = [
  // "591XXXXXXXXX",
];

// Si está en true, solo responde a mensajes privados (no grupos)
const SOLO_MENSAJES_PRIVADOS = true;

// ─── CLIENTE WHATSAPP ─────────────────────────────────────────────────────────
const client = new Client({
  authStrategy: new LocalAuth({ dataPath: "./.wwebjs_auth" }),
  puppeteer: {
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  },
});

// ─── CLIENTE ANTHROPIC ────────────────────────────────────────────────────────
const anthropic = new Anthropic({ apiKey: ANTHROPIC_API_KEY });

// Historial de conversación por contacto (en memoria)
const historialConversaciones = new Map();
const MAX_HISTORIAL = 10; // turnos máximos por conversación

// ─── EVENTOS ──────────────────────────────────────────────────────────────────
client.on("qr", (qr) => {
  console.log("\n📱 Escanea este QR con tu WhatsApp:\n");
  qrcode.generate(qr, { small: true });
  console.log("\nRuta: WhatsApp → Dispositivos vinculados → Vincular dispositivo\n");
});

client.on("ready", () => {
  console.log("✅ Bot conectado y listo en WhatsApp!");
  console.log("─".repeat(50));
});

client.on("auth_failure", (msg) => {
  console.error("❌ Error de autenticación:", msg);
});

client.on("disconnected", (reason) => {
  console.log("⚠️  Desconectado:", reason);
});

// ─── MANEJO DE MENSAJES ───────────────────────────────────────────────────────
client.on("message", async (msg) => {
  try {
    // Ignorar mensajes propios
    if (msg.fromMe) return;

    const chat = await msg.getChat();

    // Ignorar grupos si está configurado
    if (SOLO_MENSAJES_PRIVADOS && chat.isGroup) return;

    // Ignorar números en lista negra
    const numero = msg.from.replace("@c.us", "");
    if (IGNORAR_NUMEROS.includes(numero)) return;

    // Ignorar mensajes sin texto (audio, imagen, etc.)
    if (!msg.body || msg.body.trim() === "") {
      await msg.reply("Lo siento, solo puedo procesar mensajes de texto por ahora.");
      return;
    }

    const contacto = await msg.getContact();
    const nombre = contacto.pushname || numero;

    console.log(`📩 Mensaje de ${nombre} (${numero}): ${msg.body}`);

    // Mostrar "escribiendo..."
    await chat.sendStateTyping();

    // Obtener o iniciar historial de este contacto
    if (!historialConversaciones.has(msg.from)) {
      historialConversaciones.set(msg.from, []);
    }
    const historial = historialConversaciones.get(msg.from);

    // Agregar mensaje del usuario al historial
    historial.push({ role: "user", content: msg.body });

    // Mantener el historial acotado
    if (historial.length > MAX_HISTORIAL * 2) {
      historial.splice(0, 2);
    }

    // Llamar a Claude
    const respuesta = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages: historial,
    });

    const textoRespuesta = respuesta.content[0].text;

    // Agregar respuesta al historial
    historial.push({ role: "assistant", content: textoRespuesta });

    // Enviar respuesta
    await msg.reply(textoRespuesta);

    console.log(`📤 Respuesta a ${nombre}: ${textoRespuesta.substring(0, 80)}...`);
  } catch (error) {
    console.error("❌ Error procesando mensaje:", error.message);
    try {
      await msg.reply("Tuve un problema técnico. Intenta de nuevo en un momento.");
    } catch (_) {}
  }
});

// ─── INICIAR ──────────────────────────────────────────────────────────────────
console.log("🤖 Iniciando WhatsApp Claude Bot...");
client.initialize();
