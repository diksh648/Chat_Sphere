
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from './api';

function Reset() {
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [verified, setVerified] = useState(false);
    const navigate = useNavigate();

    const token = new URLSearchParams(window.location.search).get('token');

    async function handleResetPassword(e) {
        e.preventDefault();

        if (password !== confirmPassword) {
            alert('Passwords do not match');
            return;
        }

        const response = await fetch(`${API}/reset-password`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ token, password })
        });

        const data = await response.json();

        if (response.ok) {
            alert('Password reset successfully!');
             navigate('/login');
        } else {
            alert(data.message);
        }
    }

    useEffect(() => {
        async function verifyLink() {
            const response = await fetch(
                `${API}/verify-reset-token?token=${token}`
            );

            const data = await response.json();

            if (response.ok) {
                setVerified(true);
            } else {
                alert(data.message);
            }
        }

        if (token) {
            verifyLink();
        }
    }, [token]);

    return (
        <>
            <div>
                <h2>Reset Password</h2>

                {verified && (
                    <form onSubmit={handleResetPassword}>
                        <input
                            type="password"
                            placeholder="New Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />

                        <input
                            type="password"
                            placeholder="Confirm Password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                        />

                        <button type="submit">Submit</button>
                    </form>
                )}
            </div>
        </>
    );
}

export default Reset;
