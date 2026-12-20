
const express = require('express');
const dotenv = require('dotenv');
const nodemailer = require('nodemailer');
const crypto = require("node:crypto");
const mongoose = require('mongoose');
const http = require('http');
const User = require("./user");
const { setupSocket } = require('./socket');

const cors = require('cors');
const bcrypt = require('bcrypt'); // Import bcrypt for password hashing
const app = express();
const path = require('path');

app.use(cors());

dotenv.config();
const otpStore = new Map();
const port = process.env.PORT || 3000;
dotenv.config({ path: path.resolve(__dirname, '.env')})
// Connect to MongoDB and try again if the first try fails.
function connectDB() {
    mongoose.connect(process.env.MONGO_URI)
        .then(() => console.log('Connected to MongoDB'))
        .catch((err) => {
            console.error('Error connecting to MongoDB:', err.message);
            setTimeout(connectDB, 5000);
        });
}
connectDB();


const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
    }
});
///FOR LOGIN& FORGET
const forgetRoute = require('./forget');
const loginRoute = require('./login');
const radarroute=require('./radar');
const chatRoute = require('./chat');
app.use(express.json());

app.use('/',radarroute);
app.use('/', chatRoute);
app.use('/', loginRoute);
app.use('/', forgetRoute);
/////

app.post('/send-otp', async (req, res) => {
    try {
        const email = req.body.email?.trim().toLowerCase();
         console.log("Received email:", email);

        if (!email) {
            return res.status(400).json({
                message: 'Email is required'
            });
        }
      const  existingUser = await User.findOne({email: email});
         if (existingUser) {
        return res.status(409).json({
            message: 'Email already registered'
        });
    }
        const otp =crypto. randomInt(100000, 1000000).toString();
         otpStore.set(email, {
            otp: otp,
            expiresAt: Date.now() + 5 * 60 * 1000,
            attempts: 0
        });


        const info=await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: email,
            subject: 'Testing Nodemailer',
            text: `Your OTP is: ${otp}`
        });
           console.log("Email accepted:", info.accepted);
        console.log("Email rejected:", info.rejected);
        console.log("Message ID:", info.messageId);

        res.json({
            message: 'Email sent successfully!'
        });
        

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Email could not be sent'
        });
    }
});


app.post('/posts', async (req, res) => {
  const { username, email, password } = req.body;
   const existingUser = await User.findOne({ email });

   

  const hashedPassword=  await bcrypt.hash(password, 10);
  const user = new User({
    username,
    email,
    password: hashedPassword,
    uuid: crypto.randomUUID(),
    radarOn: false,
    lastSeen: Date.now()
});

await user.save(); // Hash the password using bcrypt
  // Process the data (e.g., save to database)
  res.json({ message: 'Data received successfully', data: { username, email, hashedPassword } });
});


app.post('/verify-otp', (req, res) => {
    const { email, otp } = req.body;
    const storedOtpData = otpStore.get(email);
   
   

    if (!storedOtpData) {
        return res.status(400).json({ message: 'No OTP found for this email' });
    }
 const storedOtp =  storedOtpData.otp;
  const currentTime = Date.now();

     if (currentTime > storedOtpData.expiresAt) {
        otpStore.delete(email);
        return res.status(400).json({ message: 'OTP has expired' });
    }
    if(storedOtp===otp&&currentTime<=storedOtpData.expiresAt){
        otpStore.delete(email);
        return res.json({ message: 'OTP verified successfully' });
    }
    else{
        res.json({ message: 'Invalid OTP or OTP has expired' });
    }
   

});




//logiinn


const server = http.createServer(app);
setupSocket(server);

server.listen(port,'0.0.0.0', () => {
  console.log(`Server is running on port ${port}`);
});
