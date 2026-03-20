import type { OGModel, AIExplanation } from '../types/model';
const GROQ_API = 'https://api.groq.com/openai/v1/chat/completions';

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface GroqResponse {
  choices: Array<{ message: { content: string } }>;
  error?: { message: string };
}

async function callGroq(messages: ChatMessage[], systemPrompt: string): Promise<string> {
  // @ts-ignore: Vite env handling definition might be missing in tsconfig
  const apiKey = import.meta.env.VITE_GROQ_API_KEY;
  if (!apiKey) {
    throw new Error('VITE_GROQ_API_KEY is not set in environment variables');
  }

  const payloadMessages = [
    { role: 'system', content: systemPrompt },
    ...messages,
  ];

  const response = await fetch(GROQ_API, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages: payloadMessages,
      temperature: 0.7,
      max_tokens: 1500,
    }),
  });

  if (!response.ok) {
    const err: GroqResponse = await response.json().catch(() => ({}));
    throw new Error(err.error?.message ?? `API error ${response.status}`);
  }

  const data: GroqResponse = await response.json();
  return data.choices[0]?.message?.content ?? '';
}

function buildSystemPrompt(): string {
  return `You are an expert AI/ML model analyst and highly skilled software engineer specializing in ONNX, AI applications, and on-chain AI models from the OpenGradient ecosystem.
Your task is to provide clear, technically accurate explanations about AI models, and to help developers integrate them by writing code, providing examples, and explaining limitations.
Return ONLY valid JSON — no markdown, no preamble, no trailing text outside the JSON.`;
}

function buildModelPrompt(model: OGModel): string {
  const modelInfo = JSON.stringify(
    {
      name: model.name,
      author: model.author,
      taskName: model.taskName,
      tags: model.tags,
      description: model.description,
      likeCount: model.likeCount,
      downloadCount: model.downloadCount,
      ipfsCid: model.ipfsCid,
      onnxMetadata: model.onnxMetadata,
    },
    null,
    2
  );

return `Analyze this OpenGradient model and return ONLY a valid JSON object with this exact structure.

CRITICAL JSON RULES:
1. Return ONLY the JSON object. Do not wrap in markdown fences.
2. ALL newlines inside string values MUST be properly escaped as \\n.
3. DO NOT output literal newline characters inside JSON string values.
4. Ensure all quotes are closed and there are no trailing commas.

{
  "overview": "Provide exactly 3 bullet points (separated by \\n) explaining what this model does in simple, accessible human language.",
  "useCases": ["Detailed use case 1 with explanation in simple human language", "Detailed use case 2...", "Detailed use case 3..."],
  "keyMetrics": [
    { "name": "Metric Name (w/ formula if applicable)", "description": "Highly detailed explanation of this metric in simple, easy-to-understand human language. Include mathematical formulas or equations if they help explain how it is calculated. IMPORTANT: Wrap ALL mathematical formulas and equations in inline backticks (e.g. \`σ = sqrt(Σ(xi - μ)^2 / (n - 1))\`) so they render nicely." }
  ],
  "howToUse": [
    "Step 1: Detailed, step-by-step instruction...",
    "Step 2: Detailed instruction..."
  ],
  "limitations": "Detailed, thorough assessment of limitations, explaining the 'why' in simple human terms (separated by \\n if multiple points).",
  "technicalDetails": "Detailed technical architecture, including underlying mathematical concepts, equations/formulas if relevant, and comprehensive I/O format explanation in simple terms. IMPORTANT: Wrap ALL mathematical formulas and equations in inline backticks (e.g. \`σ = sqrt(Σ(xi - μ)^2 / (n - 1))\` ) so they render nicely.",
  "pythonCodeSnippet": "A short, fully functional Python code snippet demonstrating how to use this model with the OpenGradient SDK. IMPORTANT: The snippet MUST use the og.infer() method in this exact style:\\nog.infer(\\n    model_cid='${model.ipfsCid || '<model_cid>'}',\\n    model_input={\\n        \\\"<input_name>\\\": <example_data_array>, # <data_type> array with dimensions: [<shape>]\\n    },\\n    inference_mode=og.InferenceMode.VANILLA\\n)\\nReplace <input_name>, <example_data_array>, <data_type>, and <shape> with the actual parsed input details from the onnxMetadata provided below. Do not include extra markdown, just the plain Python code as a string.",
  "codeExplanation": "Provide a clear description explaining exactly what goes as input in the code snippet, what the code does, and what it receives as output based on the model's ONNX metadata."
}

Model data:
${modelInfo}

Return ONLY the JSON. No markdown fences, no extra text.`;
}

export async function explainModel(model: OGModel): Promise<AIExplanation> {
  const system = buildSystemPrompt();
  const userMessage = buildModelPrompt(model);

  const rawText = await callGroq([{ role: 'user', content: userMessage }], system);

  let clean = rawText.trim();
  
  // Try to extract JSON object accurately, ignoring conversational filler.
  const startIdx = clean.indexOf('{');
  const endIdx = clean.lastIndexOf('}');
  if (startIdx !== -1 && endIdx !== -1 && endIdx >= startIdx) {
    clean = clean.substring(startIdx, endIdx + 1);
  }

  // Handle potential unescaped newlines inside string values
  let inString = false;
  let isEscaped = false;
  let sanitized = '';
  for (let i = 0; i < clean.length; i++) {
    const char = clean[i];
    
    // Check if quote
    if (char === '"' && !isEscaped) {
      inString = !inString;
    }
    
    // Handle literal newlines inside strings
    if ((char === '\n' || char === '\r') && inString) {
      sanitized += char === '\n' ? '\\n' : '\\r';
    } else {
      sanitized += char;
    }
    
    // Toggle escape state
    if (char === '\\' && !isEscaped) {
      isEscaped = true;
    } else {
      isEscaped = false;
    }
  }

  try {
    const parsed = JSON.parse(sanitized) as AIExplanation;
    return parsed;
  } catch (err) {
    console.warn("JSON parse error from LLM:", err, clean);
    // Fallback: construct from raw text
    return {
      overview: clean.slice(0, 300),
      useCases: ['Unable to parse structured response. See overview above.'],
      keyMetrics: [{ name: 'N/A', description: 'Could not parse metrics from response.' }],
      howToUse: ['See overview for usage details.'],
      limitations: 'Could not parse limitations.',
      technicalDetails: 'Could not parse technical details.',
      pythonCodeSnippet: '# Unable to generate code snippet',
      codeExplanation: 'Could not generate code description.',
    };
  }
}

export async function askFollowUp(model: OGModel, question: string, history: ChatMessage[]): Promise<string> {
  const system = `You are an expert software engineer and AI specialist. 
You are discussing the model "${model.name}" (task: ${model.taskName}, tags: ${model.tags.join(', ')}).
Description: ${model.description}
Answer questions concisely and technically accurately. When generating Python code snippets for inference, ALWAYS use the following style:
og.infer(
    model_cid='${model.ipfsCid || '<model_cid>'}',
    model_input={
        "<input_name>": <example_data_array>, # <data_type> array with dimensions: [<shape>]
    },
    inference_mode=og.InferenceMode.VANILLA
)
Replace <input_name>, <example_data_array>, <data_type>, and [<shape>] with actual parsed details from the model's metadata. Additionally, below the code, provide a clear description explaining what goes as input, what the code does, and what it receives as output. Use markdown formatting for your responses.`;

  const messages: ChatMessage[] = [
    ...history,
    { role: 'user', content: question },
  ];

  return callGroq(messages, system);
}
