# IPL Smart Venue AI Manager

A responsive, real-time web simulation designed to drastically improve the physical event experience at large-scale sporting venues (specifically tailored for IPL cricket at Wankhede Stadium). 

This project was built as a solution to common stadium bottlenecks: dangerous crowd surges, massive wait times during innings breaks, and disjointed communication between venue staff. 

![Project Overview](https://img.shields.io/badge/Status-Prototype-success) ![Tech Stack](https://img.shields.io/badge/Tech-Vanilla_JS_%7C_CSS_%7C_HTML-blue) ![License](https://img.shields.io/badge/License-MIT-green)

---

## 📸 Dashboard Previews

| **👤 Fan View** | **🛡️ Staff View** | **📊 Manager View** |
|:---:|:---:|:---:|
| ![Fan View](Image-1.png) | ![Staff View](Image-2.png) | ![Manager View](Image-3.png) |

---

## 🎯 The Problem
Attendees at large-scale sporting venues suffer from poor physical event experiences due to:
- **Crowd Movement:** Dangerous bottlenecks at specific gates while others remain empty.
- **Waiting Times:** Fans missing 15+ minutes of the match waiting in queues for water, food, or restrooms.
- **Coordination:** Venue managers reacting to emergencies *after* they happen, and vendors running out of stock during sudden rushes.

## 💡 The Solution
The **Smart Venue AI Manager** acts as a single, unified "digital nervous system" for the stadium. By connecting all stakeholders into a single real-time platform, the system uses AI to predict surges and route fans *before* bottlenecks occur.

### 🎭 Role-Based Dashboard
The simulation features four synchronized views that operate off the same real-time match data:

1. **👤 Fan View**
   - Live ball-by-ball scorecard.
   - Interactive stadium map showing live zone density (Green to Red).
   - In-seat food and beverage ordering to bypass physical queues.
   - Live wait-time tracking for all specific stalls and restrooms.

2. **🍔 Vendor Staff View**
   - Live incoming order queue from fans in their seats.
   - **AI Demand Forecast:** Progress bars showing predicted demand for specific items over the next 15 minutes.
   - Real-time inventory tracking.

3. **🛡️ Ground Staff & Security View**
   - Automated "Critical Congestion" alerts for specific concourses.
   - Operational task board.
   - One-click emergency dispatch controls (Medical, Security, Evacuation).

4. **📊 Venue Manager View**
   - Live crowd heatmap canvas.
   - Real-time stadium KPIs (Total fans, average wait time, F&B revenue).
   - **AI Recommendations Panel:** Natural language advice triggered by match events (e.g., *"NW Concourse critical. Deploy 2 stewards to manage flow."*).
   - Target broadcast messaging to specific stadium stands.

---

## ⚡ The "Magic" Feature: Event-Driven Surges
This prototype includes a real-time cricket simulation engine. 

Click the **"⚡ Innings Break"** button in the simulation controls to trigger a venue-wide cascade:
1. Concourse density instantly spikes on the map.
2. Stall wait times skyrocket and turn red.
3. The AI pushes critical congestion alerts to the Staff view.
4. The Manager receives AI recommendations on which gates to open.
5. Vendors see a massive 100% spike in their demand forecast bars.

---

## 🛠️ Tech Stack
This project was built with a strict **100% Free** constraint. It requires no Node modules, no build steps, and no paid APIs.

- **Frontend:** Vanilla HTML5, CSS3, JavaScript.
- **Design:** Custom dark IPL-themed UI, CSS variables, Google Fonts (`Inter`, `JetBrains Mono`).
- **Mapping:** Custom HTML5 Canvas rendering (No paid Mapbox/Google Maps APIs).
- **Deployment:** Dockerized with Nginx for Google Cloud Run.

---

## 🚀 Running Locally

Because it uses pure vanilla web technologies, you don't even need a package manager to run it!

1. Clone the repository.
2. Open your terminal in the project directory.
3. Start a local static server. For example, using Python or Node:
   ```bash
   # Using Python
   python -m http.server 7890
   
   # Or using Node/npx
   npx serve -l 7890 .
   ```
4. Open `http://localhost:7890` in your browser.

---

## ☁️ Deploying to Google Cloud Run

This repository includes a `Dockerfile` pre-configured to serve the static files via lightweight Nginx.

**To deploy automatically via GitHub:**
1. Push this code to a GitHub repository.
2. Go to the [Google Cloud Console -> Cloud Run](https://console.cloud.google.com/run).
3. Click **Create Service**.
4. Select **"Continuously deploy new revisions from a source repository"**.
5. Connect your GitHub account and select this repository.
6. Under Build Configuration, select **Dockerfile**.
7. Under Authentication, select **"Allow unauthenticated invocations"**.
8. Click **Create**. Google Cloud will automatically build and host your simulation!
