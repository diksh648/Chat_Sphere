
const express = require('express');
const dotenv = require('dotenv');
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
const Otp = require('./otp');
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


const { sendMail } = require('./mailer');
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
        const otp = crypto.randomInt(100000, 1000000).toString();

        await sendMail({
            to: email,
            subject: 'ChatSphere OTP',
            text: `Your OTP is: ${otp}`
        });
        console.log("OTP email sent:", email);

        // Keep the code in the database so a restart or a second instance
        // does not lose it.
        await Otp.findOneAndUpdate(
            { email: email },
            { otp: otp, expiresAt: new Date(Date.now() + 5 * 60 * 1000), attempts: 0 },
            { upsert: true }
        );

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


// Name and email of one user, for the dashboard and the profile page.
app.get('/user/:id', async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json({ username: user.username, email: user.email });
    } catch (error) {
        res.status(500).json({ message: 'Could not load the user' });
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


app.post('/verify-otp', async (req, res) => {
    try {
        const email = req.body.email?.trim().toLowerCase();
        const otp = String(req.body.otp || '').trim();

        const stored = email ? await Otp.findOne({ email: email }) : null;

        if (!stored) {
            return res.status(400).json({ message: 'No OTP found for this email. Tap Verify to get a new code.' });
        }

        if (Date.now() > stored.expiresAt.getTime()) {
            await Otp.deleteOne({ _id: stored._id });
            return res.status(400).json({ message: 'OTP has expired. Tap Verify to get a new code.' });
        }

        if (stored.otp !== otp) {
            return res.status(400).json({ message: 'Wrong OTP. Check the code and try again.' });
        }

        await Otp.deleteOne({ _id: stored._id });
        res.json({ message: 'OTP verified successfully' });

    } catch (error) {
        console.log(error);
        res.status(500).json({ message: 'Could not check the OTP' });
    }
});




//logiinn


const server = http.createServer(app);
setupSocket(server);

server.listen(port,'0.0.0.0', () => {
  console.log(`Server is running on port ${port}`);
});
