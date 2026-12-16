import "./App.css";
import { useState, type FormEvent } from "react";

type Todo = {
  id: number;
  text: string;
  isCompleted: boolean;
  createdAt: number;
};

const initialTodos: Todo[] = [
  { id: 1, text: "todo 1", isCompleted: false, createdAt: 0 },
  { id: 2, text: "todo 2", isCompleted: true, createdAt: 0 },
  { id: 3, text: "todo 3", isCompleted: true, createdAt: 0 },
  { id: 4, text: "todo 4", isCompleted: false, createdAt: 0 },
  { id: 5, text: "todo 5", isCompleted: false, createdAt: 0 },
];

const filters = ["All", "Pending", "Completed"] as const;
type Filter = (typeof filters)[number];

function App() {
  const [todos, setTodos] = useState(initialTodos);
  const [draft, setDraft] = useState("");
  const [filter, setFilter] = useState<Filter>("All");
  const [search, setSearch] = useState("");
  const [newestFirst, setNewestFirst] = useState(false);
  const [editing, setEditing] = useState<{ id: number; draft: string } | null>(
    null,
  );
  const query = search.trim().toLowerCase();
  const itemsLeft = todos.filter((todo) => !todo.isCompleted).length;
  const visibleTodos = todos
    .filter((todo) => {
      if (!todo.text.toLowerCase().includes(query)) return false;
      if (filter === "Pending") return !todo.isCompleted;
      if (filter === "Completed") return todo.isCompleted;
      return true;
    })
    .sort((first, second) => {
      const oldestFirst =
        first.createdAt - second.createdAt || first.id - second.id;
      return newestFirst ? -oldestFirst : oldestFirst;
    });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const text = draft.trim();
    if (!text) return;
    const createdAt = Date.now();

    setTodos((currentTodos) => {
      const lastTodo = currentTodos[currentTodos.length - 1];
      const id = (lastTodo?.id ?? 0) + 1;

      return [...currentTodos, { id, text, isCompleted: false, createdAt }];
    });
    setDraft("");
  }

  function toggleTodo(id: number) {
    setTodos((currentTodos) =>
      currentTodos.map((todo) =>
        todo.id === id ? { ...todo, isCompleted: !todo.isCompleted } : todo,
      ),
    );
  }

  function startEditing(todo: Todo) {
    setEditing({ id: todo.id, draft: todo.text });
  }

  function saveEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;

    const text = editing.draft.trim();
    if (!text) return;

    setTodos((currentTodos) =>
      currentTodos.map((todo) =>
        todo.id === editing.id ? { ...todo, text } : todo,
      ),
    );
    setEditing(null);
  }

  return (
    <main className="min-h-screen bg-slate-100">
      <div className="flex min-h-[200px] justify-center bg-purple-300 px-4 pt-8">
        <div className="w-full max-w-sm">
          <h2 className="text-4xl font-bold tracking-[8px] text-white">TODO</h2>
        </div>
      </div>
      <div className="relative -mt-24 flex flex-col items-center px-4 pb-8">
        <input
          type="search"
          aria-label="Search tasks"
          placeholder="Search tasks…"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="mb-3 w-full max-w-sm rounded-lg bg-white px-4 py-2 text-sm"
        />
        <div className="w-full max-w-sm overflow-hidden rounded-lg bg-white shadow-md">
          <form onSubmit={handleSubmit} className="w-full max-w-sm border-b border-gray-200 px-6 py-1">
            <input
              type="text"
              aria-label="New todo"
              placeholder="Create a new todo..."
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              className="w-full rounded-lg bg-white px-4 py-2"
            />
          </form>
          <ul className="divide-y divide-gray-200">
            {visibleTodos.map((todo) => (
              <li
                key={todo.id}
                className="flex items-center gap-3 bg-white px-4 py-2"
              >
                <input
                  type="checkbox"
                  aria-label={todo.text}
                  checked={todo.isCompleted}
                  onChange={() => toggleTodo(todo.id)}
                  className="size-4 shrink-0 cursor-pointer accent-purple-600"
                />
                {editing?.id === todo.id ? (
                  <form
                    onSubmit={saveEdit}
                    className="flex min-w-0 flex-1 flex-wrap items-center gap-2"
                  >
                    <input
                      aria-label="Edit task title"
                      autoFocus
                      value={editing.draft}
                      onChange={(event) =>
                        setEditing({ id: todo.id, draft: event.target.value })
                      }
                      onKeyDown={(event) => {
                        if (event.key === "Escape") setEditing(null);
                      }}
                      className="min-w-24 flex-1 rounded border border-slate-300 px-2 py-1"
                    />
                    <button
                      type="submit"
                      disabled={!editing.draft.trim()}
                      className="cursor-pointer rounded bg-purple-700 px-2 py-1 text-sm text-white disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditing(null)}
                      className="cursor-pointer rounded px-2 py-1 text-sm text-slate-600 hover:bg-slate-100"
                    >
                      Cancel
                    </button>
                  </form>
                ) : (
                  <>
                    <span
                      onDoubleClick={() => startEditing(todo)}
                      className={`min-w-0 flex-1 cursor-text wrap-anywhere ${todo.isCompleted ? "text-slate-500 line-through" : ""}`}
                    >
                      {todo.text}
                    </span>
                  </>
                )}
              </li>
            ))}
          </ul>
          {visibleTodos.length === 0 && (
            <p className="px-4 py-3 text-sm text-slate-600">
              {query ? "No tasks match your search." : "No tasks in this view."}
            </p>
          )}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-200 px-4 py-3 text-sm text-slate-600">
            <p>
              {itemsLeft} {itemsLeft === 1 ? "item" : "items"} left
            </p>
            <div
              role="group"
              aria-label="Filter todos"
              className="flex flex-wrap"
            >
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
            <button
              type="button"
              title="Toggle sort by creation date"
              onClick={() => setNewestFirst((current) => !current)}
              className="ml-auto cursor-pointer whitespace-nowrap rounded bg-purple-50 px-2 py-1 text-purple-900 hover:bg-purple-100"
            >
              {newestFirst ? "Newest" : "Oldest"}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}

export default App;
