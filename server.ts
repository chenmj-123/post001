import express from 'express';
import { GoogleGenAI } from '@google/genai';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '50mb' }));

  // API route for generating social media posts
  app.post('/api/generate-post', async (req, res) => {
    try {
      const { title, teacher, students, school, style, photoBase64, mimeType, customPrompt } = req.body;

      if (!title) {
        return res.status(400).json({ error: '請輸入專案或活動標題' });
      }

      const styleDescriptions: Record<string, string> = {
        touching: '感人溫馨風格：強調師生之間的情誼、背後的努力與汗水、成長的感動時刻，字裡行間流露真摯情感與溫度。',
        reflective: '深度省思風格：探討學習過程中的思辯、遇到挫折時的轉念與收穫、對教育意義與未來展現的深層思考。',
        inspirational: '激勵人心風格：充滿正能量與突破困難的勇氣，鼓勵大家勇敢追夢、不畏挑戰。',
        professional: '專業成果風格：展現學術或專案專業度、嚴謹的科學/藝術過程與卓越成果，適合對外發表。',
        grateful: '溫暖感恩風格：向指導老師、同儕夥伴、家長與學校表達誠摯感謝與不捨。'
      };

      const selectedStyleDesc = styleDescriptions[style] || styleDescriptions['touching'];

      const promptParts: any[] = [];

      if (photoBase64 && mimeType) {
        // Clean base64 header if present
        const base64Data = photoBase64.replace(/^data:image\/[a-z]+;base64,/, '');
        promptParts.push({
          inlineData: {
            mimeType: mimeType,
            data: base64Data
          }
        });
      }

      const textInstruction = `
你是一位專業的教育社群文案小幫手。請根據以下資訊，為學校、老師或學生量身打造一篇高人氣的社群貼文（適用於 Facebook、Instagram、Threads、Line）。

【基本資料】
- 標題 / 活動名稱：${title}
- 指導老師：${teacher || '未填寫'}
- 學生 / 團隊成員：${students || '未填寫'}
- 學校 / 單位：${school || '未填寫'}
- 文案風格：${style}（${selectedStyleDesc}）
${customPrompt ? `- 額外要求/補充說明：${customPrompt}` : ''}

【照片分析（若有提供照片）】
請仔細觀察附帶的活動照片，將照片中的真實畫面、氛圍、細節（例如學生的神情、專注的動作、得獎的喜悅、實驗場景等）自然融入貼文中。

【輸出格式】
請嚴格以 JSON 格式回傳（不要包含 markdown code block 以外的說明文字），結構如下：
{
  "postTitle": "吸睛的貼文標題或引言（含合適 Emoji）",
  "postBody": "完整的社群貼文內文（分段清晰，善用 emoji 與情感渲染力）",
  "keyHighlights": [
    "重點摘要 1（例如：突破性的實驗設計）",
    "重點摘要 2（例如：師生夜以繼日的討論）",
    "重點摘要 3（例如：收穫滿滿的成長體悟）"
  ],
  "hashtags": ["#標籤1", "#標籤2", "#標籤3", "#標籤4", "#標籤5"],
  "callToAction": "互動問句或結語（引導粉絲留言或按讚）",
  "photoCaption": "適合放在照片上的精簡圖卡文字（一句話金句）"
}
`;

      promptParts.push({ text: textInstruction });

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: { parts: promptParts },
        config: {
          responseMimeType: 'application/json',
          systemInstruction: '你是一位擅長教育與情感文案的社群總監，善於將平凡的教育成果轉化為扣人心弦、有深度且引發共鳴的社群貼文。'
        }
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error('AI 未能正常回傳內容，請稍後再試。');
      }

      let resultJson;
      try {
        // Strip markdown backticks if any
        const cleaned = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        resultJson = JSON.parse(cleaned);
      } catch (parseErr) {
        console.error('JSON Parse error:', responseText);
        // Fallback structure
        resultJson = {
          postTitle: `✨ ${title}`,
          postBody: responseText,
          keyHighlights: ['師生共同努力的成果', '點滴成長與省思', '未來持續前行'],
          hashtags: ['#教育成果', '#師生情誼', '#專案發表', '#學習歷程', '#感動時刻'],
          callToAction: '大家覺得這次的專案最棒的地方在哪裡呢？歡迎留言分享！',
          photoCaption: title
        };
      }

      res.json(resultJson);
    } catch (error: any) {
      console.error('Generate post error:', error);
      res.status(500).json({ error: error.message || '生成貼文時發生錯誤' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const staticPath = path.resolve(__dirname, 'dist');
    app.use(express.static(staticPath));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(staticPath, 'index.html'));
    });
  }

  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
  });
}

createServer();
