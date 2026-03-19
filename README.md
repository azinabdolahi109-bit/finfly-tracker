# ✈️ FinFly Tracker

A premium, highly interactive flight radar application specifically focused on visualizing real-time air traffic over **Finland**, built entirely with modern web technologies: HTML, native CSS (glassmorphism UI), and Vanilla JS powered by Vite!

![FinFly Tracker Live Dashboard](./screenshot.png)

## 🌟 Key Features

* **🌍 Live Finland Airspace Vectoring**: Connects seamlessly to the **OpenSky Network API** to monitor any aircraft traveling near or within Finnish airspace, updating altitudes, velocities, and true headings instantly every 30 seconds.
* **🌗 Simultaneous Day/Night Map Cycle**: Utilizing `Leaflet.Terminator`, watch a mathematically accurate shadow boundary of the Earth's twilight cast dynamically onto your map.
* **☁️ Real-time Weather & Clouds Radar**: A togglable UI switch pulls live precipitation and cloud data streams directly from the free **RainViewer API**. Instantly see what turbulent skies the planes are soaring through!
* **📸 Live Airplane Spotting Photos**: Need a face to a flight? Clicking on any active plane references the **Planespotters.net Public API** using its hidden unique `ICAO24` transponder hexcode to show you high-quality photographs of the *exact* aircraft inside a sleek flight report. 
* **📖 Dynamic Aviation History Engine**: Enjoy randomly generated trivia snippets recounting famous pilots, fuel stats, aerospace logic, and flight history placed right next to your queried aircraft view.
* **📊 Dual-Glassmorphism Dashboard Environment**: Encased in stylish frosted-glass elements (`#06b6d4` cyan and `#2dd4bf` emerald tech themes). Your left dash controls live fleets; your right dash analyzes global analytics (averaging height, speed, and top origin-countries)!

## 🛠️ Built With

* Vite framework
* Leaflet JS (Interactive Mapping) & CartoDB Voyager Basemaps
* 100% Custom CSS and Vanilla Javascript

## 🚀 Getting Started

To launch your own instance of the Suomi aviation skies:

1. Clone this repository locally:
   ```bash
   git clone https://github.com/azinabdollahi109-bit/finfly-tracker.git
   cd finfly-tracker
   ```
2. Install the necessary node dependencies (Vite & Leaflet modules):
   ```bash
   npm install
   ```
3. Boot the lightning-fast development cycle:
   ```bash
   npm run dev
   ```
4. Access `http://localhost:5173/` from your browser of choice.

## 📡 Supported External Open APIs

This open-dash project graciously aggregates several open endpoints:
- **[OpenSky Network](https://opensky-network.org/)**: Baseline flight metric broadcasting
- **[Planespotters API](https://api.planespotters.net/)**: Image catalog referencing via hexadecimal mapping
- **[RainViewer Weather Mapping](https://api.rainviewer.com/)**: Fast overlay global tile serving
