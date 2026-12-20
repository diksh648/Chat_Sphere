import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './login.css';
import API from './api';

function Login() {
  const navigate = useNavigate();
  const[email,setEmail]=useState('');
  const[password,setPassword]=useState('');
  async function handlelogin(e){
    e.preventDefault();
    const response = await fetch(`${API}/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: email,
        password: password
      })
    });
    const data = await response.json();
    
    if(response.ok){
      localStorage.setItem('userId', data.userId);
     
      alert(data.message);
       navigate('/dashboard', {
        state: { username: data.username,
           email: data.email,
           
        },
        replace: true,
      });
    }
  }
  return (
    <div>
      <h1 className="form-title">Login</h1>
      <form className="login-form" onSubmit={handlelogin}>
        <label>Email:</label>
        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />

        <label>Password:</label>
        <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button type="submit" className="login-button" onClick={() => alert("Phone button clicked")}>
          Login
        </button>
      </form>
      <h4 className="forgot-password">
        <a href="/forgot">Forget Password?</a>
      </h4>
      <h4 className="forgot-password">
        New here? <a href="/register">Create an account</a>
      </h4>
    </div>
  );
}
export default Login;