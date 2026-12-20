
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './radar.css';
import API from './api';

function Radar() {
  const [scanning, setScanning] = useState(false);
  const [status, setStatus] = useState('Radar is paused');
  const [deviceName, setDeviceName] = useState('');
  const userId = localStorage.getItem('userId');

  const SERVICE_UUID =
    '7c3e0001-7a1b-4f2d-9c3a-6e8b2d5f1001';

  // Test Bluetooth
  
const testBluetooth = async () => {
    try {
        if (!navigator.bluetooth) {
            setStatus('Bluetooth is not supported by this browser');
            return;
        }

        const available = await navigator.bluetooth.getAvailability();

        if (!available) {
            setStatus('Bluetooth is unavailable');
            return;
        }

        setStatus('Select your ChatSphere test device...');
        setDeviceName('');

        const device = await navigator.bluetooth.requestDevice({
            filters: [
                { services: [SERVICE_UUID] }
            ]
        });

        setDeviceName(device.name || 'Unknown Bluetooth device');
        setStatus('Device successfully detected!');

    } catch (error) {
        console.log(error);
        setStatus(
            error.name === 'NotFoundError'
                ? 'No device selected'
                : error.message
        );
    }
};
const fetchRadarUser = async () => {
    try {
        if (!userId) {
            setStatus('Please login first');
            return;
        }

        const response = await fetch(
            `${API}/radar/${userId}`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message);
        }

        setDeviceName(data.username);
        setStatus('Your account verified: ' + data.username);

    } catch (error) {
        setStatus(error.message);
    }
};


  // Start / Stop Radar
 
const toggleRadar = async () => {
    if (scanning) {
        setScanning(false);
        setStatus('Radar is paused');
        setDeviceName('');
        return;
    }

    setScanning(true);
    setStatus('Radar is active');

    await testBluetooth();
};


  return (
    <div className="radar-page">

      {/* Header */}
      <header className="radar-header">
        <h2>ChatSphere</h2>
        <span className="ble-tag">● BLUETOOTH</span>
      </header>

      <main className="radar-content">

        <h1>Find Friends</h1>
        <p>Discover ChatSphere users around you</p>

        {/* Radar Scanner */}
        <div className={`radar-circle ${scanning ? 'active' : ''}`}>

          <div className="radar-ring ring-one"></div>
          <div className="radar-ring ring-two"></div>
          <div className="radar-ring ring-three"></div>

          <div className="radar-cross horizontal"></div>
          <div className="radar-cross vertical"></div>

          <div className="radar-sweep"></div>

          <div className="radar-center">
            <span>ᛒ</span>
          </div>

        </div>

        {/* Status */}
        <h3>{scanning ? 'Scanning...' : 'Radar is paused'}</h3>

        <p className="radar-status">
          {scanning
            ? 'Radar animation is active'
            : 'Turn on radar to discover nearby users'}
        </p>

        {/* Start / Stop */}
        <button
          className="radar-button"
          onClick={toggleRadar}
        >
          {scanning ? 'STOP RADAR' : 'START RADAR'}
        </button>

        {/* Bluetooth Test */}
        <button
          className="bluetooth-test-button"
          onClick={testBluetooth}
        >
          TEST BLUETOOTH
        </button>
        <button onClick={fetchRadarUser}>
    TEST USER ID
</button>

        {/* Detected Device */}
        {deviceName && (
          <div className="detected-device">
            <span>Bluetooth device detected</span>
            <h3>{deviceName}</h3>
          </div>
        )}

        {/* Scanner Information */}
        <div className="radar-info">

          <div>
            <span>Nearby users</span>
            <h3>—</h3>
          </div>

          <div>
            <span>Bluetooth</span>
            <h3>Ready</h3>
          </div>

          <div>
            <span>Visibility</span>
            <h3>{scanning ? 'ON' : 'OFF'}</h3>
          </div>

        </div>

        <p className="radar-note">
          Only registered ChatSphere users with Radar enabled
          will be discoverable.
        </p>

        <p className="radar-status">{status}</p>

      </main>

      {/* Bottom Navigation */}
      <nav className="bottom-nav">

        <Link to="/dashboard">
          
        Home
        </Link>

        <Link to="/radar" className="active">
          
        Find Friends
        </Link>

        <Link to="/messages">
         
        Message
        </Link>

        <Link to="/profile">
          
         Profile
        </Link>

      </nav>

    </div>
  );
}

export default Radar;
