
import React, { useState } from 'react';
import { useLocation,useNavigate } from 'react-router-dom';
import './profile.css';

function Profile() {
    const location = useLocation();
    const navigate = useNavigate();
    const { username, email } = location.state || {};

    const [photo, setPhoto] = useState(
    localStorage.getItem('profilePhoto') || null
);

   function handlePhoto(e) {
    const file = e.target.files[0];

    if (file) {
        if (file.size > 5 * 1024 * 1024) {
            alert("Image must be under 5MB");
            return;
        }

        const reader = new FileReader();

        reader.onloadend = () => {
            localStorage.setItem('profilePhoto', reader.result);
            setPhoto(reader.result);
        };

        reader.readAsDataURL(file);
    }
}
function handleSaveChanges() {
    alert("Changes saved successfully!");
}

    return (
        <><div className="profile-page">

            {/* Left profile section */}
            <div className="profile-left">

                <div className="avatar">
                    <img
                        src={photo || "https://via.placeholder.com/150"}
                        alt="Profile" />
                    <label htmlFor="upload-photo">📷</label>
                    <input
                        type="file"
                        id="upload-photo"
                        accept="image/*"
                        onChange={handlePhoto}
                        hidden />
                </div>

                <h2>{username || "Your Name"}</h2>
                <p className="user-email">✉ {email || "Your Email"}</p>



            </div>

            {/* Right profile section */}
            <div className="profile-right">

                <div className="profile-heading">
                    <div>
                        <h1>My Profile</h1>
                        <p>Manage your personal information</p>
                    </div>


                </div>

                {/* Photo section */}
                <div className="photo-section">
                    <h3>▧ &nbsp; Profile Photo</h3>

                    <div className="photo-content">

                        <label htmlFor="upload-photo" className="upload-box">
                            <span>☁</span>
                            <h3>Change Photo</h3>
                            <p>JPG, PNG up to 5MB</p>
                        </label>

                        <div className="photo-preview">
                            <img
                                src={photo || "https://via.placeholder.com/150"}
                                alt="Preview" />
                        </div>

                    </div>
                </div>

                {/* Personal information */}
                <div className="personal-info">
                    <h3>👤 &nbsp; Personal Information</h3>

                    <div className="info-row">
                        <span>♙</span>
                        <p>Full Name</p>
                        <strong>{username || "Not available"}</strong>
                    </div>

                    <div className="info-row">
                        <span>✉</span>
                        <p>Email Address</p>
                        <strong>{email || "Not available"}</strong>
                    </div>
                </div>

                <button className="save-btn" onClick={handleSaveChanges}>
                    ▣ &nbsp; Save Changes
                </button>

            </div>
        </div><nav className="bottom-nav">
                <span onClick={() => navigate('/dashboard', {
                    state: { username, email }
                })}>
                    Home
                </span>

                <span onClick={() => navigate('/radar')}>
                    Friends
                </span>

                <span onClick={() => navigate('/messages')}>
                    Messages
                </span>

                <span className="active">
                    Profile
                </span>
            </nav></>
    );
}

export default Profile;
