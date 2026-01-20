// routes/logs.route.js

import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

router.get("/", (req, res) => {
  const password = "Asdf@1234"; // CHANGE THIS TO A STRONG PASSWORD!

  if (req.query.pass !== password) {
    return res.status(401).send("Unauthorized: Add ?pass=yourpassword to the URL");
  }

  const logPath = path.join(__dirname, "..", "app.log");

  res.setHeader("Content-Type", "text/html");
  res.write(`
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <title>Live Logs</title>
  <style>
    body, html { 
      margin:0; padding:0; height:100%; background:#000; color:#0f0; 
      font-family:'Courier New', Courier, monospace; overflow:hidden; 
    }

    /* Hide scrollbars everywhere */
    ::-webkit-scrollbar { display: none; }
    #log-container { 
      scrollbar-width: none; -ms-overflow-style: none;
    }
    #log-container::-webkit-scrollbar { display: none; }

    #log-container { 
      height:100vh; 
      padding:70px 15px 130px 15px; 
      box-sizing:border-box; 
      overflow-y:auto; 
      white-space:pre-wrap; 
      word-wrap:break-word; 
      line-height:1.5;
      font-size:14px;
    }

    h1 { 
      position:fixed; 
      top:0; left:0; right:0; 
      background:rgba(0,0,0,0.95); 
      margin:0; 
      padding:12px 10px; 
      text-align:center; 
      border-bottom:2px solid #0f0; 
      z-index:100; 
      backdrop-filter:blur(5px); 
      font-size:18px;
    }

    #refresh-info { 
      position:fixed; 
      bottom:15px; 
      left:50%; 
      transform:translateX(-50%); 
      background:rgba(0,255,0,0.15); 
      color:#0f0; 
      padding:10px 18px; 
      border-radius:30px; 
      font-size:13px; 
      z-index:100; 
      border:1px solid #0f0;
      display:flex; 
      align-items:center; 
      gap:15px;
      flex-wrap:wrap;
      justify-content:center;
      max-width:90%;
    }

    #auto-scroll-toggle {
      background:rgba(0,255,0,0.2);
      border:1px solid #0f0;
      color:#0f0;
      padding:8px 16px;
      border-radius:20px;
      cursor:pointer;
      font-size:13px;
      transition:all 0.3s;
      min-width:120px;
      text-align:center;
    }

    #auto-scroll-toggle:hover { background:rgba(0,255,0,0.4); }
    #auto-scroll-toggle.off {
      background:rgba(100,0,0,0.3);
      border-color:#500;
      color:#900;
    }

    /* Mobile Responsiveness */
    @media (max-width: 768px) {
      #log-container {
        font-size:12px;
        padding:65px 12px 130px 12px;
        line-height:1.6;
      }
      h1 {
        font-size:16px;
        padding:10px 8px;
      }
      #refresh-info {
        padding:8px 14px;
        font-size:12px;
        gap:12px;
        bottom:10px;
      }
      #auto-scroll-toggle {
        padding:7px 14px;
        font-size:12px;
        min-width:110px;
      }
    }

    @media (max-width: 480px) {
      #log-container {
        font-size:10px;
        padding:60px 10px 120px 10px;
      }
      h1 {
        font-size:15px;
        padding:8px 6px;
      }
      #refresh-info {
        flex-direction:column;
        gap:8px;
        padding:10px;
        font-size:11px;
      }
      #auto-scroll-toggle {
        width:100%;
        max-width:200px;
      }
    }
  </style>
</head>
<body>
  <h1>🔴 LIVE LOGS</h1>
  <div id="log-container">Loading logs...</div>

  <div id="refresh-info">
    <span>New logs appear automatically</span>
    <button id="auto-scroll-toggle">Auto-scroll: ON</button>
  </div>

  <script>
    const container = document.getElementById('log-container');
    const toggleBtn = document.getElementById('auto-scroll-toggle');
    const password = "${password}";
    let autoScrollEnabled = true;

    function scrollToBottom() {
      if (autoScrollEnabled) {
        container.scrollTop = container.scrollHeight;
      }
    }

    function toggleAutoScroll() {
      autoScrollEnabled = !autoScrollEnabled;
      if (autoScrollEnabled) {
        toggleBtn.textContent = "Auto-scroll: ON";
        toggleBtn.classList.remove("off");
        scrollToBottom();
      } else {
        toggleBtn.textContent = "Auto-scroll: OFF";
        toggleBtn.classList.add("off");
      }
    }

    toggleBtn.addEventListener('click', toggleAutoScroll);

    function loadLogs() {
      fetch(\`/logs/data?pass=\${password}\`)
        .then(r => r.text())
        .then(text => {
          container.textContent = text || "No logs yet...";
          scrollToBottom();
        })
        .catch(err => {
          container.textContent += "\\n[ERROR loading logs: " + err.message + "]";
          scrollToBottom();
        });
    }

    loadLogs();
    setInterval(loadLogs, 2000);

    window.addEventListener('resize', scrollToBottom);
  </script>
</body>
</html>
  `);

  if (!fs.existsSync(logPath)) {
    res.write(`
      <script>
        document.getElementById('log-container').textContent = "Log file not created yet.\\nWaiting for first console.log to appear...";
        document.getElementById('log-container').scrollTop = document.getElementById('log-container').scrollHeight;
      </script>
    `);
    res.end();
    return;
  }

  const stream = fs.createReadStream(logPath, { encoding: "utf8" });

  stream.on("data", (chunk) => {
    const escaped = chunk
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

    res.write(`
      <script>
        const c = document.getElementById('log-container');
        c.textContent += "${escaped}";
        if (autoScrollEnabled) c.scrollTop = c.scrollHeight;
      </script>
    `);
  });

  stream.on("end", () => {
    res.write(`
      <script>
        if (autoScrollEnabled) document.getElementById('log-container').scrollTop = document.getElementById('log-container').scrollHeight;
      </script>
    `);
    res.end();
  });

  stream.on("error", (err) => {
    res.write(`<script>
      document.getElementById('log-container').textContent += "\\n[ERROR reading file: ${err.message}]";
    </script>`);
    res.end();
  });
});

// Raw logs endpoint
router.get("/data", (req, res) => {
  const password = "Asdf@1234";
  if (req.query.pass !== password) {
    return res.status(401).send("Unauthorized");
  }

  const logPath = path.join(__dirname, "..", "app.log");
  res.setHeader("Content-Type", "text/plain");

  if (!fs.existsSync(logPath)) {
    return res.send("No logs yet. Server is running, waiting for activity...");
  }

  fs.createReadStream(logPath, { encoding: "utf8" }).pipe(res);
});

export default router;