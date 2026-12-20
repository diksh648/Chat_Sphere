import { useLocation, } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import './dashboard.css';

function Dashboard() {

    const location = useLocation();
    const username = location.state?.username;
    const email = location.state?.email;
    const navigate = useNavigate();

  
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
                    <h2>0</h2>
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