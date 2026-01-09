# OpenHelpMap — Capstone (Group 54)

A volunteer-donor coordination platform connecting people who need help with those who can provide it via an interactive map.


## Getting Started

### 1. Clone the Repository
    git clone https://github.com/Spacebarium/artifact-simulator.git
    cd OpenHelpMap

### 2. Install Dependencies
    npm install

### 3. Run the Development Server
    npm run dev

the app should now be running on your localhost


## Tech Stack

* **Frontend**: React (Vite) + TypeScript
* **Styling**: CSS Modules (Standard CSS scoped to components)
* **Database & Auth**: Supabase
* **Maps**: Leaflet + React-Leaflet
* **Icons**: Lucide React


## Project Structure

| Folder | Purpose | Example |
| :--- | :--- | :--- |
| **`assets/`** | Static images and global files | `logo.png`, `map-marker.svg` |
| **`components/`** | Reusable UI elements (No business logic) | `Button`, `Navbar`, `TaskCard` |
| **`contexts/`** | Global state providers | `AuthContext` (User session), `ToastContext` |
| **`hooks/`** | Reusable logic & data fetching | `useAuth`, `useGetRequests`, `useGeoLocation` |
| **`pages/`** | Full application screens (Routes) | `Login`, `Map`, `Dashboard` |
| **`services/`** | External API configuration (No React UI) | `supabaseClient.ts` |
| **`styles/`** | Global design system | `index.css` (Variables), `reset.css` |
| **`types/`** | TypeScript interfaces | `database.types.ts` |


## Important Workflow Rules

**1. Branching Strategy**
* please **never** push directly to main; it is protected
* create a new branch for every task like:
        
        git checkout -b feat/login-page (For new features)

**2. CSS Guidelines**
* no global css
* use css modules for everything
* name your files `styles.modules.css` inside the component folder
* use variables from `src/styles/index.css` for colours (well they don't exist yet)

**3. Committing**
* write clear commit messages kthx


## Environment Variables

you will need a `.env` file in the root directory to connect to Supabase

on god **do not** commit your `.env` file to GitHub