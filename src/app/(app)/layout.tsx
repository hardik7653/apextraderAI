
import 'server-only'
import { getUserFromRequest } from '@/lib/get-user-from-request';

export default function AppLayout({ children }: { children: React.ReactNode }) {
    const user = getUserFromRequest();
    
    // This is a server-side layout. We can pass the user prop down to the RootLayout
    // but RootLayout is a client component, so we can't pass the user object directly.
    // Instead, the user object is already passed via request headers in middleware
    // and will be picked up by the UserProvider in the RootLayout.
    return <>{children}</>;
}
