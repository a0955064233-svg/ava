import { GoogleGenAI } from "@google/genai";
import { Expense, Member } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const analyzeExpenses = async (expenses: Expense[], members: Member[]): Promise<string> => {
  if (!apiKey) {
    return "請設定 API Key 以使用智能分析功能。";
  }

  if (expenses.length === 0) {
    return "目前沒有帳款資料可供分析。";
  }

  // Prepare data for the prompt
  const dataSummary = {
    members: members.map(m => ({ id: m.id, name: m.name })),
    expenses: expenses.map(e => ({
      title: e.title,
      amount: e.amount,
      payer: members.find(m => m.id === e.payerId)?.name || 'Unknown',
      involvedCount: e.involvedMemberIds.length
    }))
  };

  const prompt = `
    你是一個幽默且專業的財務助理。請根據以下的 AA 制分帳活動資料，用繁體中文生成一段約 100-150 字的總結。
    
    資料：
    ${JSON.stringify(dataSummary, null, 2)}
    
    分析重點：
    1. 活動的消費主題或氣氛（例如：大家是吃貨、還是省錢達人）。
    2. 誰是最大的「金主」（先墊付最多的人）。
    3. 給團隊一個關於未來省錢或聚會的有趣建議。
    
    請保持語氣輕鬆有趣。
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "無法生成分析結果。";
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return "分析過程中發生錯誤，請稍後再試。";
  }
};