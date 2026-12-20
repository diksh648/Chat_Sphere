// Use VITE_API_URL when the frontend and backend are on different hosts.
const envApi = import.meta.env.VITE_API_URL;

const API = envApi
    ? envApi.replace(/\/$/, '')
    : window.location.hostname === 'localhost'
        ? 'http://localhost:3000'
        : `http://${window.location.hostname}:3000`;

export default API;
