 import { useState } from 'react';
 import { useNavigate } from 'react-router-dom';
 import API from './api';

 import './App.css';


function App(){
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const[showOtpInput, setShowOtpInput] = useState(false);
  const [otp, setOtp] = useState('');
  const[isemailVerified, setIsEmailVerified] = useState(false);
  const navigate = useNavigate();
  
  
  
  async function handleSubmit(e){
    e.preventDefault(); 
    if (!isemailVerified) {
  alert("Please verify your email first");
  return;
}

if (password.length !== 12) {
  alert("Password must contain exactly 12 characters");
  return;
}
    const response = await fetch(`${API}/posts`,{
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({username,email,password}) 
    });
    const data = await response.json();
    
    if(response.ok){
      alert(data.message);
      console.log("navigating to login page");
      navigate('/login', { replace: true });}
    
  }
  async function handleVerify(e){
    e.preventDefault(); 
    const response = await fetch(`${API}/send-otp`,{
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({email}) 
    });
    const data = await response.json();
   
    alert(data.message);
  }
  async function handleContinue(e){
    e.preventDefault(); 
    const response = await fetch(`${API}/verify-otp`,{
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({email, otp}) 
    });
    const data = await response.json();
     if(response.ok){
      setIsEmailVerified(true);
    }
    alert(data.message);
  }

  return(
  <>
  <div className="container">
  <a href="/" className="back-home">← ChatSphere</a>
  <h1>Create account</h1>
  <form onSubmit={handleSubmit}>
    <div className="form-group">
  <label>Username:</label>
  <input type="text" placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} />
  </div>
  <div className="form-group">
  <label>Email:</label>
  <input type="email" placeholder="Email"  value={email} onChange={(e) => setEmail(e.target.value)} />
  </div>  
  <button
  type="button"
  onClick={(e) => {
    handleVerify(e);
    setShowOtpInput(true);
  }}
   disabled={!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())}
>
  Verify
</button>

{showOtpInput && (
 
 <input
    type="otp"
    placeholder="Enter OTP"
    value={otp}
    
    onChange={(e) => setOtp(e.target.value)}
  />
)}
{showOtpInput && (
  <button type="continue" onClick={handleContinue}>
    continue
  </button>
)}

<label>Password:</label>
  <input type="password" placeholder="Password"  value={password} onChange={(e) => setPassword(e.target.value)} />

<button type="submit" >Submit</button>

<h4>Already have an account? <a href="/login">Login here</a></h4>

    </form>
  
  
  </div>
  
  </>)
}
export default App;