import { useEffect, useState } from 'react';
import { useLocation, } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import './dashboard.css';
import API from './api';

function Dashboard() {

    const location = useLocation();
    const email = location.state?.email;
    const navigate = useNavigate();

    // Start with the name from login, then load it from the server, so a
    // reload or the bottom menu still shows the name.
    const [username, setUsername] = useState(location.state?.username || '');

    // Load the friend list, so the count is real and not a fixed zero.
    const [friendsCount, setFriendsCount] = useState(0);

    useEffect(() => {
        const userId = localStorage.getItem('userId');

        if (!userId) {
            return;
        }

        const loadCount = async () => {
            const response = await fetch(`${API}/friends/${userId}`);
            const data = await response.json();

            if (response.ok) {
                setFriendsCount(data.length);
            }
        };

        const loadUser = async () => {
            const response = await fetch(`${API}/user/${userId}`);
            const data = await response.json();

            if (response.ok) {
                setUsername(data.username);
            }
        };

        loadUser();
        loadCount();

        // Look again when the tab gets focus, for a friend accepted elsewhere.
        window.addEventListener('focus', loadCount);

        return () => window.removeEventListener('focus', loadCount);
    }, []);

  
    return (
        <div className="dashboard">

            <header className="header">
                <h2>ChatSphere</h2>
                <div className="header-icons">
                    <span>🔔</span>
                    <span>◎</span>
                </div>
            </header>

            <div className="name">
                <h3>WELCOME BACK</h3>
                <h1>Hello, {username}!</h1>
                <p>Connect with people around you.</p>
            </div>

            <div className="stats">

                <div className="friends">
                    <span className="stat-icon">♧</span>
                    <h2>{friendsCount}</h2>
                    <p>Friends</p>
                </div>

                <div className="conversations">
                    <span className="stat-icon">◉</span>
                    <h2>0</h2>
                    <p>Conversations</p>
                </div>

            </div>

            <div className="quick">
                <h3>Quick Actions</h3>

                <div className="action" onClick={() => navigate('/radar')}>♙ &nbsp; Find Friends</div>
                <div className="action" onClick={() => navigate('/messages')}>♧ &nbsp; Friend Requests</div>
                <div className="action" onClick={() => navigate('/messages')}>◉ &nbsp; Open Messages</div>
            </div>

            <nav className="bottom-nav">
                <span>Home</span>
                <span onClick={() => navigate('/radar')}>Find Friends</span>
                <span onClick={() => navigate('/messages')}>Messages</span>
                <span onClick={() => navigate('/profile', {
    state: {
        username,
        email,
        
    }
})}>Profile</span>
            </nav>

        </div>
    );
}

export default Dashboard;
