import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Thermometer, Radio, LogOut, User } from 'lucide-react';
import { auth } from './firebase';
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';
import { getDatabase, ref, onValue } from "firebase/database";
import { db } from "./firebase";

const LoRaDashboard = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Données capteurs : uniquement température
  const [sensorData, setSensorData] = useState({
    lora1: { temperature: 0, lastUpdate: new Date() },
    lora2: { temperature: 0, lastUpdate: new Date() }
  });

  const [historyData, setHistoryData] = useState([]);

  // Vérifier login automatique
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setIsAuthenticated(true);
        setEmail(user.email);
      } else {
        setIsAuthenticated(false);
      }
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    if (!email || !password) {
      setError('Veuillez remplir tous les champs');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await signInWithEmailAndPassword(auth, email, password);
      setIsAuthenticated(true);
    } catch (err) {
      setError('Email ou mot de passe incorrect');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setIsAuthenticated(false);
    setEmail('');
    setPassword('');
  };

  // Récup Firebase temps réel
  useEffect(() => {
  if (!isAuthenticated) return;

  const addToHistory = (temp1, temp2) => {
    const time = new Date().toLocaleTimeString();
    setHistoryData(prev => [...prev.slice(-19), { time, temp1, temp2 }]);
  };

  // LoRa 1
  const lora1Ref = ref(db, "LoRa/Device1");
  onValue(lora1Ref, (snapshot) => {
    const data = snapshot.val();
    if (!data) return;
    setSensorData(prev => {
      const updated = { ...prev, lora1: { temperature: data.temperature, lastUpdate: new Date() } };
      addToHistory(updated.lora1.temperature, updated.lora2.temperature);
      return updated;
    });
  });

  // LoRa 2
  const lora2Ref = ref(db, "LoRa/Device2");
  onValue(lora2Ref, (snapshot) => {
    const data = snapshot.val();
    if (!data) return;
    setSensorData(prev => {
      const updated = { ...prev, lora2: { temperature: data.temperature, lastUpdate: new Date() } };
      addToHistory(updated.lora1.temperature, updated.lora2.temperature);
      return updated;
    });
  });

}, [isAuthenticated]);


  // Page Login
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-700 to-cyan-600 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
          <div className="text-center mb-8">
            <Radio className="w-16 h-16 text-blue-600 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-gray-800 mb-2">LoRa Monitoring</h1>
            <p className="text-gray-600">Surveillance via thermistance</p>
          </div>

          {error && <div className="bg-red-50 text-red-700 px-4 py-3 rounded-lg">{error}</div>}

          <div className="space-y-4 mt-4">
            <input
              type="email"
              placeholder="Email"
              className="w-full px-4 py-3 border rounded-lg"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <input
              type="password"
              placeholder="Mot de passe"
              className="w-full px-4 py-3 border rounded-lg"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
            />

            <button onClick={handleLogin} className="w-full bg-blue-600 text-white py-3 rounded-lg">
              {loading ? 'Connexion...' : 'Se connecter'}
            </button>
          </div>

          <p className="text-center text-xs text-gray-600 mt-4">
            test@test.com / test123456
          </p>
        </div>
      </div>
    );
  }

  // Dashboard
  return (
    <div className="min-h-screen bg-gray-50">

      <header className="bg-white shadow-sm p-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <Radio className="w-8 h-8 text-blue-600" />
          <h1 className="text-xl font-bold">LoRa Monitoring System</h1>
        </div>

        <div className="flex items-center gap-4">
          <User className="w-5 h-5" />
          <span>{email}</span>
          <button onClick={handleLogout} className="px-3 py-2 text-red-600 border rounded-lg">
            <LogOut className="inline-block w-4 h-4 mr-1" /> Déconnexion
          </button>
        </div>
      </header>

      <main className="p-6 max-w-7xl mx-auto space-y-6">

        {/* LoRa Cards */}
        <div className="grid md:grid-cols-2 gap-6">
          
          {/* Module 1 */}
          <div className="bg-white p-6 rounded-xl shadow border-l-4 border-blue-500">
            <h2 className="font-bold mb-3">LoRa Module 1</h2>
            <div className="text-3xl text-orange-600 font-bold flex items-center gap-2">
              <Thermometer /> {sensorData.lora1.temperature.toFixed(1)} °C
            </div>
            <p className="text-xs text-gray-500">
              Dernière mise à jour : {sensorData.lora1.lastUpdate.toLocaleTimeString()}
            </p>
          </div>

          {/* Module 2 */}
          <div className="bg-white p-6 rounded-xl shadow border-l-4 border-purple-500">
            <h2 className="font-bold mb-3">LoRa Module 2</h2>
            <div className="text-3xl text-red-600 font-bold flex items-center gap-2">
              <Thermometer /> {sensorData.lora2.temperature.toFixed(1)} °C
            </div>
            <p className="text-xs text-gray-500">
              Dernière mise à jour : {sensorData.lora2.lastUpdate.toLocaleTimeString()}
            </p>
          </div>
        </div>

        {/* Graph */}
        <div className="bg-white p-6 rounded-xl shadow">
          <h3 className="font-bold mb-4">Évolution des températures</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={historyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis domain={[10, 50]} />
              <Tooltip />
              <Legend />
              <Line dataKey="temp1" name="LoRa 1" stroke="#f97316" strokeWidth={2} />
              <Line dataKey="temp2" name="LoRa 2" stroke="#ef4444" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

      </main>
    </div>
  );
};

export default LoRaDashboard;
