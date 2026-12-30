import Link from "next/link";

export default function Nav() {
  const link = "px-3 py-2 rounded hover:bg-gray-200 text-sm font-medium";
  return (
    <nav className="flex items-center gap-1 border-b bg-white px-4 py-2">
      <span className="mr-4 text-lg font-bold">CoRoute</span>
      <Link href="/post-ride" className={link}>Post ride</Link>
      <Link href="/search" className={link}>Search</Link>
      <Link href="/rides" className={link}>My rides</Link>
      <span className="ml-auto flex gap-1">
        <Link href="/login" className={link}>Login</Link>
        <Link href="/signup" className={link}>Sign up</Link>
      </span>
    </nav>
  );
}