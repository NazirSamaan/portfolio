import { lazy, Suspense, useEffect, useState } from 'react';
import Reserve from './Reserve';

const Admin = lazy(() => import('./admin/Admin'));

export default function App() {
    const [isAdmin, setIsAdmin] = useState(() => window.location.hash === '#/admin');

    useEffect(() => {
        const onHash = () => setIsAdmin(window.location.hash === '#/admin');
        window.addEventListener('hashchange', onHash);
        return () => window.removeEventListener('hashchange', onHash);
    }, []);

    if (isAdmin) {
        return (
            <Suspense fallback={<div className="admin-loading">Loading…</div>}>
                <Admin />
            </Suspense>
        );
    }

    return <Reserve />;
}
