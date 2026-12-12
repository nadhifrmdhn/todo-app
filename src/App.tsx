import "./App.css";
import { useState, type FormEvent } from "react";

type Todo = {
  id: number;
  text: string;
  completed: boolean;
};

const initialTodos: Todo[] = [
  { id: 1, text: "todo 1", completed: false },
  { id: 2, text: "todo 2", completed: false },
  { id: 3, text: "todo 3", completed: false },
  { id: 4, text: "todo 4", completed: false },
  { id: 5, text: "todo 5", completed: false },
  { id: 6, text: "todo 6", completed: false },
];

const filters = ["All", "Active", "Completed"] as const;
type Filter = (typeof filters)[number];

function App() {
  const [todos, setTodos] = useState(initialTodos);
  const [draft, setDraft] = useState("");
  const [filter, setFilter] = useState<Filter>("All");
  const itemsLeft = todos.filter((todo) => !todo.completed).length;
  const visibleTodos = todos.filter((todo) => {
    if (filter === "Active") return !todo.completed;
    if (filter === "Completed") return todo.completed;
    return true;
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const text = draft.trim();
    if (!text) return;

    setTodos((currentTodos) => {
      const lastTodo = currentTodos[currentTodos.length - 1];
      const id = (lastTodo?.id ?? 0) + 1;

      return [...currentTodos, { id, text, completed: false }];
    });
    setDraft("");
  }

  function toggleTodo(id: number) {
    setTodos((currentTodos) =>
      currentTodos.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo,
      ),
    );
  }

  return (
    <main className="min-h-screen bg-slate-100">
      <div className="flex min-h-[200px] justify-center bg-purple-300 px-4 pt-8">
        <div className="w-full max-w-sm">
          <h2 className="text-4xl font-bold tracking-[8px] text-white">TODO</h2>
        </div>
      </div>
      <div className="relative -mt-24 flex flex-col items-center px-4 pb-8">
        <form onSubmit={handleSubmit} className="mb-4 w-full max-w-sm">
          <input
            type="text"
            aria-label="New todo"
            placeholder="Create a new todo..."
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            className="w-full rounded-lg bg-white px-4 py-2"
          />
        </form>
        <div className="w-full max-w-sm overflow-hidden rounded-lg bg-white shadow-md">
          <ul className="divide-y divide-gray-200">
            {visibleTodos.map((todo) => (
              <li key={todo.id} className="bg-white">
                <label className="flex cursor-pointer items-center gap-3 px-4 py-2">
                  <input
                    type="checkbox"
                    checked={todo.completed}
                    onChange={() => toggleTodo(todo.id)}
                    className="size-4 shrink-0 accent-purple-600"
                  />
                  <span className={todo.completed ? "text-slate-500 line-through" : ""}>
                    {todo.text}
                  </span>
                </label>
              </li>
            ))}
          </ul>
          {visibleTodos.length === 0 && (
            <p className="px-4 py-3 text-sm text-slate-600">No tasks in this view.</p>
          )}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-200 px-4 py-3 text-sm text-slate-600">
            <p>{itemsLeft} {itemsLeft === 1 ? "item" : "items"} left</p>
            <div role="group" aria-label="Filter todos" className="flex flex-wrap gap-1">
              {filters.map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={filter === option}
                  onClick={() => setFilter(option)}
                  className="cursor-pointer rounded px-2 py-1 hover:bg-slate-100 aria-pressed:bg-purple-100 aria-pressed:text-purple-900"
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default App;
