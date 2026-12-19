import "./App.css";
import { memo, useMemo, useState, type FormEvent } from "react";
import {
  AppProvider,
  useAppContext,
  useTodoActions,
  useTodoItem,
} from "./context/app.context";
import { filters, type Filter } from "./context/app.types";
import { Navigate, Route, Routes } from "react-router";
import { useAuthStore } from "./store/auth.store";
import { SignInPage } from "./pages/SignInPage";
import { Navbar } from "./components/Navbar";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const email = useAuthStore((state) => state.email);

  if (!email) {
    return <Navigate to="/signin" replace />;
  }

  return children;
}

function App() {
  const email = useAuthStore((state) => state.email);

  return (
    <Routes>
      <Route
        path="/signin"
        element={email ? <Navigate to="/" replace /> : <SignInPage />}
      />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AppProvider>
              <Navbar />
              <TodoView />
            </AppProvider>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

function TodoView() {
  const { todos } = useAppContext();
  const [filter, setFilter] = useState<Filter>("All");
  const [search, setSearch] = useState("");
  const [newestFirst, setNewestFirst] = useState(false);

  const query = search.trim().toLowerCase();

  const itemsLeft = useMemo(() => {
    return Object.values(todos).filter((todo) => !todo.isDone).length;
  }, [todos]);

  const visibleTodoIds = useMemo(() => {
    return Object.entries(todos)
      .filter(([, todo]) => {
        if (!todo.content.toLowerCase().includes(query)) return false;
        if (filter === "Pending") return !todo.isDone;
        if (filter === "Completed") return todo.isDone;
        return true;
      })
      .sort(([, first], [, second]) => {
        const diff = first.createdAt - second.createdAt;
        return newestFirst ? -diff : diff;
      })
      .map(([id]) => id);
  }, [todos, query, filter, newestFirst]);

  function toggleSortOrder() {
    setNewestFirst((current) => !current);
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
          <NewTodoForm />
          <ul className="divide-y divide-gray-200">
            {visibleTodoIds.map((id) => (
              <TodoItem key={id} id={id} />
            ))}
          </ul>
          {visibleTodoIds.length === 0 && (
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
              onClick={toggleSortOrder}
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

function NewTodoForm() {
  const { add } = useTodoActions();
  const [draft, setDraft] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = draft.trim();
    if (!content) return;

    add(content);
    setDraft("");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full max-w-sm border-b border-gray-200 px-6 py-1"
    >
      <input
        type="text"
        aria-label="New todo"
        placeholder="Create a new todo..."
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        className="w-full rounded-lg bg-white px-4 py-2"
      />
    </form>
  );
}

const TodoItem = memo(function TodoItem({ id }: { id: string }) {
  const todo = useTodoItem(id);
  const { toggle, update } = useTodoActions();
  const [editDraft, setEditDraft] = useState<string | null>(null);

  if (!todo) return null;

  function saveEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = editDraft?.trim();
    if (!content) return;

    update(id, { content });
    setEditDraft(null);
  }

  return (
    <li className="flex items-center gap-3 bg-white px-4 py-2">
      <input
        type="checkbox"
        aria-label={todo.content}
        checked={todo.isDone}
        onChange={() => toggle(id)}
        className="size-4 shrink-0 cursor-pointer accent-purple-600"
      />
      {editDraft !== null ? (
        <form
          onSubmit={saveEdit}
          className="flex min-w-0 flex-1 flex-wrap items-center gap-2"
        >
          <input
            aria-label="Edit task title"
            autoFocus
            value={editDraft}
            onChange={(event) => setEditDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") setEditDraft(null);
            }}
            className="min-w-24 flex-1 rounded border border-slate-300 px-2 py-1"
          />
          <button
            type="submit"
            disabled={!editDraft.trim()}
            className="cursor-pointer rounded bg-purple-700 px-2 py-1 text-sm text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            Save
          </button>
          <button
            type="button"
            onClick={() => setEditDraft(null)}
            className="cursor-pointer rounded px-2 py-1 text-sm text-slate-600 hover:bg-slate-100"
          >
            Cancel
          </button>
        </form>
      ) : (
        <span
          onDoubleClick={() => setEditDraft(todo.content)}
          className={`min-w-0 flex-1 cursor-text wrap-anywhere ${todo.isDone ? "text-slate-500 line-through" : ""}`}
        >
          {todo.content}
        </span>
      )}
    </li>
  );
});

export default App;
