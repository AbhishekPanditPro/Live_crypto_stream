# Streaming Service and Executing the code (Abhishek Pandit)
## 📌 Overview  
This project implements a real-time cryptocurrency price tracker with a streaming service.  
It retrieves live prices of cryptocurrencies and displays them dynamically on the frontend.  

Key features include:  
- Continuous price streaming from backend to frontend  
- Ability for users to add or remove tickers from a watch list  
- Robust error handling for invalid inputs, unfound tickers, and connection failures  

---

## 🛠️ Tech Stack  
- **TypeScript** – Used throughout the project (backend & frontend)  
- **ConnectRPC** – Enables communication between frontend and backend  
- **Next.js** – Frontend framework for UI and real-time updates  
- **Node.js (Fastify)** – Backend server framework  
- **Playwright** – Web scraping tool for fetching live cryptocurrency prices  

---

## ⚙️ High-Level Implementation  

![Implementatation](implementation.jpg) 

### 🔗 ConnectRPC  
- Provides the **PriceService RPC** interface.  
- Client sends a `StreamPricesRequest` with ticker symbols.  
- Backend streams continuous `StreamPricesResponse` messages in real-time until the connection closes.  

### 💻 Frontend (Next.js)  
- Allows users to **add/remove tickers** from a dynamic watch list.  
- Establishes a persistent data stream with the backend.  
- Updates state on price changes, re-rendering the UI seamlessly.  
- Handles errors (invalid tickers, connection failures).  

### 🖥️ Backend (Node.js with Fastify)  
- Serves as the **data provider** for real-time prices.  
- Uses Playwright to scrape live cryptocurrency data.  
- Streams updated prices every 10 seconds to connected clients.  
- Supports CORS for frontend communication.  
- Gracefully shuts down the Playwright browser on server stop.  

### 🌐 Backend (Playwright)  
- Scrapes real-time cryptocurrency prices from **TradingView**.  
- Runs a **persistent browser instance** for efficiency.  
- Fetches ticker prices via dedicated pages and extracts values.  
- Implements error handling for unfound tickers and network issues.  

---

## 🚧 Things Not Considered (Future Improvements)  
- Currently limited to **Chromium browser** (Firefox/Safari not supported).  
- Requires Chromium installation (might auto-install if missing but not guranteed).  
- Could extend to multiple browser engines for broader compatibility.  

---

## 🚀 Running Project  

### Prerequisites  
- Node.js (>= 18)  
- Chromium installed (Playwright might handle setup if not present)  

### Installation  
```bash
# Clone repository
git clone https://github.com/ppluto-interviews/fullstack-coding-assessment-1--abhishekpanditpro.git
cd fullstack-coding-assessment-1--abhishekpanditpro
```


### Running the assessment project
```bash
./run.sh
```


## 📂 Project Structure  
```
├── backend/
├── frontend/
├── proto/ 
│ └── connectrpc/price/v1 
├── .envrc 
├── .gitignore 
├── README.md 
├── buf.gen.yaml 
├── buf.yaml 
├── client.ts 
├── demo.gif 
├── flake.lock 
├── flake.nix 
├── note.txt 
├── package.json 
├── pnpm-lock.yaml 
├── pnpm-workspace.yaml 
├── run.sh 
└── tsconfig.json 
```

---


