import { createMuseum } from '@/app/actions'
import Link from 'next/link'

export default function AddMuseumPage() {
    return (
        <div className="p-4 safe-area-top min-h-screen bg-background">
            <Link href="/museum/select" className="text-muted-text mb-4 inline-block">
                ← Back
            </Link>

            <h1 className="text-2xl font-bold mb-2">Add a Museum</h1>
            <p className="text-muted-text mb-6">Help us grow the map.</p>

            <form action={createMuseum} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium mb-1">Museum Name</label>
                    <input
                        name="name"
                        type="text"
                        required
                        placeholder="e.g. The Louvre"
                        className="w-full p-3 rounded-lg border border-border bg-white focus:border-primary outline-none"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium mb-1">City</label>
                    <input
                        name="city"
                        type="text"
                        placeholder="e.g. Paris"
                        className="w-full p-3 rounded-lg border border-border bg-white focus:border-primary outline-none"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium mb-1">Country</label>
                    <input
                        name="country"
                        type="text"
                        placeholder="e.g. France"
                        className="w-full p-3 rounded-lg border border-border bg-white focus:border-primary outline-none"
                    />
                </div>

                <button
                    type="submit"
                    className="w-full py-4 mt-4 bg-primary text-white font-bold rounded-lg shadow-sm"
                >
                    Add and Visit
                </button>
            </form>
        </div>
    )
}
