import React from 'react';
import { Link } from 'react-router-dom';
import './landing.css';

function Landing() {
  return (
    <div className="landing">

      <header className="landing-header">
        <div className="brand">
          <span className="brand-mark">ᛒ</span>
          <span className="brand-name">ChatSphere</span>
        </div>

        <nav className="landing-links">
          <a href="#features">Features</a>
          <a href="#how">How it works</a>
          <Link to="/login" className="land-login">Login</Link>
        </nav>
      </header>

      <main className="landing-main">

        <section className="hero">
          <span className="hero-tag">● NEARBY · BLUETOOTH</span>

          <h1>
            Talk to people <span>around you</span>
          </h1>

          <p>
            ChatSphere finds registered users near you, sends a request,
            and opens a chat when they accept.
          </p>

          <div className="hero-actions">
            <Link to="/register" className="btn-primary">
              Create account
            </Link>
            <Link to="/login" className="btn-ghost">
              I have an account
            </Link>
          </div>

          <div className="phone-card">
            <div className="phone-top">
              <span>ChatSphere</span>
              <span>● BLUETOOTH</span>
            </div>

            <div className="mini-radar">
              <div className="mini-ring r1"></div>
              <div className="mini-ring r2"></div>
              <div className="mini-ring r3"></div>
              <div className="mini-sweep"></div>
              <div className="mini-center">ᛒ</div>
              <span className="mini-blip b1">A</span>
              <span className="mini-blip b2">S</span>
              <span className="mini-blip b3">K</span>
            </div>

            <p className="phone-caption">3 users on radar</p>
          </div>
        </section>

        <section className="features" id="features">
          <h2>What you can do</h2>

          <div className="feature-grid">

            <article className="feature-card">
              <div className="feature-icon">◎</div>
              <h3>Scan the radar</h3>
              <p>
                Start the radar and see only users who made an account
                and turned their radar on.
              </p>
            </article>

            <article className="feature-card">
              <div className="feature-icon">✉</div>
              <h3>Send a request</h3>
              <p>
                Tap a user on the radar and send a friend request.
                They get a notification at once.
              </p>
            </article>

            <article className="feature-card">
              <div className="feature-icon">◉</div>
              <h3>Chat live</h3>
              <p>
                After they accept, the chat opens. New messages
                arrive live without a page reload.
              </p>
            </article>

          </div>
        </section>

        <section className="steps" id="how">
          <h2>How it works</h2>

          <ol>
            <li>
              <strong>Make an account.</strong>
              <span>Verify your email, then log in.</span>
            </li>
            <li>
              <strong>Start the radar.</strong>
              <span>Nearby registered users appear on the circle.</span>
            </li>
            <li>
              <strong>Connect and chat.</strong>
              <span>Send a request, wait for a yes, then talk.</span>
            </li>
          </ol>

          <Link to="/register" className="btn-primary">
            Start now
          </Link>
        </section>

      </main>

      <footer className="landing-footer">
        <div className="brand small">
          <span className="brand-mark">ᛒ</span>
          <span className="brand-name">ChatSphere</span>
        </div>
        <p>© 2026 ChatSphere · Find friends around you.</p>
      </footer>

    </div>
  );
}

export default Landing;
