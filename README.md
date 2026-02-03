# SolarBangla ☀️🇧🇩

**SolarBangla** is Bangladesh's first cloud-native solar infrastructure platform. It connects homeowners with verified solar installers, provides intelligent serverless energy estimations, and facilitates green financing—all powered by Google Cloud Platform and Firebase.

![Project Status](https://img.shields.io/badge/Status-Prototype-emerald)
![Tech Stack](https://img.shields.io/badge/Stack-React%20|%20Firebase%20|%20Vite-blue)

## 🏗️ Technical Architecture & Technology Stack

This project leverages a modern, serverless architecture to ensure scalability, cost-efficiency, and high availability. Below is a detailed breakdown of every technology used:

### ☁️ Cloud Features Breakdown

This project explicitly uses the following Google Cloud / Firebase features:

#### 1. Serverless Compute (Cloud Functions)
*   **Usage**: The platform uses serverless logic (simulated in `cloudSimulator.ts`) to handle complex solar feasibility calculations.
*   **Why**: Offloads heavy math (irradiance adjustments, financial ROI modeling) from the client-side device to the cloud, ensuring consistent results and protecting proprietary algorithms.

#### 2. NoSQL Cloud Database (Cloud Firestore)
*   **Usage**: Stores all application data including user profiles, vendor listings, and project statuses.
*   **Feature Highlight**: Uses **Sub-collections** (`users/{uid}/solar_estimates`) for efficient data modeling, ensuring that a user's private data scales indefinitely without impacting global query performance.

#### 3. Real-time Synchronization
*   **Usage**: The Admin Panel's "Customer Registry" leverages Firestore's real-time capabilities.
*   **Feature Highlight**: When a user runs a calculation, the data is pushed to Firestore. An Admin watching the dashboard sees this update *instantly* without refreshing the page (via `onSnapshot` listeners), enabling immediate customer support and lead generation.

#### 4. Cloud Identity & Access Management (Firebase Auth)
*   **Usage**: Securely manages user sessions.
*   **Feature Highlight**: Handles complex flows like OAuth (Google Sign-In) and session persistence automatically, securing both the User Panel and Admin Panel with role-based access control (RBAC).

#### 5. Scalable Object Storage (Cloud Storage)
*   **Usage**: Repositories for "Proof of Work" documents and installer profile images.
*   **Feature Highlight**: Allows vendors to upload high-resolution site photos that are served globally via Google's edge caching network.

### 🖥️ Frontend Layer

| Technology | Purpose & Usage |
| :--- | :--- |
| **React 18** | The core UI library. We use **Functional Components** and **Hooks** (`useState`, `useEffect`, `useContext`) exclusively for cleaner, more testable code. The application uses conditional rendering to manage roles (Admin vs. User) within a single SPA (Single Page Application). |
| **TypeScript** | Ensures type safety across the application. Interfaces for `UserProfile`, `SolarCalculatorResults`, and `MarketOffer` are strictly defined in `types.ts` to prevent runtime errors and improve developer velocity. |
| **Vite** | The build tool and development server. Chosen for its lightning-fast Hot Module Replacement (HMR) and optimized production builds using Rollup. |
| **Tailwind CSS** | Utility-first CSS framework. Used for all styling (layout, typography, colors, responsiveness) to ensure a consistent design system without writing custom CSS files. |
| **Lucide React** | A lightweight, consistent icon set. Used for all UI iconography (e.g., `Sun`, `CloudLightning`, `Wallet`) to maintain a clean aesthetic. |
| **Recharts** | Composable charting library. Used in the `SavingsChart` component to visualize financial data (ROI, Savings vs. Investment) in an interactive SVGs format. |

### 🧩 Services & Patterns

-   **Service-Oriented Architecture (SOA)**: Database logic is decoupled from UI components. Files in the `/services` directory (e.g., `user.service.ts`, `auth.service.ts`) handle all data fetching and mutations.
-   **Simulator Pattern**: To allow offline prototyping and easy testing, we use "Simulators" (e.g., `firebaseSimulator.ts`) that mimic complex backend responses, allowing development without always incurring cloud costs.
-   **Security Rules (Concept)**: The Firestore database uses declarative security rules to ensure Users can only read/write their own data, while Admins have global read/write access.

## 🚀 Features

### For Homeowners (User Panel)
-   **Advanced Solar Calculator**:
    -   **Basic Mode**: Estimate system size based on monthly bill and roof area.
    -   **Advanced Mode**: Detailed appliance-level load calculation (Lights, Fans, ACs, etc.).
    -   **Cloud Simulation**: Uses simulated Cloud Functions to calculate recommended kW, ROI, and daily unit generation.
-   **Installer Marketplace**: detailed listings of verified EPCs with ratings, pricing, and "AI Match Score".
-   **Financial Planning**: EMI calculator for green loans and payback period analysis.
-   **Real-time Dashboard**: Simulated IoT data stream showing live generation, active inverters, and CO2 offset.
-   **Weather Integration**: Location-based weather widgets to estimate solar irradiance.

### For Administrators (Admin Panel)
-   **Vendor Management**: Add and manage verified installers, update pricing per watt, and manage service listings.
-   **Customer Registry**: Real-time view of registered users and their calculated solar assessments.
-   **Outlier Detection**: (Simulated) AI-driven flagging of quote outliers to prevent fraud.

## 📂 Project Structure

```bash
solarbangla/
├── components/         # React UI Components
│   ├── AdminPanel.tsx      # Admin Dashboard & Vendor Management
│   ├── UserPanel.tsx       # Main User Interface
│   ├── SolarCalculator.tsx # Core Estimation Logic
│   └── ...                 # Widgets (Weather, Charts, Marketplace)
├── services/           # Business Logic & API Wrappers
│   ├── firebase/           # Direct Firestore interactions
│   ├── cloudSimulator.ts   # Simulates Cloud Functions (Calc logic)
│   └── ...                 # Weather, Map, and Auth services
├── config/             # Configuration (Firebase keys)
└── types.ts            # TypeScript Interfaces
```

## ⚡ Getting Started

### Prerequisites
-   Node.js (v18 or higher)
-   npm or yarn

### Installation

1.  **Clone the repository**
    ```bash
    git clone https://github.com/your-username/solarbangla.git
    cd solarbangla
    ```

2.  **Install Dependencies**
    ```bash
    npm install
    ```

3.  **Environment Setup**
    -   Ensure `config/firebase.config.ts` is configured with your Firebase project credentials.

4.  **Run Development Server**
    ```bash
    npm run dev
    ```
    The app will typically launch at `http://localhost:5173`.

## 🔐 Accounts

-   **User Role**: Sign up with any email/password or use the Google Login simulation.
-   **Admin Role**:
    -   **Email**: `admin@solarbangla.com`
    -   **Password**: *[Check `firebaseSimulator.ts` or Auth configurations]*

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.
