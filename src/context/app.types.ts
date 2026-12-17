export const filters = ['All', 'Pending', 'Completed'] as const;
export type Filter = (typeof filters)[number];

export type Todo = {
  content: string;
  isDone: boolean;
  createdAt: number;
};

export type TodoRecord = Record<string, Todo>;

export type TodoActions = {
  add: (content: string) => string;
  delete: (id: string) => void;
  toggle: (id: string) => void;
  update: (id: string, latestTodo: Partial<Todo>) => void;
};

export type AppContext = {
  todos: TodoRecord;
  todoActions: TodoActions;
};
