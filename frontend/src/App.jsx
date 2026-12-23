
import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from "recharts";
import "./index.css";

const API = "http://localhost:5000/api";

const PROJECT_TITLE =
  "Performance Optimization of Kubernetes through Workload-Aware and Adaptive Replica Rebuilding in Container-Attached Storage";

function App() {
  const [nodes, setNodes] = useState([]);
  const [benchmarks, setBenchmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchDashboardData() {
    try {
      const [nodeResponse, benchmarkResponse] = await Promise.all([
        fetch(`${API}/nodes`),
        fetch(`${API}/benchmarks`)
      ]);

      if (!nodeResponse.ok || !benchmarkResponse.ok) {
        throw new Error("Unable to fetch dashboard data");
      }

      const nodeResult = await nodeResponse.json();
      const benchmarkResult = await benchmarkResponse.json();

      setNodes(nodeResult.data || []);
      setBenchmarks(benchmarkResult.data || []);
      setError("");
    } catch (err) {
      setError(
        "Backend connection failed. Check that port 5000 is running."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchDashboardData();

    const interval = setInterval(fetchDashboardData, 10000);
    return () => clearInterval(interval);
  }, []);

  const readyNodes = nodes.filter(
    node => node.status === "Ready"
  ).length;

  const averageIops = benchmarks.length
    ? Math.round(
        benchmarks.reduce(
          (sum, item) => sum + Number(item.IOPS || 0),
          0
        ) / benchmarks.length
      )
    : 0;

  const averageLatency = benchmarks.length
    ? (
        benchmarks.reduce(
          (sum, item) =>
            sum + Number(item.Average_Latency_us || 0),
          0
        ) / benchmarks.length
      ).toFixed(2)
    : "0";

  const formatNumber = value =>
    Number(value || 0).toLocaleString("en-IN");

  const chartData = benchmarks.map(test => ({
    name: test.Test?.replaceAll("-", " ") || "Unknown",
    IOPS: Number(test.IOPS || 0),
    Throughput: Number(test.Bandwidth_KiB_s || 0),
    Average: Number(test.Average_Latency_us || 0),
    P95: Number(test.P95_Latency_us || 0)
  }));

  const chartTooltipStyle = {
    backgroundColor: "#111c30",
    border: "1px solid #334155",
    borderRadius: "8px",
    color: "#ffffff"
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">◈</div>
          <div>
            <h2>StorageLab</h2>
            <span>Performance Monitor</span>
          </div>
        </div>

        <div className="nav-label">WORKSPACE</div>

        <nav>
          <a className="nav-item active" href="#overview">
            <span>▦</span> Overview
          </a>

          <a className="nav-item" href="#nodes">
            <span>◫</span> Kubernetes Nodes
          </a>

          <a className="nav-item" href="#charts">
            <span>▥</span> Performance Charts
          </a>

          <a className="nav-item" href="#benchmarks">
            <span>▤</span> Benchmarks
          </a>

          <a className="nav-item" href="#experiments">
            <span>◉</span> Experiments
          </a>
        </nav>

        <div className="sidebar-bottom">
          <div className="connection-dot"></div>
          <div>
            <strong>Local Cluster</strong>
            <span>kind / OpenEBS</span>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h1>Storage Dashboard</h1>
            <p className="project-title">{PROJECT_TITLE}</p>
          </div>

          <div className="top-status">
            <span className="live-dot"></span>
            LOCAL MONITORING
          </div>
        </header>

        {error && (
          <div className="error-banner">
            {error}
          </div>
        )}

        {/* SYSTEM OVERVIEW */}
        <section id="overview">
          <div className="section-heading">
            <div>
              <h2>System Overview</h2>
              <p>Live cluster and storage benchmark information</p>
            </div>

            <button
              className="refresh-btn"
              onClick={fetchDashboardData}
            >
              ↻ Refresh
            </button>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-top">
                <span>Total Nodes</span>
                <span className="stat-icon blue">◫</span>
              </div>
              <h3>{loading ? "--" : nodes.length}</h3>
              <p>Kind cluster nodes</p>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Ready Nodes</span>
                <span className="stat-icon green">✓</span>
              </div>
              <h3>{loading ? "--" : readyNodes}</h3>
              <p>Currently reporting Ready</p>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Average IOPS</span>
                <span className="stat-icon purple">↗</span>
              </div>
              <h3>
                {loading ? "--" : formatNumber(averageIops)}
              </h3>
              <p>Across four benchmark tests</p>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Average Latency</span>
                <span className="stat-icon orange">◷</span>
              </div>
              <h3>
                {loading ? "--" : averageLatency}
                <small> µs</small>
              </h3>
              <p>Mean of benchmark averages</p>
            </div>
          </div>
        </section>

        {/* KUBERNETES NODES */}
        <section id="nodes" className="panel">
          <div className="panel-heading">
            <div>
              <h2>Kubernetes Cluster Nodes</h2>
              <p>Node health retrieved from Kubernetes API</p>
            </div>
            <span className="tag">kind cluster</span>
          </div>

          {loading ? (
            <p className="empty-message">Loading nodes...</p>
          ) : nodes.length === 0 ? (
            <p className="empty-message">No nodes found.</p>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>NODE NAME</th>
                    <th>ROLE</th>
                    <th>STATUS</th>
                    <th>SCHEDULING</th>
                  </tr>
                </thead>

                <tbody>
                  {nodes.map(node => (
                    <tr key={node.name}>
                      <td className="node-name">{node.name}</td>
                      <td>{node.role}</td>
                      <td>
                        <span
                          className={`status ${
                            node.status === "Ready"
                              ? "ready"
                              : "not-ready"
                          }`}
                        >
                          {node.status}
                        </span>
                      </td>
                      <td>
                        {node.schedulingDisabled
                          ? "Disabled"
                          : "Enabled"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* PERFORMANCE CHARTS */}
        <section id="charts" className="panel">
          <div className="panel-heading">
            <div>
              <h2>Storage Performance Analytics</h2>
              <p>Visual comparison of fio benchmark measurements</p>
            </div>
            <span className="tag">Recharts</span>
          </div>

          {loading ? (
            <p className="empty-message">Loading chart data...</p>
          ) : chartData.length === 0 ? (
            <p className="empty-message">No chart data available.</p>
          ) : (
            <div className="charts-grid">
              <div className="chart-card">
                <h3>IOPS Comparison</h3>
                <p>Input/output operations per second</p>

                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={chartData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#29364b"
                    />
                    <XAxis
                      dataKey="name"
                      stroke="#94a3b8"
                      tick={{ fontSize: 11 }}
                    />
                    <YAxis
                      stroke="#94a3b8"
                      tick={{ fontSize: 11 }}
                    />
                    <Tooltip contentStyle={chartTooltipStyle} />
                    <Bar
                      dataKey="IOPS"
                      fill="#818cf8"
                      radius={[5, 5, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="chart-card">
                <h3>Throughput Comparison</h3>
                <p>Data transfer rate in KiB/s</p>

                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={chartData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#29364b"
                    />
                    <XAxis
                      dataKey="name"
                      stroke="#94a3b8"
                      tick={{ fontSize: 11 }}
                    />
                    <YAxis
                      stroke="#94a3b8"
                      tick={{ fontSize: 11 }}
                    />
                    <Tooltip contentStyle={chartTooltipStyle} />
                    <Bar
                      dataKey="Throughput"
                      fill="#34d399"
                      radius={[5, 5, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="chart-card chart-wide">
                <h3>Average vs P95 Latency</h3>
                <p>Latency comparison in microseconds (µs)</p>

                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={chartData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#29364b"
                    />
                    <XAxis
                      dataKey="name"
                      stroke="#94a3b8"
                      tick={{ fontSize: 11 }}
                    />
                    <YAxis
                      stroke="#94a3b8"
                      tick={{ fontSize: 11 }}
                    />
                    <Tooltip contentStyle={chartTooltipStyle} />
                    <Legend />
                    <Bar
                      dataKey="Average"
                      name="Average Latency"
                      fill="#60a5fa"
                      radius={[5, 5, 0, 0]}
                    />
                    <Bar
                      dataKey="P95"
                      name="P95 Latency"
                      fill="#f59e0b"
                      radius={[5, 5, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </section>

        {/* BENCHMARK TABLE */}
        <section id="benchmarks" className="panel">
          <div className="panel-heading">
            <div>
              <h2>Storage Benchmark Results</h2>
              <p>fio performance measurements from OpenEBS Hostpath</p>
            </div>
            <span className="tag">fio 3.36</span>
          </div>

          {loading ? (
            <p className="empty-message">Loading benchmarks...</p>
          ) : benchmarks.length === 0 ? (
            <p className="empty-message">No benchmark results found.</p>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>TEST</th>
                    <th>IOPS</th>
                    <th>THROUGHPUT</th>
                    <th>AVG LATENCY</th>
                    <th>P95 LATENCY</th>
                  </tr>
                </thead>

                <tbody>
                  {benchmarks.map((test, index) => (
                    <tr key={test.Test || index}>
                      <td className="node-name">
                        {test.Test?.replaceAll("-", " ")}
                      </td>
                      <td>{formatNumber(test.IOPS)}</td>
                      <td>
                        {formatNumber(test.Bandwidth_KiB_s)} KiB/s
                      </td>
                      <td>
                        {formatNumber(test.Average_Latency_us)} µs
                      </td>
                      <td>
                        {formatNumber(test.P95_Latency_us)} µs
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* FAILURE AND INTEGRITY EXPERIMENT */}
        <section id="experiments" className="panel">
          <div className="panel-heading">
            <div>
              <h2>Failure & Integrity Experiment</h2>
              <p>Recorded node scheduling restriction experiment</p>
            </div>
            <span className="tag success-tag">Completed</span>
          </div>

          <div className="experiment-grid">
            <div className="experiment-card">
              <span className="experiment-label">
                SCHEDULING RESULT
              </span>
              <h3>Pod Pending</h3>
              <p>
                Probe pod could not schedule elsewhere when its PV node
                was cordoned.
              </p>
            </div>

            <div className="experiment-card">
              <span className="experiment-label">
                DATA INTEGRITY
              </span>
              <h3 className="integrity-pass">
                ✓ SHA-256 Matched
              </h3>
              <p>Before and after checksums were identical.</p>
            </div>

            <div className="experiment-card">
              <span className="experiment-label">STORAGE TYPE</span>
              <h3>OpenEBS Hostpath</h3>
              <p>Local, non-replicated persistent volume.</p>
            </div>
          </div>

          <div className="limitation-note">
            <strong>Experiment limitation:</strong> This test demonstrated
            Kubernetes scheduling restrictions, not an independent
            physical node failure. The kind nodes share one WSL2 host.
            The volume is not replicated.
          </div>
        </section>

        <footer>
          <span>StorageLab · Capstone Project</span>
          <span>Backend refresh interval: 10 seconds</span>
        </footer>
      </main>
    </div>
  );
}

export default App;
