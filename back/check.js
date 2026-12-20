const express = require('express');
const dotenv = require('dotenv');
const path = require('path');
dotenv.config();
dotenv.config({
    path: path.join(__dirname, '.env')
});

console.log("Email:", process.env.EMAIL_USER);
console.log("Password exists:", !!process.env.EMAIL_PASSWORD);