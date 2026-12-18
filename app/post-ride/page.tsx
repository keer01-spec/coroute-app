export default function PostRide() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-300 to-gray-600 p-6">
            <div className="mx-auto mt-10 max-w-md rounded-2xl bg-white p-7 shadow-2xl">
                <h1 className="mb-2 text-2xl font-bold text-indigo-800">Post a Ride</h1>
                <p className="mb-5 text-gray-500">Share ride with students going your way.</p>
                <form className="space-y-4">
                    <div>
                        <label className="text-sm font-bold text-gray-700">Destination</label>
                        <input
                        type="text"
                        placeholder="e.g. Kolkata Airport"
                        className="mt-1 w-full rounded-lg border-2 border-gray-200 p-2.5 focus:border-violet-600 focus:outline-none"
                        />
                        </div>
                        <div>
                            <label className="text-sm font-bold text-gray-700">Pickup point</label>
                            <input
                            type="text"
                            placeholder="e.g. Main Gate"
                            className="mt-1 w-full rounded-lg border-2 border-gray-200 p-2.5 focus:border-violet-600 focus:outline-none"
                            />
                            </div>
                            <div>
                                <label className="text-sm font-bold text-gray-700">Departure from</label>
                                <input
                                type="time"
                                className="mt-1 w-full rounded-lg border-2 border-gray-200 p-2.5 focus:border-violet-600 focus:outline-none"
                                />
                                </div>
                                <div>
                                    <label className="text-sm font-bold text-gray-700">Departure until</label>
                                    <input
                                    type="time"
                                    className="mt-1 w-full rounded-lg border-2 border-gray-200 p-2.5 focus:border-violet-600 focus:outline-none"
                                    />
                                    </div>
                                    <div>
                                        <label className="text-sm font-bold text-gray-700">Available Seats</label>
                                        <input
                                        type="number"
                                        min="1"
                                        className="mt-1 w-full rounded-lg border-2 border-gray-200 p-2.5 focus:border-violet-600 focus:outline-none"
                                        />
                                        </div>
                                        <div>
                                            <label className="text-sm font-bold text-gray-700">Total fare (in rupees)</label>
                                            <input
                                            type="number"
                                            min="0"
                                            className="mt-1 w-full rounded-lg border-2 border-gray-200 p-2.5 focus:border-violet-600 focus:outline-none"
                                            />
                                            </div>
                                            <button
                                            type="submit"
                                            className="w-full rounded-lg bg-gradient-to-br from-indigo-700 to-indigo-600 py-3 font-bold text-white hover:opacity-90"
                                            >
                                                Post Ride
                                                </button>
                                                </form>
                                                </div>
                                                </div>


    );
}