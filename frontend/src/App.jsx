import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ClerkProvider, SignedIn, SignedOut, RedirectToSignIn, SignIn, SignUp } from "@clerk/clerk-react";
import LandingPage from './components/LandingPage';
import Analyzer from './components/Analyzer';
import Dashboard from './pages/Dashboard';

// Get Key from Env
const clerkPubKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

if (!clerkPubKey) {
  throw new Error("Missing Publishable Key")
}

function App() {
  return (
    <ClerkProvider publishableKey={clerkPubKey}>
      <Router>
        <div className="relative min-h-screen font-sans text-white bg-slate-950">
          <Routes>
            {/* Public Route */}
            <Route path="/" element={<LandingPage />} />

            {/* Auth Routes */}
            <Route path="/sign-in/*" element={<div className="flex items-center justify-center h-screen"><SignIn routing="path" path="/sign-in" /></div>} />
            <Route path="/sign-up/*" element={<div className="flex items-center justify-center h-screen"><SignUp routing="path" path="/sign-up" /></div>} />

            {/* Protected Routes */}
            <Route
              path="/app"
              element={
                <>
                  <SignedIn>
                    <Analyzer />
                  </SignedIn>
                  <SignedOut>
                    <RedirectToSignIn />
                  </SignedOut>
                </>
              }
            />
            <Route
              path="/dashboard"
              element={
                <>
                  <SignedIn>
                    <Dashboard />
                  </SignedIn>
                  <SignedOut>
                    <RedirectToSignIn />
                  </SignedOut>
                </>
              }
            />
          </Routes>
        </div>
      </Router>
    </ClerkProvider>
  );
}

export default App;
