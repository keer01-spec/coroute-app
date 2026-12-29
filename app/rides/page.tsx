import { Suspense } from "react";
import { headers } from "next/headers";
import { db } from "@/db";
import { rides } from "@/db/schema";
import { auth } from "@/db/auth";
import CancelButton from "@/app/components/CancelButton";
import EditButton from "@/app/components/EditButton";
import HostRequests from "@/app/components/HostRequests";

async function RideList() {
  const allRides = await db.select().from(rides);
  const session = await auth.api.getSession({ headers: await headers() });

  if (allRides.length === 0) {
    return <p className="text-white">No rides posted yet.</p>;
  }

  return (
    <div className="space-y-4">
      {allRides.map((ride) => (
        <div key={ride.id} className="rounded-2xl bg-white p-5 shadow-xl">
          <h2 className="text-lg font-bold text-indigo-800">{ride.destination}</h2>
          <p className="text-gray-600">Host: {ride.host}</p>
          <p className="text-gray-600">Pickup: {ride.pickupPoint}</p>
          <p className="text-gray-600">
            Departs: {new Date(ride.departFrom).toLocaleString()} to{" "}
            {new Date(ride.departUntil).toLocaleString()}
          </p>
          <p className="text-gray-600">Seats: {ride.seats}</p>
          <p className="text-gray-600">Total fare: ₹{ride.totalFare}</p>
          <p className="text-gray-600">Status: {ride.status}</p>
          {session?.user.id === ride.hostId && <HostRequests rideId={ride.id} />}
          {ride.status === "active" && session?.user.id === ride.hostId && (
            <>
              <EditButton id={ride.id} />
              <CancelButton id={ride.id} />
            </>
          )}
        </div>
      ))}
    </div>
  );
}

export default function RidesPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-300 to-gray-600 p-6">
      <div className="mx-auto mt-10 max-w-2xl">
        <h1 className="mb-6 text-2xl font-bold text-white">Available Rides</h1>
        <Suspense fallback={<p className="text-white">Loading rides...</p>}>
          <RideList />
        </Suspense>
      </div>
    </div>
  );
}