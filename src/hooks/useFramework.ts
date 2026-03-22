import { useCallback } from 'react';
import { useAppState, useAppDispatch } from '../context/AppContext';
import type { Framework } from '../prompts/templates';
import { useChatGPT } from './useChatGPT';

export function useFramework() {
  const { framework, prompt, cache } = useAppState();
  const dispatch = useAppDispatch();
  const { generate } = useChatGPT();

  const switchFramework = useCallback(
    (newFramework: Framework) => {
      if (newFramework === framework) return;

      dispatch({ type: 'SET_FRAMEWORK', framework: newFramework });

      // If there's a current prompt, check cache or regenerate
      if (prompt) {
        const cacheKey = `${newFramework}:${prompt}`;
        if (cache[cacheKey]) {
          dispatch({ type: 'SET_CODE', code: cache[cacheKey] });
        } else {
          // Need to regenerate after framework switch
          // Delay slightly so framework state updates first
          setTimeout(() => generate(prompt), 50);
        }
      }
    },
    [framework, prompt, cache, dispatch, generate]
  );

  return { framework, switchFramework };
}
