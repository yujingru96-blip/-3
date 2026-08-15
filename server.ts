import express from "express";
import path from "path";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "15mb" }));

// Server-side Gemini client helper
function getGeminiClient(customApiKey?: string) {
  const key = customApiKey || process.env.GEMINI_API_KEY;
  if (!key) {
    throw new Error("GEMINI_API_KEY is not configured on server or in custom settings.");
  }
  return new GoogleGenAI({
    apiKey: key,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Health Check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", serverTime: new Date().toISOString() });
});

// Real Chat Endpoint (supports Gemini default or OpenAI-compatible custom endpoint)
app.post("/api/chat", async (req, res) => {
  try {
    const {
      messages,
      systemInstruction,
      customEndpoint,
      customApiKey,
      model = "gemini-3.7-flash",
      temperature = 0.85,
    } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Invalid messages array." });
    }

    // If user provided a custom OpenAI-compatible endpoint
    if (customEndpoint && customEndpoint.trim() !== "") {
      try {
        const targetUrl = customEndpoint.endsWith("/chat/completions")
          ? customEndpoint
          : `${customEndpoint.replace(/\/+$/, "")}/chat/completions`;

        const openaiMessages = [
          ...(systemInstruction ? [{ role: "system", content: systemInstruction }] : []),
          ...messages.map((m: any) => ({
            role: m.role === "ai" || m.role === "assistant" ? "assistant" : "user",
            content: m.content,
          })),
        ];

        const customRes = await fetch(targetUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${customApiKey || ""}`,
          },
          body: JSON.stringify({
            model: model || "gpt-3.5-turbo",
            messages: openaiMessages,
            temperature: temperature ?? 0.85,
          }),
        });

        if (!customRes.ok) {
          const errText = await customRes.text();
          return res.status(customRes.status).json({
            error: `Custom API Error (${customRes.status}): ${errText}`,
          });
        }

        const data = await customRes.json();
        const replyText =
          data.choices?.[0]?.message?.content ||
          data.choices?.[0]?.text ||
          "";

        return res.json({ text: replyText });
      } catch (err: any) {
        return res.status(500).json({
          error: `Failed to connect to custom API: ${err.message}`,
        });
      }
    }

    // Default: use Google GenAI SDK server-side
    const ai = getGeminiClient(customApiKey);

    // Format dialogue history for Gemini contents
    const contents: any[] = [];

    for (const msg of messages) {
      contents.push({
        role: msg.role === "ai" || msg.role === "assistant" || msg.role === "model" ? "model" : "user",
        parts: [{ text: msg.content }],
      });
    }

    const response = await ai.models.generateContent({
      model: model || "gemini-3.7-flash",
      contents,
      config: {
        systemInstruction: systemInstruction || "You are a real, intimate, warm human texting a friend.",
        temperature: Math.min(Math.max(temperature || 0.85, 0.1), 1.5),
      },
    });

    const reply = response.text || "";
    return res.json({ text: reply });
  } catch (error: any) {
    console.error("Chat generation error:", error);
    return res.status(500).json({
      error: error.message || "Failed to generate chat reply.",
    });
  }
});

// Auto Memory Extraction Endpoint
app.post("/api/extract-memory", async (req, res) => {
  try {
    const { messages, customApiKey } = req.body;
    if (!messages || messages.length === 0) {
      return res.status(400).json({ error: "No messages to extract memory from." });
    }

    const ai = getGeminiClient(customApiKey);

    const dialogSnippet = messages
      .slice(-10)
      .map((m: any) => `${m.role === "user" ? "用户" : "对方"}: ${m.content}`)
      .join("\n");

    const prompt = `请分析以下最新的两人聊天记录，提取出1~3条值得长期保留的重要记忆事实（如：喜好、约定、重要生活事件、情感关键点、承诺、特殊经历）。
每条记忆必须给出1到5的权重评分（5为核心长期记忆，1为细微生活琐事）。
请严格以 JSON 格式输出数组，格式如下：
[
  {
    "content": "记忆内容摘要，例如：对方喜欢在周五晚上吃抹茶蛋糕",
    "weight": 4
  }
]

聊天记录如下：
${dialogSnippet}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    let memories = [];
    try {
      memories = JSON.parse(response.text || "[]");
    } catch {
      memories = [];
    }

    return res.json({ memories });
  } catch (error: any) {
    console.error("Memory extraction error:", error);
    return res.status(500).json({ error: error.message || "Memory extraction failed." });
  }
});

// Setup Vite or Static File Serving
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Mobile OS AI Companion Server running at http://localhost:${PORT}`);
  });
}

setupServer();
