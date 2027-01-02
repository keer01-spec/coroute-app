import Link from "next/link";

const button = "rounded-lg px-5 py-3 font-bold hover:opacity-90";

export default function Home() {
  return (
    <div className="flex flex-1 items-center justify-center bg-gradient-to-br from-gray-300 to-gray-600 p-6">
      <div className="max-w-xl rounded-2xl bg-white p-8 text-center shadow-2xl">
        <h1 className="text-3xl font-bold text-indigo-800">CoRoute</h1>
        <p className="mt-3 text-gray-600">
          Find students at IIT (ISM) Dhanbad going your way, share the ride and split the fare.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/search" className={`${button} bg-indigo-600 text-white`}>
            Find a ride
          </Link>
          <Link href="/post-ride" className={`${button} bg-gray-200 text-gray-800`}>
            Post a ride
          </Link>
        </div>
      </div>
    </div>
  );
}