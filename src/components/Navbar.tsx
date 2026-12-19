import { useAuthStore } from "../store/auth.store";

export function Navbar() {
  const email = useAuthStore((state) => state.email);
  const signOut = useAuthStore((state) => state.signOut);

  return (
    <nav className="flex items-center justify-between bg-purple-700 px-6 py-3 text-white">
      <span className="font-bold tracking-widest">TODOAPP</span>
      <div className="flex items-center gap-4 text-sm">
        <span>{email}</span>
        <button
          type="button"
          onClick={signOut}
          className="cursor-pointer rounded bg-purple-900 px-3 py-1 hover:bg-purple-800"
        >
          Sign out
        </button>
      </div>
    </nav>
  );
}