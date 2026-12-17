/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { AppContext, Todo, TodoActions, TodoRecord } from './app.types';

///////////////////////////////////////////////////////////////////////////

const initialTodos: TodoRecord = {
  '1': { content: 'todo 1', isDone: false, createdAt: 1 },
  '2': { content: 'todo 2', isDone: true, createdAt: 2 },
  '3': { content: 'todo 3', isDone: true, createdAt: 3 },
  '4': { content: 'todo 4', isDone: false, createdAt: 4 },
  '5': { content: 'todo 5', isDone: false, createdAt: 5 },
};

const ctx = createContext<AppContext>(null!);

///////////////////////////////////////////////////////////////////////////

export function useAppContext(): AppContext {
  const val = useContext(ctx);
  if (!val) {
    throw new Error('useAppContext must be used inside AppProvider');
  }
  return val;
}

///////////////////////////////////////////////////////////////////////////

export function useTodoActions(): TodoActions {
  return useAppContext().todoActions;
}

export function useTodoItem(id: string): Todo | undefined {
  return useAppContext().todos[id];
}

///////////////////////////////////////////////////////////////////////////

export function AppProvider({ children }: { children: ReactNode }) {
  const [todos, setTodos] = useState<TodoRecord>(() => initialTodos);

  const todoActions = useMemo<TodoActions>(() => {
    return {
      add: (content) => {
        const newId = crypto.randomUUID();
        setTodos((prevTodos) => ({
          ...prevTodos,
          [newId]: { content, isDone: false, createdAt: Date.now() },
        }));
        return newId;
      },
      delete: (id) => {
        setTodos((prevTodos) => {
          if (!(id in prevTodos)) return prevTodos;
          const newTodos = { ...prevTodos };
          delete newTodos[id];
          return newTodos;
        });
      },
      toggle: (id) => {
        setTodos((prevTodos) => {
          const todo = prevTodos[id];
          if (!todo) return prevTodos;
          return {
            ...prevTodos,
            [id]: { ...todo, isDone: !todo.isDone },
          };
        });
      },
      update: (id, latestTodo) => {
        setTodos((prevTodos) => {
          const existingTodo = prevTodos[id];
          if (!existingTodo) return prevTodos;
          return {
            ...prevTodos,
            [id]: {
              ...existingTodo,
              ...latestTodo,
            },
          };
        });
      },
    };
  }, []);

  const value = useMemo<AppContext>(
    () => ({ todos, todoActions }),
    [todos, todoActions],
  );

  return <ctx.Provider value={value}>{children}</ctx.Provider>;
}
