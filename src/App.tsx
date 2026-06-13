import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { TrackerProvider } from './context/TrackerContext';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Activities } from './pages/Activities';
import { Fitness } from './pages/Fitness';
import { Analytics } from './pages/Analytics';
import { Journal } from './pages/Journal';

function App() {
  return (
    <TrackerProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/activities" element={<Activities />} />
            <Route path="/fitness" element={<Fitness />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/journal" element={<Journal />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </TrackerProvider>
  );
}

export default App;
