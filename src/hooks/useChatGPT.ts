import { useEffect, useCallback, useRef } from 'react';
import { useAppState, useAppDispatch } from '../context/AppContext';
import { getSystemPrompt, type Framework } from '../prompts/templates';

declare global {
  interface Window {
    freeforge: {
      auth: {
        login: () => Promise<{ success: boolean; error?: string }>;
        status: () => Promise<{ loggedIn: boolean }>;
        logout: () => Promise<{ success: boolean }>;
      };
      chatgpt: {
        send: (prompt: string, systemPrompt: string) => Promise<void>;
        onChunk: (callback: (chunk: string) => void) => () => void;
        onDone: (callback: () => void) => () => void;
        onError: (callback: (error: string) => void) => () => void;
      };
    };
  }
}

export function useChatGPT() {
  const { framework, isGenerating, prompt, cache, code } = useAppState();
  const dispatch = useAppDispatch();

  // Use ref to capture latest code for caching in onDone
  const codeRef = useRef(code);
  codeRef.current = code;
  const promptRef = useRef(prompt);
  promptRef.current = prompt;
  const frameworkRef = useRef(framework);
  frameworkRef.current = framework;

  useEffect(() => {
    const removeChunk = window.freeforge.chatgpt.onChunk((code) => {
      // We receive the full extracted code each time, so replace not append
      dispatch({ type: 'SET_CODE', code });
    });
    const removeDone = window.freeforge.chatgpt.onDone(() => {
      // Cache the result when generation completes
      const currentCode = codeRef.current;
      const currentPrompt = promptRef.current;
      const currentFramework = frameworkRef.current;
      if (currentCode && currentPrompt) {
        const cacheKey = `${currentFramework}:${currentPrompt}`;
        dispatch({ type: 'CACHE_RESULT', key: cacheKey, code: currentCode });
      }
      dispatch({ type: 'GENERATION_DONE' });
    });
    const removeError = window.freeforge.chatgpt.onError((error) => {
      dispatch({ type: 'GENERATION_ERROR', error });
    });

    return () => {
      removeChunk();
      removeDone();
      removeError();
    };
  }, [dispatch]);

  const generate = useCallback(
    async (description: string, targetFramework?: Framework) => {
      const fw = targetFramework || framework;
      const cacheKey = `${fw}:${description}`;

      // Check cache first
      if (cache[cacheKey]) {
        dispatch({ type: 'SET_CODE', code: cache[cacheKey] });
        return;
      }

      dispatch({ type: 'SET_PROMPT', prompt: description });
      dispatch({ type: 'START_GENERATION' });

      const systemPrompt = getSystemPrompt(fw);
      await window.freeforge.chatgpt.send(description, systemPrompt);
    },
    [framework, cache, dispatch]
  );

  return { generate, isGenerating };
}
