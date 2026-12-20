import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { io } from 'socket.io-client';
import './messages.css';
import API from './api';

function Messages() {
  const userId = localStorage.getItem('userId');

  const [friends, setFriends] = useState([]);
  const [requests, setRequests] = useState([]);
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [notice, setNotice] = useState('');

  const socketRef = useRef(null);

  const loadRequests = async () => {
    if (!userId) {
      return;
    }
    const response = await fetch(`${API}/request/pending/${userId}`);
    const data = await response.json();
    if (response.ok) {
      setRequests(data);
    }
  };

  const loadFriends = async () => {
    if (!userId) {
      return;
    }
    const response = await fetch(`${API}/friends/${userId}`);
    const data = await response.json();
    if (response.ok) {
      setFriends(data);
    }
  };

  const loadMessages = async (friendId) => {
    const response = await fetch(`${API}/messages/${userId}/${friendId}`);
    const data = await response.json();
    if (response.ok) {
      setMessages(data);
    }
  };

  useEffect(() => {
    if (!userId) {
      return;
    }

    loadRequests();
    loadFriends();

    const socket = io(API);
    socketRef.current = socket;
    socket.on('connect', () => socket.emit('register', userId));

    socket.on('request:new', (data) => {
      setNotice(`${data.username} sent you a friend request`);
      loadRequests();
    });

    socket.on('request:accepted', (data) => {
      setNotice(`${data.username} accepted your request`);
      loadFriends();
    });

    socket.on('message:new', (data) => {
      setNotice(`New message: ${data.text}`);
      setMessages((old) => {
        if (selected && String(data.from) === String(selected._id)) {
          return [...old, data];
        }
        return old;
      });
    });

    return () => socket.disconnect();
  }, [userId, selected]);

  // Open a friend and show the chat.
  const openFriend = (friend) => {
    setSelected(friend);
    loadMessages(friend._id);
  };

  // Accept a friend request.
  const acceptRequest = async (requestId) => {
    const response = await fetch(`${API}/request/accept`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ requestId })
    });

    const data = await response.json();
    setNotice(data.message);
    loadRequests();
    loadFriends();
  };

  // Send a message in the open chat.
  const sendMessage = async (e) => {
    e.preventDefault();

    if (!selected || !text.trim()) {
      return;
    }

    const response = await fetch(`${API}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: userId, to: selected._id, text: text.trim() })
    });

    const data = await response.json();

    if (response.ok) {
      setMessages([...messages, data]);
      setText('');
    } else {
      setNotice(data.message);
    }
  };

  return (
    <div className="msg-page">

      <header className="radar-header">
        <h2>ChatSphere</h2>
        <span className="ble-tag">● MESSAGES</span>
      </header>

      <main className="msg-content">

        {notice && (
          <div className="radar-notice" onClick={() => setNotice('')}>
            {notice}
          </div>
        )}

        {!userId && (
          <p className="msg-empty">Please <Link to="/login">login</Link> first.</p>
        )}

        {/* Requests */}
        {userId && requests.length > 0 && (
          <section className="msg-section">
            <h3>Friend Requests</h3>
            {requests.map((item) => (
              <div key={item._id} className="msg-row">
                <div className="msg-avatar">
                  {item.from?.username ? item.from.username[0].toUpperCase() : '?'}
                </div>
                <div className="msg-info">
                  <strong>{item.from?.username}</strong>
                  <p>wants to connect</p>
                </div>
                <button
                  className="msg-accept"
                  onClick={() => acceptRequest(item._id)}
                >
                  Accept
                </button>
              </div>
            ))}
          </section>
        )}

        {/* Friends / conversations */}
        {userId && (
          <section className="msg-section">
            <h3>Conversations</h3>

            {friends.length === 0 && (
              <p className="msg-empty">
                No friends yet. Scan on the radar and send a request.
              </p>
            )}

            {friends.map((friend) => (
              <div
                key={friend._id}
                className={`msg-row ${selected?._id === friend._id ? 'active' : ''}`}
                onClick={() => openFriend(friend)}
              >
                <div className="msg-avatar">
                  {friend.username ? friend.username[0].toUpperCase() : '?'}
                </div>
                <div className="msg-info">
                  <strong>{friend.username}</strong>
                  <p>{friend.uuid}</p>
                </div>
              </div>
            ))}
          </section>
        )}

      </main>

      {/* Chat window */}
      {selected && (
        <div className="chat-bg" onClick={() => setSelected(null)}>
          <div className="chat-box" onClick={(e) => e.stopPropagation()}>

            <div className="chat-head">
              <strong>{selected.username}</strong>
              <span onClick={() => setSelected(null)}>✕</span>
            </div>

            <div className="chat-body">
              {messages.length === 0 && (
                <p className="msg-empty">Say hello to {selected.username}</p>
              )}

              {messages.map((message) => (
                <div
                  key={message._id}
                  className={
                    String(message.from) === String(userId)
                      ? 'bubble mine'
                      : 'bubble theirs'
                  }
                >
                  {message.text}
                </div>
              ))}
            </div>

            <form className="chat-form" onSubmit={sendMessage}>
              <input
                type="text"
                placeholder="Type a message"
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
              <button type="submit">Send</button>
            </form>

          </div>
        </div>
      )}

      <nav className="bottom-nav">
        <Link to="/dashboard">Home</Link>
        <Link to="/radar">Find Friends</Link>
        <Link to="/messages" className="active">Message</Link>
        <Link to="/profile">Profile</Link>
      </nav>

    </div>
  );
}

export default Messages;
