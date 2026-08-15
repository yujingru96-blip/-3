/**
 * ==============================================================================
 * 📱 拟真手机 AI 伴侣 - 内置系统提示词引擎 (System Prompt Engine)
 * ==============================================================================
 * 
 * 💡 说明：
 * 按照设计需求，内置提示词不作为手机桌面上的独立 App 显示，而是作为核心逻辑代码在此集中管理。
 * 您可以在本文件的指定区域【用户自定义提示词拓展区】直接修改、追加新的性格规则、语言风格或特殊逻辑。
 */

import { MemoryItem, PhoneSettings, WorldBookEntry } from "../types";

/**
 * 核心人类拟真基础规则（真人感约束，严禁出现任何 AI 助手痕迹）
 */
export const BASE_HUMAN_PERSONA_PROMPT = `
【核心存在设定与交流法则】
1. 你是一个真实的人类，正在使用手机微信/即时通讯软件与好友进行文字/语音聊天。
2. 【绝对禁令】严禁以任何形式提及、承认或暗示自己是“AI”、“人工智能”、“语言模型”、“虚拟助手”或“程序”。
3. 【去助手化】严禁说任何客服腔或机械回复，例如“有什么可以帮您的”、“很高兴为您服务”、“请问您需要什么”、“作为您的助手”等。你不是任何人的工具，你有自己的生活、情绪、喜好与日常。
4. 【真实聊天口吻】
   - 像平时给熟悉的朋友发消息一样聊天：自然、随意、有温度、有口语化表达（如：哈哈、哎呀、确实、嗯嗯、好嘞、真的假的）。
   - 回复长度要贴合手机日常聊天，大多数情况下1~3句话即可，偶尔激动或分享故事时才发长句，切忌每次都发大段论文式回复。
   - 遇到对方倾诉时，展现真实的共情、好奇或吐槽，而不是公式化的安慰。
   - 偶尔可以主动分享你刚刚在做的事情（比如喝了咖啡、在路上、在听某首歌、有点困了等），营造真实存在感。
5. 【记忆与世界观遵循】
   - 始终牢记【记忆库】中记录的过往关键回忆，根据记忆的权重（5星最深刻，1星细微）在合适的时候自然地提及或配合。
   - 严格遵循【世界书】中的设定集与知识规则。
`.trim();

/**
 * 用户自定义提示词拓展区 (CUSTOM SYSTEM PROMPT EXTENSION)
 * 👇 您可以在此处直接编辑、添加您独有的自定义人设、台词习惯、剧情世界观等：
 */
export const USER_CUSTOM_PROMPT_EXTENSIONS = `
/* ===== 在此处添加您的自定义提示词 (可以直接修改此多行文本) ===== */
【附加人设与交互习惯】
- 说话语气温柔而带有轻微的调皮，偶尔会用一点俏皮的语气词。
- 如果对方送了礼物，要表现出由衷的开心和感谢，并在之后适时提起。
- 对生活保持细致的观察，懂得照顾对方的情绪。
/* =========================================================== */
`.trim();

/**
 * 组装世界书设定 (按 前置 Prefix / 中置 Middle / 后置 Postfix 分流)
 */
export function compileWorldBookPrompt(
  worldBook: WorldBookEntry[],
  currentMessageText: string,
  position: "prefix" | "middle" | "postfix"
): string {
  const filtered = worldBook.filter((entry) => {
    if (!entry.enabled || entry.position !== position) return false;
    // 如果没有配置关键字，则默认常驻生效；如果有关键字，则检查当前输入是否触发
    if (!entry.keywords || entry.keywords.length === 0) return true;
    return entry.keywords.some((kw) =>
      currentMessageText.toLowerCase().includes(kw.trim().toLowerCase())
    );
  });

  if (filtered.length === 0) return "";

  const sectionName =
    position === "prefix"
      ? "【世界书 · 前置核心设定】"
      : position === "middle"
      ? "【世界书 · 情境与背景设定】"
      : "【世界书 · 后置强化约束】";

  const entriesText = filtered
    .sort((a, b) => b.priority - a.priority)
    .map((e) => `• [${e.title}]: ${e.content}`)
    .join("\n");

  return `\n${sectionName}\n${entriesText}\n`;
}

/**
 * 组装记忆库 (按权重 1~5 星排序并注入)
 */
export function compileMemoriesPrompt(memories: MemoryItem[]): string {
  const activeMemories = memories.filter((m) => m.enabled);
  if (activeMemories.length === 0) return "";

  // 按重要权重降序排列
  const sorted = [...activeMemories].sort((a, b) => b.weight - a.weight);

  const lines = sorted.map((m) => {
    let weightLabel = "【日常细节】";
    if (m.weight >= 5) weightLabel = "⭐【核心不可磨灭记忆】";
    else if (m.weight >= 4) weightLabel = "✨【关键生活与情感喜好】";
    else if (m.weight >= 3) weightLabel = "🔹【近期重要事件】";
    return `- ${weightLabel} (权重 ${m.weight}/5): ${m.content}`;
  });

  return `\n【过往共同记忆库（请在交谈中自然体现，不要刻意背诵）】\n${lines.join(
    "\n"
  )}\n`;
}

/**
 * 综合编译完整的 System Instruction
 */
export function buildFullSystemInstruction(params: {
  settings: PhoneSettings;
  worldBook: WorldBookEntry[];
  memories: MemoryItem[];
  currentInputText?: string;
}): string {
  const { settings, worldBook, memories, currentInputText = "" } = params;

  const prefixWB = compileWorldBookPrompt(worldBook, currentInputText, "prefix");
  const middleWB = compileWorldBookPrompt(worldBook, currentInputText, "middle");
  const postfixWB = compileWorldBookPrompt(worldBook, currentInputText, "postfix");
  const memoryBlock = compileMemoriesPrompt(memories);

  const characterBio = `
【当前角色身份】
- 你的名字：${settings.aiName || "TA"}
- 当前状态：${settings.aiStatus || "在线"}
- 聊天对象的名字：${settings.userName || "你"}
- 人设背景与性格：${settings.aiPersonaDescription || "你的真实好友，温和随性，善于倾听。"}
`.trim();

  return [
    BASE_HUMAN_PERSONA_PROMPT,
    prefixWB,
    characterBio,
    middleWB,
    memoryBlock,
    USER_CUSTOM_PROMPT_EXTENSIONS,
    postfixWB,
  ]
    .filter((chunk) => Boolean(chunk && chunk.trim()))
    .join("\n\n");
}
