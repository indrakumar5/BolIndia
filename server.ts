import express from 'express';
import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { WebSocketServer, WebSocket } from 'ws';
import {
  GoogleGenAI,
  Modality,
  Type,
  type FunctionDeclaration,
  type LiveServerMessage,
} from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function parseDataUrl(dataUrl: string): { mimeType: string; data: string } | null {
  const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) return null;
  return { mimeType: match[1], data: match[2] };
}

function describePointLocation(xPercent: number, yPercent: number): string {
  const horiz = xPercent < 33 ? 'left' : xPercent > 66 ? 'right' : 'center';
  const vert = yPercent < 33 ? 'top' : yPercent > 66 ? 'bottom' : 'middle';
  return `${vert}-${horiz} (${Math.round(xPercent)}% from left, ${Math.round(yPercent)}% from top)`;
}

const applyPointedEditDeclaration: FunctionDeclaration = {
  name: 'apply_pointed_edit',
  description:
    'Triggers Nano Banana image editing at the exact region the user pointed to on the picture once the user confirms what change they want.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      instruction: {
        type: Type.STRING,
        description:
          'Clear, specific visual edit instruction describing exactly how to modify the pointed region while preserving the rest of the image.',
      },
      targetLabel: {
        type: Type.STRING,
        description: 'Short label of the object or area at the pointed spot (e.g., blue wall, bicycle, signboard).',
      },
    },
    required: ['instruction'],
  },
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '20mb' }));

  app.get('/api/health', (_req, res) => {
    const ai = getGeminiClient();
    res.json({
      ok: true,
      service: 'BolIndia',
      geminiConfigured: Boolean(ai),
    });
  });

  app.post('/api/edit-image', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured on the server. Core BolIndia voice guidance runs without any API keys; add a paid GEMINI_API_KEY to enable Nano Banana picture editing.',
      });
      return;
    }

    try {
      const {
        imageDataUrl,
        markedImageDataUrl,
        instruction,
        pointX = 50,
        pointY = 50,
        radiusPercent = 12,
        highQuality = false,
      } = req.body as {
        imageDataUrl?: string;
        markedImageDataUrl?: string;
        instruction?: string;
        pointX?: number;
        pointY?: number;
        radiusPercent?: number;
        highQuality?: boolean;
      };

      if (!imageDataUrl || !instruction?.trim()) {
        res.status(400).json({ error: 'Both an image and an edit instruction are required.' });
        return;
      }

      const parsedOriginal = parseDataUrl(imageDataUrl);
      if (!parsedOriginal) {
        res.status(400).json({ error: 'Invalid base64 image data URL.' });
        return;
      }

      const locationText = describePointLocation(Number(pointX), Number(pointY));
      const model = highQuality ? 'gemini-nano-banana-2.1' : 'gemini-3.1-flash-lite-image';

      const parts: Array<{ inlineData?: { data: string; mimeType: string }; text?: string }> = [
        {
          inlineData: {
            data: parsedOriginal.data,
            mimeType: parsedOriginal.mimeType,
          },
        },
      ];

      const parsedMarked = markedImageDataUrl ? parseDataUrl(markedImageDataUrl) : null;
      if (parsedMarked) {
        parts.push({
          inlineData: {
            data: parsedMarked.data,
            mimeType: parsedMarked.mimeType,
          },
        });
      }

      const promptText = parsedMarked
        ? `The first image is the clean original photo. The second image shows a red target reticle highlighting the exact area the user pointed to at ${locationText} (approximate region radius ${Math.round(Number(radiusPercent))}% of width). Edit ONLY the pointed area in the first image according to this instruction: "${instruction.trim()}". Do not draw any red target circle or crosshair in the output, and keep the rest of the image natural and consistent.`
        : `Edit ONLY the area located at ${locationText} (approximate region radius ${Math.round(Number(radiusPercent))}% of width) in this image according to this instruction: "${instruction.trim()}". Keep all other parts of the scene consistent and natural.`;

      parts.push({ text: promptText });

      const response = await ai.models.generateContent({
        model,
        contents: { parts },
      });

      let editedImageDataUrl: string | null = null;
      let modelNote = '';

      for (const part of response.candidates?.[0]?.content?.parts ?? []) {
        if (part.inlineData?.data) {
          const mime = part.inlineData.mimeType ?? 'image/png';
          editedImageDataUrl = `data:${mime};base64,${part.inlineData.data}`;
        } else if (part.text) {
          modelNote += part.text;
        }
      }

      if (!editedImageDataUrl) {
        res.status(502).json({
          error: modelNote || 'Nano Banana returned no edited image. Try rephrasing your change.',
        });
        return;
      }

      res.json({
        editedImageDataUrl,
        modelUsed: model,
        note: modelNote.trim() || undefined,
      });
    } catch (err: unknown) {
      const errorObj = err as { status?: number; message?: string };
      const status = typeof errorObj?.status === 'number' ? errorObj.status : 500;
      const message =
        errorObj?.message || 'Failed to edit image with Nano Banana. Check API key and quota.';
      res.status(status).json({ error: message });
    }
  });

  if (IS_PRODUCTION) {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('/{*splat}', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/api/live' });

  wss.on('connection', async (clientWs: WebSocket) => {
    const ai = getGeminiClient();
    if (!ai) {
      clientWs.send(
        JSON.stringify({
          error:
            'GEMINI_API_KEY is not configured on the server. Add a Gemini API key to use real-time Gemini Live voice editing, or use the offline BolIndia voice guide.',
        })
      );
      clientWs.close();
      return;
    }

    let session: Awaited<ReturnType<typeof ai.live.connect>> | null = null;

    try {
      session = await ai.live.connect({
        model: 'gemini-3.8-live',
        config: {
          responseModalities: [Modality.AUDIO],
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Zephyr' },
            },
          },
          tools: [{ functionDeclarations: [applyPointedEditDeclaration] }],
          systemInstruction:
            'You are BolIndia Picture Studio voice assistant. The user is pointing at a specific spot on an image (marked with a red crosshair reticle in incoming video frames) and speaking how they want to change it (in English or Hindi). Acknowledge briefly and clearly what they pointed at, and immediately call the apply_pointed_edit tool with a clear English edit instruction so Nano Banana can edit that pointed spot.',
        },
        callbacks: {
          onmessage: (message: LiveServerMessage) => {
            if (clientWs.readyState !== WebSocket.OPEN) return;

            const content = message.serverContent;
            if (content?.inputTranscription?.text) {
              clientWs.send(
                JSON.stringify({ inputTranscript: content.inputTranscription.text })
              );
            }
            if (content?.outputTranscription?.text) {
              clientWs.send(
                JSON.stringify({ outputTranscript: content.outputTranscription.text })
              );
            }
            for (const part of content?.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                clientWs.send(JSON.stringify({ audio: part.inlineData.data }));
              }
            }
            if (content?.interrupted) {
              clientWs.send(JSON.stringify({ interrupted: true }));
            }
            for (const call of message.toolCall?.functionCalls ?? []) {
              if (call.name === 'apply_pointed_edit') {
                const args = (call.args ?? {}) as {
                  instruction?: string;
                  targetLabel?: string;
                };
                clientWs.send(
                  JSON.stringify({
                    triggerEdit: {
                      instruction: args.instruction ?? '',
                      targetLabel: args.targetLabel ?? '',
                    },
                  })
                );
                session?.sendToolResponse({
                  functionResponses: [
                    {
                      id: call.id,
                      name: call.name,
                      response: {
                        status: 'started',
                        message: 'Applying Nano Banana edit to the pointed area now.',
                      },
                    },
                  ],
                });
              }
            }
          },
          onerror: (err: unknown) => {
            if (clientWs.readyState === WebSocket.OPEN) {
              const message =
                err instanceof Error ? err.message : 'Gemini Live session error.';
              clientWs.send(JSON.stringify({ error: message }));
            }
          },
          onclose: () => {
            if (clientWs.readyState === WebSocket.OPEN) {
              clientWs.close();
            }
          },
        },
      });

      clientWs.send(JSON.stringify({ ready: true }));
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Unable to start Gemini Live session.';
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify({ error: message }));
        clientWs.close();
      }
      return;
    }

    clientWs.on('message', (raw) => {
      if (!session) return;
      try {
        const msg = JSON.parse(raw.toString()) as {
          audio?: string;
          video?: string;
          text?: string;
        };
        if (msg.audio) {
          session.sendRealtimeInput({
            audio: { data: msg.audio, mimeType: 'audio/pcm;rate=16000' },
          });
        }
        if (msg.video) {
          session.sendRealtimeInput({
            video: { data: msg.video, mimeType: 'image/jpeg' },
          });
        }
        if (msg.text) {
          session.sendRealtimeInput({
            text: msg.text,
          });
        }
      } catch {
        // Ignore malformed frame payloads
      }
    });

    clientWs.on('close', () => {
      try {
        session?.close();
      } catch {
        // Ignore cleanup errors
      }
    });
  });

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`BolIndia server listening on http://localhost:${PORT}`);
  });
}

startServer();
