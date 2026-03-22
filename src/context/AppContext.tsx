import React, { createContext, useContext, useReducer, type Dispatch } from 'react';
import type { Framework } from '../prompts/templates';

export type LoginStatus = 'logged_out' | 'logging_in' | 'logged_in';

interface AppState {
  framework: Framework;
  code: string;
  prompt: string;
  isGenerating: boolean;
  error: string | null;
  loginStatus: LoginStatus;
  cache: Record<string, string>; // key: `${framework}:${prompt}`
}

type Action =
  | { type: 'SET_FRAMEWORK'; framework: Framework }
  | { type: 'SET_CODE'; code: string }
  | { type: 'SET_PROMPT'; prompt: string }
  | { type: 'START_GENERATION' }
  | { type: 'STREAM_CHUNK'; chunk: string }
  | { type: 'GENERATION_DONE' }
  | { type: 'GENERATION_ERROR'; error: string }
  | { type: 'CLEAR_ERROR' }
  | { type: 'SET_LOGIN_STATUS'; status: LoginStatus }
  | { type: 'CACHE_RESULT'; key: string; code: string };

const initialState: AppState = {
  framework: 'react',
  code: '',
  prompt: '',
  isGenerating: false,
  error: null,
  loginStatus: 'logged_out',
  cache: {},
};

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_FRAMEWORK':
      return { ...state, framework: action.framework };
    case 'SET_CODE':
      return { ...state, code: action.code };
    case 'SET_PROMPT':
      return { ...state, prompt: action.prompt };
    case 'START_GENERATION':
      return { ...state, isGenerating: true, error: null, code: '' };
    case 'STREAM_CHUNK':
      return { ...state, code: state.code + action.chunk };
    case 'GENERATION_DONE':
      return { ...state, isGenerating: false };
    case 'GENERATION_ERROR':
      return { ...state, isGenerating: false, error: action.error };
    case 'CLEAR_ERROR':
      return { ...state, error: null };
    case 'SET_LOGIN_STATUS':
      return { ...state, loginStatus: action.status };
    case 'CACHE_RESULT':
      return { ...state, cache: { ...state.cache, [action.key]: action.code } };
    default:
      return state;
  }
}

const AppContext = createContext<AppState>(initialState);
const DispatchContext = createContext<Dispatch<Action>>(() => {});

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  return (
    <AppContext.Provider value={state}>
      <DispatchContext.Provider value={dispatch}>
        {children}
      </DispatchContext.Provider>
    </AppContext.Provider>
  );
}

export function useAppState() {
  return useContext(AppContext);
}

export function useAppDispatch() {
  return useContext(DispatchContext);
}
