import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { io } from 'socket.io-client';
import './radar.css';
import API from './api';

function Radar() {
  const [scanning, setScanning] = useState(false);
  const [status, setStatus] = useState('Radar is paused');
  const [nearby, setNearby] = useState([]);
  const [selected, setSelected] = useState(null);
  const [sentIds, setSentIds] = useState([]);
  const [notice, setNotice] = useState('');
  const [bluetoothName, setBluetoothName] = useState('');

  const userId = localStorage.getItem('userId');
  const socketRef = useRef(null);
  const timerRef = useRef(null);

  // Ask the server for registered users who have radar on.
  const loadNearby = async () => {
    if (!userId) {
      return;
    }

    try {
      const response = await fetch(`${API}/radar/nearby/${userId}`);
      const data = await response.json();

      if (response.ok) {
        setNearby(data);
        setStatus(`${data.length} user(s) on radar`);
      }
    } catch (error) {
      setStatus('Cannot reach server');
    }
  };

  // Socket for notifications.
  const connectSocket = () => {
    if (!userId || socketRef.current) {
      return;
    }

    const socket = io(API);
    socketRef.current = socket;
    socket.on('connect', () => socket.emit('register', userId));

    socket.on('request:new', (data) => {
      setNotice(`${data.username} sent you a friend request`);
    });

    socket.on('request:accepted', (data) => {
      setNotice(`${data.username} accepted your request`);
    });

    socket.on('message:new', (data) => {
      setNotice(`New message: ${data.text}`);
    });
  };

  useEffect(() => {
    setStatus('Turn on radar to discover nearby users');
    return () => {
      clearInterval(timerRef.current);
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, []);

  // Send a friend request to the selected user.
  const sendRequest = async () => {
    if (!selected || !userId) {
      return;
    }

    try {
      const response = await fetch(`${API}/request/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: userId, to: selected._id })
      });

      const data = await response.json();
      setNotice(data.message);

      if (response.ok) {
        setSentIds([...sentIds, selected._id]);
      }

      setSelected(null);
    } catch (error) {
      setNotice('Request failed');
    }
  };

  const toggleRadar = async () => {
    if (!userId) {
      setStatus('Please login first');
      return;
    }

    if (scanning) {
      clearInterval(timerRef.current);
      setScanning(false);
      setNearby([]);
      setSelected(null);
      setStatus('Radar is paused');
      fetch(`${API}/radar/off/${userId}`, { method: 'POST' });
      return;
    }

    setScanning(true);
    setStatus('Scanning for registered users...');
    connectSocket();

    await fetch(`${API}/radar/on/${userId}`, { method: 'POST' });
    loadNearby();

    // Keep scanning while radar is on.
    timerRef.current = setInterval(loadNearby, 4000);
  };

  // Optional real Bluetooth check. Name devices like CS-<uuid>.
  const testBluetooth = async () => {
    try {
      if (!navigator.bluetooth) {
        setBluetoothName('Bluetooth is not supported by this browser');
        return;
      }

      const available = await navigator.bluetooth.getAvailability();
      if (!available) {
        setBluetoothName('Bluetooth is unavailable');
        return;
      }

      const device = await navigator.bluetooth.requestDevice({
        acceptAllDevices: true
      });

      setBluetoothName(device.name || 'Unknown device');
    } catch (error) {
      setBluetoothName(error.name === 'NotFoundError'
        ? 'No device selected'
        : error.message);
    }
  };

  // Put each blip on the radar circle.
  const blipStyle = (user, index) => {
    const angle = (index * 67 + 20) * (Math.PI / 180);
    const distance = 30 + (index % 3) * 14;
    return {
      left: `${50 + distance * Math.cos(angle)}%`,
      top: `${50 + distance * Math.sin(angle)}%`
    };
  };

  return (
    <div className="radar-page">

      <header className="radar-header">
        <h2>ChatSphere</h2>
        <span className="ble-tag">● BLUETOOTH</span>
      </header>

      <main className="radar-content">

        <h1>Find Friends</h1>
        <p>Discover registered ChatSphere users around you</p>

        {notice && (
          <div className="radar-notice" onClick={() => setNotice('')}>
            {notice}
          </div>
        )}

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

          {nearby.map((user, index) => (
            <button
              key={user._id}
              className="radar-blip"
              style={blipStyle(user, index)}
              onClick={() => setSelected(user)}
              title={user.username}
            >
              {user.username ? user.username[0].toUpperCase() : '?'}
            </button>
          ))}

        </div>

        <h3>{scanning ? 'Scanning...' : 'Radar is paused'}</h3>

        <button className="radar-button" onClick={toggleRadar}>
          {scanning ? 'STOP RADAR' : 'START RADAR'}
        </button>

        <button className="bluetooth-test-button" onClick={testBluetooth}>
          BLUETOOTH CHECK
        </button>

        {bluetoothName && (
          <p className="radar-status">Bluetooth: {bluetoothName}</p>
        )}

        {scanning && nearby.length === 0 && (
          <p className="radar-status">No registered user nearby yet...</p>
        )}

        {/* Users on radar */}
        <div className="nearby-list">
          {nearby.map((user) => (
            <div
              key={user._id}
              className="nearby-item"
              onClick={() => setSelected(user)}
            >
              <div className="nearby-avatar">
                {user.username ? user.username[0].toUpperCase() : '?'}
              </div>
              <div>
                <strong>{user.username}</strong>
                <p>{user.uuid}</p>
              </div>
              <span>{sentIds.includes(user._id) ? 'Sent' : 'View'}</span>
            </div>
          ))}
        </div>

        <div className="radar-info">
          <div>
            <span>Nearby users</span>
            <h3>{nearby.length}</h3>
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

        <p className="radar-status">{status}</p>

        <p className="radar-note">
          Only registered ChatSphere users with Radar enabled
          will be discoverable.
        </p>

      </main>

      {/* Popup for a radar user */}
      {selected && (
        <div className="radar-modal-bg" onClick={() => setSelected(null)}>
          <div className="radar-modal" onClick={(e) => e.stopPropagation()}>
            <div className="nearby-avatar big">
              {selected.username ? selected.username[0].toUpperCase() : '?'}
            </div>
            <h2>{selected.username}</h2>
            <p className="uuid-text">{selected.uuid}</p>

            <button className="radar-button" onClick={sendRequest}>
              SEND REQUEST
            </button>
            <button
              className="bluetooth-test-button"
              onClick={() => setSelected(null)}
            >
              CLOSE
            </button>
          </div>
        </div>
      )}

      <nav className="bottom-nav">
        <Link to="/dashboard">Home</Link>
        <Link to="/radar" className="active">Find Friends</Link>
        <Link to="/messages">Message</Link>
        <Link to="/profile">Profile</Link>
      </nav>

    </div>
  );
}

export default Radar;
