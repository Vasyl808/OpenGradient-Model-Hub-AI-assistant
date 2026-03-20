import { useState, useCallback } from 'react';
import type { OGModel, SearchResult, AIExplanation } from '../types/model';
import { smartSearch } from '../api/opengradient';
import { explainModel, askFollowUp, type ChatMessage } from '../api/groq';

interface UseModelSearchReturn {
  searchResult: SearchResult | null;
  selectedModel: OGModel | null;
  explanation: AIExplanation | null;
  chatHistory: ChatMessage[];
  isSearching: boolean;
  isExplaining: boolean;
  isChatting: boolean;
  searchError: string | null;
  explainError: string | null;
  search: (query: string) => Promise<void>;
  selectModel: (model: OGModel) => void;
  sendFollowUp: (question: string) => Promise<void>;
  reset: () => void;
}

export function useModelSearch(): UseModelSearchReturn {
  const [searchResult, setSearchResult] = useState<SearchResult | null>(null);
  const [selectedModel, setSelectedModel] = useState<OGModel | null>(null);
  const [explanation, setExplanation] = useState<AIExplanation | null>(null);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isExplaining, setIsExplaining] = useState(false);
  const [isChatting, setIsChatting] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [explainError, setExplainError] = useState<string | null>(null);

  const search = useCallback(async (query: string) => {
    if (!query.trim()) return;

    setIsSearching(true);
    setSearchError(null);
    setExplanation(null);
    setSelectedModel(null);
    setChatHistory([]);

    try {
      const result = await smartSearch(query);
      setSearchResult(result);

      if (result.model && result.source !== 'fuzzy') {
        // Auto-explain if we have a confident match
        setSelectedModel(result.model);
        await generateExplanation(result.model);
      } else if (!result.model) {
        setSearchError(result.error ?? 'No model found');
      }
    } catch (err) {
      setSearchError(err instanceof Error ? err.message : 'Search failed');
    } finally {
      setIsSearching(false);
    }
  }, []);

  const generateExplanation = useCallback(async (model: OGModel) => {
    setIsExplaining(true);
    setExplainError(null);

    try {
      const exp = await explainModel(model);
      setExplanation(exp);
    } catch (err) {
      setExplainError(err instanceof Error ? err.message : 'Failed to generate explanation');
    } finally {
      setIsExplaining(false);
    }
  }, []);

  const selectModel = useCallback(
    (model: OGModel) => {
      setSelectedModel(model);
      setExplanation(null);
      setChatHistory([]);
      generateExplanation(model);
    },
    [generateExplanation]
  );

  const sendFollowUp = useCallback(
    async (question: string) => {
      if (!selectedModel || !question.trim()) return;

      const userMessageCount = chatHistory.filter(m => m.role === 'user').length;
      if (userMessageCount >= 10) return;

      setIsChatting(true);
      const userMsg: ChatMessage = { role: 'user', content: question };
      setChatHistory((prev: ChatMessage[]) => [...prev, userMsg]);

      try {
        const answer = await askFollowUp(selectedModel, question, chatHistory);
        const assistantMsg: ChatMessage = { role: 'assistant', content: answer };
        setChatHistory((prev: ChatMessage[]) => [...prev, assistantMsg]);
      } catch (err) {
        const errMsg: ChatMessage = {
          role: 'assistant',
          content: `Error: ${err instanceof Error ? err.message : 'Failed to get response'}`,
        };
        setChatHistory((prev: ChatMessage[]) => [...prev, errMsg]);
      } finally {
        setIsChatting(false);
      }
    },
    [selectedModel, chatHistory]
  );

  const reset = useCallback(() => {
    setSearchResult(null);
    setSelectedModel(null);
    setExplanation(null);
    setChatHistory([]);
    setSearchError(null);
    setExplainError(null);
  }, []);

  return {
    searchResult,
    selectedModel,
    explanation,
    chatHistory,
    isSearching,
    isExplaining,
    isChatting,
    searchError,
    explainError,
    search,
    selectModel,
    sendFollowUp,
    reset,
  };
}
