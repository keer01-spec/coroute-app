import Link from "next/link";

export default function EditButton({ id }: { id: number }) {
  return (
    <Link
      href={`/rides/${id}/edit`}
      className="mt-3 mr-2 inline-block rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white hover:opacity-90"
    >
      Edit ride
    </Link>
  );
}