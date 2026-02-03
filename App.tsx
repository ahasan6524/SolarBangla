
import React, { useState } from 'react';
import { UserProfile } from './types';
import Auth from './components/Auth';
import AdminPanel from './components/AdminPanel';
import UserPanel from './components/UserPanel';

const App: React.FC = () => {
    const [user, setUser] = useState<UserProfile | null>(null);

    if (!user) {
        return <Auth onLogin={setUser} />;
    }

    if (user.role === 'ADMIN') {
        return <AdminPanel user={user} onLogout={() => setUser(null)} />;
    }

    return <UserPanel user={user} onLogout={() => setUser(null)} />;
};

export default App;
