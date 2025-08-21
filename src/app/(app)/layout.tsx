
// This layout is now simplified because the authentication is handled 
// by the middleware. The middleware ensures that only authenticated 
// users can access the routes within this layout.
export default function AppLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>;
}
