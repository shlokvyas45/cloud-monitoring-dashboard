
import { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  Cpu,
  MemoryStick,
  HardDrive,
  Activity,
  RefreshCw,
} from "lucide-react";
import "./App.css";

const API = "http://127.0.0.1:8000";

interface Metrics {
  timestamp: string;
  cpu: { usage_percent: number };
  memory: {
    total_gb: number;
    used_gb: number;
    usage_percent: number;
  };
  disk: {
    total_gb: number;
    used_gb: number;
    usage_percent: number;
  };
}

interface HistoryItem {
  timestamp: string;
  cpu: number;
  memory: number;
  disk: number;
}

function App() {
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchMetrics = async () => {
    try {
      const [currentResponse, historyResponse] = await Promise.all([
        fetch(`${API}/metrics`),
        fetch(`${API}/metrics/history?limit=30`),
      ]);

      if (!currentResponse.ok || !historyResponse.ok) {
        throw new Error("Unable to fetch monitoring data");
      }

      const currentData = await currentResponse.json();
      const historyData = await historyResponse.json();

      setMetrics(currentData);
      setHistory(historyData);
      setError("");
    } catch {
      setError("Cannot connect to backend. Check Docker containers.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMetrics();

    const interval = setInterval(fetchMetrics, 5000);

    return () => clearInterval(interval);
  }, []);

  const chartData = history.map((item) => ({
    time: new Date(item.timestamp).toLocaleTimeString(),
    CPU: item.cpu,
    Memory: item.memory,
    Disk: item.disk,
  }));

  const cards = metrics
    ? [
        {
          title: "CPU Usage",
          value: metrics.cpu.usage_percent,
          icon: Cpu,
          color: "#38bdf8",
        },
        {
          title: "Memory Usage",
          value: metrics.memory.usage_percent,
          icon: MemoryStick,
          color: "#a78bfa",
        },
        {
          title: "Disk Usage",
          value: metrics.disk.usage_percent,
          icon: HardDrive,
          color: "#34d399",
        },
      ]
    : [];

  if (loading) {
    return <div className="loading">Loading monitoring dashboard...</div>;
  }

  return (
    <div className="dashboard">
      <header className="topbar">
        <div className="brand">
          <Activity size={28} />
          <div>
            <h1>CloudMonitor</h1>
            <p>Infrastructure Monitoring Dashboard</p>
          </div>
        </div>

        <button className="refresh-button" onClick={fetchMetrics}>
          <RefreshCw size={16} />
          Refresh
        </button>
      </header>

      <main>
        <section className="welcome">
          <div>
            <h2>System Overview</h2>
            <p>Monitor your system performance in real time.</p>
          </div>
          <span className="live-status">
            <span className="live-dot"></span>
            LIVE MONITORING
          </span>
        </section>

        {error && <div className="error">{error}</div>}

        <section className="metrics-grid">
          {cards.map((card) => {
            const Icon = card.icon;

            return (
              <div className="metric-card" key={card.title}>
                <div className="metric-heading">
                  <span>{card.title}</span>
                  <Icon color={card.color} size={23} />
                </div>

                <h3>{card.value.toFixed(1)}%</h3>

                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${card.value}%`,
                      background: card.color,
                    }}
                  />
                </div>

                <p>Current utilization</p>
              </div>
            );
          })}
        </section>

        <section className="details-grid">
          <div className="detail-card">
            <h3>Memory Details</h3>
            <p>Total Memory: {metrics?.memory.total_gb} GB</p>
            <p>Used Memory: {metrics?.memory.used_gb} GB</p>
          </div>

          <div className="detail-card">
            <h3>Disk Details</h3>
            <p>Total Disk: {metrics?.disk.total_gb} GB</p>
            <p>Used Disk: {metrics?.disk.used_gb} GB</p>
          </div>
        </section>

        <section className="chart-section">
          <div className="section-heading">
            <h2>Performance History</h2>
            <span>Last 30 records</span>
          </div>

          <div className="chart-card">
            <h3>CPU Usage (%)</h3>
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="time" stroke="#94a3b8" />
                <YAxis domain={[0, 100]} stroke="#94a3b8" />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="CPU"
                  stroke="#38bdf8"
                  strokeWidth={3}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="chart-card">
            <h3>Memory Usage (%)</h3>
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="time" stroke="#94a3b8" />
                <YAxis domain={[0, 100]} stroke="#94a3b8" />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="Memory"
                  stroke="#a78bfa"
                  strokeWidth={3}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="chart-card">
            <h3>Disk Usage (%)</h3>
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="time" stroke="#94a3b8" />
                <YAxis domain={[0, 100]} stroke="#94a3b8" />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="Disk"
                  stroke="#34d399"
                  strokeWidth={3}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        <footer>
          CloudMonitor · Last updated:{" "}
          {metrics
            ? new Date(metrics.timestamp).toLocaleTimeString()
            : "Unavailable"}
        </footer>
      </main>
    </div>
  );
}

export default App;
