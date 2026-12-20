
import React, { useState } from 'react';
function Forgot() {
    const [email, setEmail] = useState('');
    async function handleSubmit(e) {
        e.preventDefault();
        
        const response = await fetch('${API}/forget', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email })
        });
        const data = await response.json();
        alert(data.message);
    }
  return (
    <div>
      <h1>Forget Password</h1>
      <form onSubmit={handleSubmit}>
        <label>Email:</label>
        <input type="email" name="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <button type="submit">submit</button>
      </form>
    </div>
  );
}
export default Forgot;