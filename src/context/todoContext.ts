import { createContext, useContext } from "react";

export type Todo = {
  id: number;
  text: string;
  isCompleted: boolean;
  createdAt: number;
};

export type TodoMap = Record<number, Todo>;

export const filters = ["All", "Pending", "Completed"] as const;
export type Filter = (typeof filters)[number];

export type TodoContextValue = {
  visibleTodos: Todo[];
  itemsLeft: number;
  filter: Filter;
  setFilter: (filter: Filter) => void;
  search: string;
  setSearch: (search: string) => void;
  newestFirst: boolean;
  toggleSortOrder: () => void;
  addTodo: (text: string) => void;
  toggleTodo: (id: number) => void;
  editTodo: (id: number, text: string) => void;
};

export const TodoContext = createContext<TodoContextValue | null>(null);

export function useTodos(): TodoContextValue {
  const context = useContext(TodoContext);

  if (!context) {
    throw new Error("useTodos must be used inside a TodoContext.Provider");
  }

  return context;
}
