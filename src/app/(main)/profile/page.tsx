import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'

export default async function ProfilePage() {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    return (
        <div className="p-4 safe-area-top">
            <h1 className="text-2xl font-bold mb-6">Profile</h1>
            <div className="bg-white p-4 rounded-lg shadow-sm border border-border mb-4">
                <p className="text-sm text-muted-text uppercase tracking-wide mb-1">Email</p>
                <p className="font-medium">{user.email}</p>
            </div>

            <form action="/auth/signout" method="post">
                <button className="w-full bg-white border border-border text-red-600 font-medium py-3 rounded-lg">
                    Sign Out
                </button>
            </form>
        </div>
    )
}
