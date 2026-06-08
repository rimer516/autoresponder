# 🤖 WhatsApp Claude Bot

Bot de WhatsApp que responde mensajes automáticamente usando la IA de Claude (Anthropic).

---

## ⚠️ Advertencia

Este bot usa `whatsapp-web.js`, una librería **no oficial**. Úsalo bajo tu responsabilidad,
ya que va en contra de los Términos de Servicio de WhatsApp y podría resultar en el baneo
temporal o permanente de tu número.

---

## 📋 Requisitos

- **Node.js** v18 o superior → https://nodejs.org
- **Google Chrome** instalado (lo usa Puppeteer internamente)
- **API Key de Anthropic** → https://console.anthropic.com
- Conexión a internet estable

---

## 🚀 Instalación y uso

### 1. Instalar dependencias

```bash
cd whatsapp-claude-bot
npm install
```

> La primera instalación puede tardar varios minutos porque descarga Chromium.

### 2. Configurar tu API Key

**Opción A — Variable de entorno (recomendado):**
```bash
# Linux / Mac
export ANTHROPIC_API_KEY="sk-ant-tu-clave-aqui"

# Windows (CMD)
set ANTHROPIC_API_KEY=sk-ant-tu-clave-aqui
```

**Opción B — Directo en el código:**
Abre `index.js` y reemplaza `"TU_API_KEY_AQUI"` con tu clave.

### 3. Iniciar el bot

```bash
node index.js
```

### 4. Escanear el QR

Aparecerá un código QR en la terminal. Ábrelo con tu WhatsApp:

> **WhatsApp → ⋮ Menú → Dispositivos vinculados → Vincular dispositivo**

¡Listo! El bot empezará a responder mensajes automáticamente.

---

## ⚙️ Configuración

Edita las variables al inicio de `index.js`:

| Variable | Descripción | Default |
|----------|-------------|---------|
| `SYSTEM_PROMPT` | Personalidad y comportamiento del bot | Asistente amigable |
| `IGNORAR_NUMEROS` | Lista de números que el bot ignora | `[]` |
| `SOLO_MENSAJES_PRIVADOS` | Si `true`, ignora grupos | `true` |
| `MAX_HISTORIAL` | Turnos de conversación a recordar | `10` |

### Ejemplo: cambiar la personalidad

```js
const SYSTEM_PROMPT = `Eres el asistente de soporte de Mi Empresa.
Solo respondes preguntas sobre nuestros productos.
Si no sabes algo, di que un agente humano contactará al cliente pronto.`;
```

---

## 📁 Estructura del proyecto

```
whatsapp-claude-bot/
├── index.js          ← Código principal del bot
├── package.json      ← Dependencias
├── .env.example      ← Ejemplo de variables de entorno
├── .gitignore
└── .wwebjs_auth/     ← Sesión de WhatsApp (se crea automáticamente)
```

---

## 🔄 Mantenerlo corriendo en un servidor (VPS)

Usa `pm2` para que el bot no se detenga si cierras la terminal:

```bash
npm install -g pm2
pm2 start index.js --name whatsapp-bot
pm2 save
pm2 startup
```

---

## 🛑 Detener el bot

```bash
# Si lo corres directo:
Ctrl + C

# Si usas pm2:
pm2 stop whatsapp-bot
```

---

## ❓ Problemas comunes

**Error: "Session closed"** → Vuelve a escanear el QR con `node index.js`

**El QR no aparece** → Asegúrate de tener Chrome instalado y Node.js v18+

**Respuestas lentas** → Normal en la primera respuesta; las siguientes son más rápidas

**Baneo de WhatsApp** → Este es un riesgo real con bots no oficiales. Usa con moderación.
