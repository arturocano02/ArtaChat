import { getActiveSession } from '@/app/actions'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default async function LogPage() {
    const session = await getActiveSession()

    if (!session) {
        redirect('/museum/select')
    }

    return (
        <div className="p-4 safe-area-top pb-24">
            <header className="mb-6">
                <h1 className="text-3xl font-bold text-primary">{session.museum.name}</h1>
                <p className="text-muted-text">{new Date(session.session_date_local).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</p>
            </header>

            <div className="space-y-6">
                <div className="bg-white p-6 rounded-lg shadow-sm border border-border text-center py-12">
                    <p className="text-muted-text">No artworks logged yet.</p>
                    <Link href="/scan" className="text-primary font-medium mt-2 inline-block">
                        Start scanning
                    </Link>
                </div>
            </div>
        </div>
    )
}
