# RouteSphere Logistics Orchestrator

**Realtime multimodal routing that balances cost, speed, and emissions across road, rail, sea, and air.**


RouteSphere turns live carrier signals into a single control room for planners. The React dashboard streams optimized segments from the Flask backend, overlays them on Google Maps, and lets users compare fastest, cheapest, greenest, or balanced journeys in under a second. Supporting pages (About, Contact, Help) provide context for operations, integration, and troubleshooting.

## Contents

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Running The Realtime Stack](#running-the-realtime-stack)
4. [Dashboard Usage](#dashboard-usage)
5. [Pages & Navigation](#pages--navigation)
6. [Available Scripts](#available-scripts)
7. [Troubleshooting](#troubleshooting)
8. [Learn More](#learn-more)

## Overview

- **Mission**: Give logistics teams a live recommendation engine that fuses multimodal carrier data, package dimensions, and sustainability targets.
- **Frontend**: React SPA with auto-refreshing route cards, Google Maps visualization, and informational pages.
- **Backend**: Flask service that orchestrates road/rail/sea/air Python models and rescales segments based on package volume + weight.
- **Route profiles**: Fastest, Cheapest, Emissionless, and Balanced scoring modes.

## Architecture

| Layer                       | Description                                                                                                                                |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| React client (`src/`)       | Frontpage hero, Dashboard, About/Contact/Help pages, Google Maps visualization, auto-refresh logic.                                        |
| Flask API (`server/app.py`) | Exposes `/health` and `/get-routes`, composes results from the four transport models, and returns diagnostics.                             |
| Mode engines                | `Roadways/roadway.py`, `RailRoute/rail_route.py`, `SeaRoute/sea_routes.py`, `airways/airport.py` each call Google Maps APIs for live data. |
| Data assets                 | `airways/airports.csv`, route JSON prototypes, and aggregator utilities.                                                                   |

All Python modules require valid Google Maps keys with **Geocoding, Directions, Distance Matrix, and Places** APIs enabled.

## Running The Realtime Stack

1. **Install backend dependencies**
   ```bash
   python -m venv .venv
   .venv\Scripts\activate
   pip install -r server/requirements.txt
   ```
2. **Configure secrets**
   - Create a Google Cloud API key with Geocoding, Directions, Distance Matrix, and Places APIs enabled.
   - Update the key references inside `Roadways/roadway.py`, `SeaRoute/sea_routes.py`, `airways/airport.py`, and `src/components/MapComponent.js` (or load via environment variables).
3. **Start the Flask optimizer**
   ```bash
   python server/app.py
   ```
   - Runs on `http://localhost:5000` by default.
   - Exposes `/health` (warm-up), `/get-routes` (main optimizer).
   - Set `REACT_APP_API_BASE_URL` if the client should target a different address.
4. **Install and run the React client**
   ```bash
   npm install
   npm start
   ```
5. **Use the dashboard**
   - Fill in origin, destination, and package dimensions.
   - Choose a preference pill or let the summary cards guide you.
   - Toggle auto-refresh for 60-second polling.
   - Visualize segments on the Google Map overlay.

## Dashboard Usage

- **Shipment form**: Captures corridor + parcel data, feeds the optimizer, and toggles auto-refresh.
- **Preference cards**: Show live cost/duration/emission summaries per scoring profile.
- **Summary panel**: Totals distance, spend, emissions, and segment count for the selected set.
- **Segment list**: Details each leg (mode, from, to, distance, cost, emissions, originating model).
- **Diagnostics**: Displays any modes that failed (e.g., API quota issues) so operators can react.

## Pages & Navigation

| Route        | Purpose                                                                      |
| ------------ | ---------------------------------------------------------------------------- |
| `/`          | Atmospheric hero introducing the planner, stats, and key feature highlights. |
| `/dashboard` | Live optimizer workspace with auto-refresh routes and map view.              |
| `/about`     | Mission, operating model, and milestones of RouteSphere.                     |
| `/contact`   | Support channels, SLA metrics, integration checklist.                        |
| `/help`      | Quick-start steps, realtime tips, and FAQ entries.                           |

## Available Scripts

- `npm start` — Run the React app in development mode at [http://localhost:3000](http://localhost:3000).
- `npm test` — Launch the CRA test runner.
- `npm run build` — Create a production build in `build/`.
- `npm run eject` — Copy configuration files out of Create React App (one-way operation).

## Troubleshooting

- **"Route optimizer unavailable"**: The backend log will note which transport model failed. Common causes include expired Google Maps keys or disabled APIs.
- **502 from `/get-routes`**: All mode engines returned empty results. Verify API credentials and check rate limits.
- **Map not rendering**: Ensure the Maps JavaScript API key is configured inside `MapComponent`.
- **High latency**: Disable auto-refresh or trim route segments to reduce successive API calls.

## Learn More

- [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started)
- [React documentation](https://reactjs.org/)
- [Google Maps Platform quick start](https://developers.google.com/maps/gmp-get-started)

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page will reload when you make changes.\
You may also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can't go back!**

If you aren't satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you're on your own.

You don't have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn't feel obligated to use this feature. However we understand that this tool wouldn't be useful if you couldn't customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)
