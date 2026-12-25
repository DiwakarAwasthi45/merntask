
import {
  Routes,
  Route,
  Navigate,
} from "react-router-dom";



// Pages
import Login from "./pages/Login";
import Register from "./pages/Register";
import Chat from "./pages/Chat";

// Route protection
import ProtectedRoute from "./components/ProtectedRoute";
import PublicRoute from "./components/PublicRoute";

function App() {
  return (
   
        <Routes>

          {/* Public Routes */}
          <Route element={<PublicRoute />}>
            <Route
              path="/login"
              element={<Login />}
            />

            <Route
              path="/register"
              element={<Register />}
            />
          </Route>

          {/* Protected Routes */}
          <Route element={<ProtectedRoute />}>
            <Route
              path="/chat"
              element={<Chat />}
            />
          </Route>

          {/* Default Route */}
          <Route
            path="/"
            element={<Navigate to="/chat" replace />}
          />

          {/* Not Found Route */}
          <Route
            path="*"
            element={<Navigate to="/chat" replace />}
          />

        </Routes>
     
  );
}

export default App;
