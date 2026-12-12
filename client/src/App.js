import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import ServerScreen from './components/ServerScreen';
import ClientApp from './components/ClientApp';
import LandingPage from './components/LandingPage';
import './App.css';

function App() {
  const [userId] = useState(() => localStorage.getItem('userId') || uuidv4());
  const [userRole, setUserRoleState] = useState(() => {
    // Se l'URL contiene ?role=..., ha priorità (es. QR dal telefono)
    const params = new URLSearchParams(window.location.search);
    const role = params.get('role');
    if (role === 'client' || role === 'server') return role;
    // Altrimenti ricorda l'ultimo ruolo scelto su questo dispositivo
    return localStorage.getItem('userRole') || null;
  });

  const setUserRole = (role) => {
    // Salva il ruolo scelto esplicitamente (non quello da URL)
    const params = new URLSearchParams(window.location.search);
    if (!params.get('role')) {
      localStorage.setItem('userRole', role);
    }
    setUserRoleState(role);
  };

  useEffect(() => {
    localStorage.setItem('userId', userId);
  }, [userId]);

  return (
    <Router>
      <Routes>
        <Route 
          path="/" 
          element={
            userRole ? (
              userRole === 'server' ? (
                <ServerScreen
                  userId={userId}
                  onExit={() => {
                    localStorage.removeItem('userRole');
                    setUserRoleState(null);
                  }}
                />
              ) : (
                <ClientApp userId={userId} onConnect={() => {}} />
              )
            ) : (
              <LandingPage onSelectRole={setUserRole} />
            )
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
