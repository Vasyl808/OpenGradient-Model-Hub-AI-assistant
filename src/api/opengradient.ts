import type { OGModel, OGModelRaw, OGApiResponse, SearchResult } from '../types/model';

const BASE = '/og-api';

const HEADERS = {
  'Accept': 'application/json',
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
};

// Normalize raw API model to our clean type
function normalizeModel(raw: OGModelRaw): OGModel {
  return {
    author: raw.authorUsername,
    name: raw.name,
    slug: raw.name.toLowerCase().replace(/_/g, '-'),
    taskName: raw.taskName ?? '',
    tags: (raw.tags ?? []).map((t) => t.name),
    likeCount: raw.likeCount ?? 0,
    downloadCount: raw.downloadCount ?? 0,
    isPrivate: raw.isPrivate ?? false,
    description: (raw.description ?? '').replace(/\n/g, ' ').trim(),
  };
}

// Fetch all models from the hub (paginated)
export async function fetchAllModels(): Promise<OGModel[]> {
  const allModels: OGModel[] = [];
  let page = 0;

  while (true) {
    const url = `${BASE}/models/?page=${page}&search=&sort_by=most_likes`;
    const response = await fetch(url, { headers: HEADERS });

    if (!response.ok) {
      throw new Error(`OpenGradient API error: ${response.status} ${response.statusText}`);
    }

    const data: OGApiResponse = await response.json();
    const models = data.models ?? [];
    const total = data.totalCount ?? 0;

    allModels.push(...models.map(normalizeModel));

    if (allModels.length >= total || models.length === 0) break;
    page++;
  }

  return allModels;
}

// Fetch only first page for quick search
export async function fetchModelsPage(search: string = '', page = 0): Promise<{ models: OGModel[]; total: number }> {
  const url = `${BASE}/models/?page=${page}&search=${encodeURIComponent(search)}&sort_by=most_likes`;
  const response = await fetch(url, { headers: HEADERS });

  if (!response.ok) {
    throw new Error(`OpenGradient API error: ${response.status} ${response.statusText}`);
  }

  const data: OGApiResponse = await response.json();
  return {
    models: (data.models ?? []).map(normalizeModel),
    total: data.totalCount ?? 0,
  };
}

// Fetch IPFS CID and ONNX metadata for a specific model from its latest onnx files
export async function fetchModelExtraData(name: string): Promise<{ ipfsCid?: string, onnxMetadata?: any }> {
  const url = `${BASE}/models/${name}/versions/latest/files?extension=onnx`;
  try {
    const r = await fetch(url, { headers: HEADERS });
    if (!r.ok) return {};
    const data = await r.json();
    for (const key of Object.keys(data)) {
      const fileInfo = data[key];
      if (fileInfo?.ipfsCid) {
        return {
          ipfsCid: fileInfo.ipfsCid,
          onnxMetadata: fileInfo.metadata,
        };
      }
    }
  } catch {
    // ignore fetch errors
  }
  return {};
}

// Fetch single model details
export async function fetchModelDetails(name: string): Promise<OGModel | null> {
  try {
    // First try server-side search
    const { models } = await fetchModelsPage(name);
    const exact = models.find(
      (m) =>
        m.name.toLowerCase() === name.toLowerCase() ||
        m.slug === name.toLowerCase().replace(/_/g, '-')
    );
    let match = exact || models[0] || null;
    if (match && (!match.ipfsCid || !match.onnxMetadata)) {
      const extra = await fetchModelExtraData(match.name);
      match.ipfsCid = extra.ipfsCid;
      match.onnxMetadata = extra.onnxMetadata;
    }
    return match;
  } catch {
    return null;
  }
}

// Extract model name from OpenGradient URL
export function extractModelNameFromUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    const pathParts = parsed.pathname.split('/').filter(Boolean);

    if (pathParts.length === 0) return null;
    
    // The model name is always the last segment in the path
    return pathParts.pop() || null;
  } catch {
    return null;
  }
}

// Compute a simple fuzzy score between query and target
function fuzzyScore(query: string, target: string): number {
  const q = query.toLowerCase();
  const t = target.toLowerCase();

  if (t === q) return 100;
  if (t.startsWith(q)) return 80;
  if (t.includes(q)) return 60;

  // Check how many words of query appear in target
  const qWords = q.split(/[-_\s]+/);
  const tWords = t.split(/[-_\s]+/);
  const matchedWords = qWords.filter((w) => tWords.some((tw) => tw.includes(w) || w.includes(tw)));
  return (matchedWords.length / qWords.length) * 40;
}

// Smart search: try exact, then API search, then fuzzy
export async function smartSearch(input: string): Promise<SearchResult> {
  const trimmed = input.trim();
  if (!trimmed) return { model: null, candidates: [], source: 'not_found' };

  // Check if it's a URL
  let modelName = trimmed;
  let isUrl = false;

  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    const extracted = extractModelNameFromUrl(trimmed);
    if (!extracted) {
      return {
        model: null,
        candidates: [],
        error: 'Could not extract model name from this URL. Make sure it is a valid OpenGradient Hub link.',
        source: 'not_found',
      };
    }
    modelName = extracted;
    isUrl = true;
  }

  try {
    // Search via API
    let { models } = await fetchModelsPage(modelName);

    // If no models found and query contains dashes, it might be an issue with URL slugs vs DB names (dash vs underscore)
    if (models.length === 0 && modelName.includes('-')) {
      const underscored = modelName.replace(/-/g, '_');
      const { models: underscoreModels } = await fetchModelsPage(underscored);
      models = underscoreModels;
    }

    if (models.length === 0) {
      return {
        model: null,
        candidates: [],
        error: `No models found matching "${modelName}".`,
        source: 'not_found',
      };
    }

    // Score all candidates
    const scored = models
      .map((m) => ({
        model: m,
        score: Math.max(
          fuzzyScore(modelName, m.name),
          fuzzyScore(modelName, m.slug),
          fuzzyScore(modelName, m.taskName)
        ),
      }))
      .sort((a, b) => b.score - a.score);

    const best = scored[0];

    // Exact match threshold
    if (best.score >= 80) {
      const selectedModel = best.model;
      if (!selectedModel.ipfsCid || !selectedModel.onnxMetadata) {
        const extra = await fetchModelExtraData(selectedModel.name);
        selectedModel.ipfsCid = extra.ipfsCid;
        selectedModel.onnxMetadata = extra.onnxMetadata;
      }
      return {
        model: selectedModel,
        candidates: scored.slice(0, 5).map((s) => s.model),
        source: isUrl ? 'url' : 'exact',
      };
    }

    // Return top candidates for user to choose
    const fuzzyModel = best.model;
    if (fuzzyModel && (!fuzzyModel.ipfsCid || !fuzzyModel.onnxMetadata)) {
      const extra = await fetchModelExtraData(fuzzyModel.name);
      fuzzyModel.ipfsCid = extra.ipfsCid;
      fuzzyModel.onnxMetadata = extra.onnxMetadata;
    }
    return {
      model: fuzzyModel,
      candidates: scored.slice(0, 5).map((s) => s.model),
      source: 'fuzzy',
    };
  } catch (err) {
    return {
      model: null,
      candidates: [],
      error: `Failed to connect to OpenGradient Hub: ${err instanceof Error ? err.message : 'Unknown error'}. Make sure you are running the app with "npm run dev" (the proxy is needed).`,
      source: 'not_found',
    };
  }
}
