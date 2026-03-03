import React, { useState, useRef, useEffect } from "react";
import logo from "./images/dbu-logo.png";
import campusImg from "./images/image.png";

export default function App() {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: "bot", text: "🎓 Welcome to DBU Smart Assistant! Ask anything about the university." },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [displayMessages, setDisplayMessages] = useState([]); // For typing effect
  const chatEndRef = useRef(null);

  const BACKEND_URL = process.env.REACT_APP_CHAT_API_URL || "http://localhost:8000";

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [displayMessages, loading]);

  // Typing effect
  useEffect(() => {
    let timeout;
    if (messages.length > displayMessages.length) {
      const nextMsg = messages[displayMessages.length];
      let index = 0;
      const type = () => {
        setDisplayMessages(prev => {
          const newMsgs = [...prev];
          if (!newMsgs[displayMessages.length]) newMsgs.push({ ...nextMsg, text: "" });
          newMsgs[displayMessages.length].text = nextMsg.text.slice(0, index);
          return newMsgs;
        });
        if (index < nextMsg.text.length) {
          index++;
          timeout = setTimeout(type, 25);
        }
      };
      type();
    }
    return () => clearTimeout(timeout);
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim()) return;
    const userMsg = { role: "user", text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(`${BACKEND_URL}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: userMsg.text }),
      });
      const data = await res.json();
      setMessages(prev => [...prev, { role: "bot", text: data.answer || "No response." }]);
    } catch {
      setMessages(prev => [...prev, { role: "bot", text: "❌ Backend not reachable." }]);
    }

    setLoading(false);
  };

  // Parallax effect
  useEffect(() => {
    const handleScroll = () => {
      const hero = document.querySelector(".hero img");
      if (hero) hero.style.transform = `translateY(${window.scrollY * 0.2}px)`;
      const gallery = document.querySelectorAll(".gallery-card img");
      gallery.forEach(img => {
        img.style.transform = `translateY(${window.scrollY * 0.05}px)`;
      });
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Roboto:wght@400;700&display=swap');
        body { margin:0; font-family:'Roboto', sans-serif; background:#0f172a; color:#e2e8f0; overflow-x:hidden; }

        body::before {
          content:'';
          position:fixed; top:0; left:0; width:100%; height:100%;
          background: radial-gradient(circle, rgba(250,204,21,0.05) 1px, transparent 1px);
          background-size: 50px 50px; animation: moveBg 60s linear infinite; z-index:-1;
        }
        @keyframes moveBg { from {background-position:0 0;} to {background-position:1000px 1000px;} }

        .navbar { display:flex; justify-content:space-between; align-items:center; padding:18px 50px; background:rgba(15,23,42,0.95); backdrop-filter:blur(12px); border-bottom:1px solid rgba(255,255,255,0.1); position:sticky; top:0; z-index:1000; }
        .logo-section { display:flex; align-items:center; gap:15px; }
        .logo-section h2 { color:#facc15; margin:0; font-weight:700; }
        .nav-links a { margin-left:25px; text-decoration:none; color:#cbd5e1; font-weight:500; transition:0.3s;}
        .nav-links a:hover { color:#facc15; transform:scale(1.05); }

        .hero { display:flex; justify-content:space-between; align-items:center; padding:120px 10%; background:linear-gradient(135deg,#0f172a,#1e293b); flex-wrap:wrap; overflow:hidden; }
        .hero h1 { font-size:46px; color:#facc15; margin:0; line-height:1.2; animation:fadeInDown 1s ease forwards; }
        .hero p { margin:20px 0; font-size:18px; color:#cbd5e1; animation:fadeIn 1.2s ease forwards; }
        .primary-btn { padding:14px 32px; border-radius:30px; border:none; background:linear-gradient(135deg,#facc15,#eab308); color:#0f172a; font-weight:bold; cursor:pointer; transition:0.3s; }
        .primary-btn:hover { transform:translateY(-4px); box-shadow:0 12px 30px rgba(250,204,21,0.5); }
        .hero img { width:450px; border-radius:20px; box-shadow:0 25px 70px rgba(0,0,0,0.6); animation:fadeInRight 1.5s ease forwards; margin-top:20px; }

        section { padding:80px 10%; scroll-margin-top:80px; }
        section h2 { font-size:36px; color:#facc15; margin-bottom:20px; text-align:center; animation:fadeIn 1s ease forwards; }
        section p { font-size:16px; color:#cbd5e1; line-height:1.8; max-width:900px; margin:0 auto 30px auto; text-align:center; }

        .cards { display:flex; flex-wrap:wrap; gap:25px; justify-content:center; }
        .card { background:#1e293b; padding:25px; border-radius:20px; width:280px; box-shadow:0 15px 35px rgba(0,0,0,0.3); text-align:center; transition:0.3s; }
        .card:hover { transform:translateY(-8px); box-shadow:0 25px 50px rgba(250,204,21,0.5); }

        .gallery-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(250px,1fr)); gap:25px; }
        .gallery-card { border-radius:15px; overflow:hidden; box-shadow:0 8px 25px rgba(0,0,0,0.25); transition:0.3s; }
        .gallery-card img { width:100%; height:180px; object-fit:cover; transition:0.3s; }
        .gallery-card:hover img { transform:scale(1.05); }

        footer { text-align:center; padding:30px; background:#1e293b; color:#facc15; border-top:1px solid rgba(255,255,255,0.1); }

        .chat-button { position:fixed; bottom:35px; right:35px; width:70px; height:70px; border-radius:50%; border:none; background:linear-gradient(135deg,#facc15,#eab308); color:#0f172a; font-size:26px; cursor:pointer; box-shadow:0 10px 30px rgba(250,204,21,0.5); transition:0.3s; }
        .chat-button:hover { transform:scale(1.1); }

        .chat-popup { position:fixed; bottom:120px; right:35px; width:380px; height:560px; background:rgba(30,41,59,0.95); backdrop-filter:blur(20px); border-radius:25px; display:flex; flex-direction:column; box-shadow:0 30px 80px rgba(0,0,0,0.7); animation:slideUp 0.4s ease-out; }
        .chat-header { padding:18px; background:#1e293b; border-bottom:1px solid rgba(255,255,255,0.1); font-weight:bold; color:#facc15; text-align:center; }
        .chat-body { flex:1; padding:15px; overflow-y:auto; display:flex; flex-direction:column; gap:12px; }
        .message { padding:12px 18px; border-radius:20px; max-width:75%; font-size:14px; animation:fadeIn 0.3s ease; word-wrap:break-word; }
        .user { align-self:flex-end; background:#facc15; color:#0f172a; }
        .bot { align-self:flex-start; background:#334155; color:#e2e8f0; }
        .chat-input { display:flex; padding:15px; border-top:1px solid rgba(255,255,255,0.1); }
        .chat-input input { flex:1; padding:12px; border-radius:20px; border:none; outline:none; background:#1e293b; color:white; }
        .chat-input button { margin-left:10px; padding:12px 20px; border-radius:20px; border:none; background:#facc15; color:#0f172a; font-weight:bold; cursor:pointer; }

        @keyframes fadeIn { from{opacity:0;} to{opacity:1;} }
        @keyframes fadeInDown { from{transform:translateY(-20px);opacity:0;} to{transform:translateY(0);opacity:1;} }
        @keyframes fadeInRight { from{transform:translateX(50px);opacity:0;} to{transform:translateX(0);opacity:1;} }
        @keyframes slideUp { from{ transform:translateY(30px); opacity:0;} to{ transform:translateY(0); opacity:1;} }

        @media (max-width:768px) {
          .hero { flex-direction:column; text-align:center; padding:80px 5%; }
          .hero img { margin-top:30px; width:90%; }
          .cards { flex-direction:column; align-items:center; }
          .nav-links { display:none; }
        }
      `}</style>

      <nav className="navbar">
        <div className="logo-section">
          <img src={logo} alt="DBU Logo" width="55" />
          <h2>DBU Smart Assistant</h2>
        </div>
        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#departments">Departments</a>
          <a href="#courses">Courses</a>
          <a href="#gallery">Gallery</a>
          <a href="#contact">Contact</a>
        </div>
      </nav>

      <section className="hero" id="home">
        <div>
          <h1>Debre Birhan University</h1>
          <p>Official AI-powered University Assistant for students, staff, and visitors</p>
          <button className="primary-btn" onClick={() => setIsChatOpen(true)}>Launch Assistant</button>
        </div>
        <img src={campusImg} alt="DBU Campus" />
      </section>

      <section id="about">
        <h2>About DBU</h2>
        <p>
          Debre Birhan University (DBU) is a leading Ethiopian university offering undergraduate, graduate, and research programs.
          Our AI assistant helps you access campus info, departments, courses, and official documents instantly.
        </p>
      </section>

      <section id="departments">
        <h2>Departments</h2>
        <div className="cards">
          <div className="card">Computer Science</div>
          <div className="card">Food Engineering</div>
          <div className="card">Information Systems</div>
          <div className="card">Business Administration</div>
        </div>
      </section>

      <section id="courses">
        <h2>Popular Courses</h2>
        <div className="cards">
          <div className="card">Data Structures & Algorithms</div>
          <div className="card">Machine Learning</div>
          <div className="card">Food Chemistry</div>
          <div className="card">Database Management</div>
        </div>
      </section>

      <section id="gallery">
        <h2>Campus Highlights</h2>
        <div className="gallery-grid">
          <div className="gallery-card">
            <img src="https://www.dbu.edu.et/wp-content/uploads/2022/06/main-campus.jpg" alt="Main Campus" />
            <p>Main Campus</p>
          </div>
          <div className="gallery-card">
            <img src="https://www.dbu.edu.et/wp-content/uploads/2022/06/library.jpg" alt="Library" />
            <p>Library</p>
          </div>
          <div className="gallery-card">
            <img src="https://www.dbu.edu.et/wp-content/uploads/2022/06/sports.jpg" alt="Sports Facilities" />
            <p>Sports Facilities</p>
          </div>
        </div>
      </section>

      <section id="contact">
        <h2>Contact Us</h2>
        <p>Email: info@dbu.edu.et | Phone: +251 91 234 5678 | Address: Debre Birhan, Ethiopia</p>
      </section>
      <footer>© 2026 Debre Birhan University — DBU Smart Assistant</footer>

      <button className="chat-button" onClick={() => setIsChatOpen(!isChatOpen)}>💬</button>

      {isChatOpen && (
        <div className="chat-popup">
          <div className="chat-header">🎓 DBU AI Assistant</div>
          <div className="chat-body">
            {displayMessages.map((msg, i) => (
              <div key={i} className={`message ${msg.role === "user" ? "user" : "bot"}`}>
                {msg.text}
              </div>
            ))}
            {loading && <p>🤖 Typing...</p>}
            <div ref={chatEndRef}></div>
          </div>
          <div className="chat-input">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about DBU..."
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            />
            <button onClick={sendMessage}>Send</button>
          </div>
        </div>
      )}
    </>
  );
}