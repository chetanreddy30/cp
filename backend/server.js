
const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const { execFile } = require("child_process");

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// File locations
const resultsPath = path.join(
  __dirname,
  "../benchmark-results/benchmark-summary.csv"
);

const historyPath = path.join(
  __dirname,
  "../experiment-results/experiment-history.json"
);

// Read benchmark CSV
function readBenchmarkResults() {
  if (!fs.existsSync(resultsPath)) {
    throw new Error("Benchmark CSV file not found");
  }

  const csv = fs.readFileSync(resultsPath, "utf8").trim();

  if (!csv) return [];

  const lines = csv.split(/\r?\n/);
  if (lines.length < 2) return [];

  const headers = lines[0].split(",").map(header => header.trim());

  return lines.slice(1).map(line => {
    const values = line.split(",").map(value => value.trim());

    return Object.fromEntries(
      headers.map((header, index) => [
        header,
        header === "Test" ? values[index] : Number(values[index])
      ])
    );
  });
}

// Read experiment history
function readExperimentHistory() {
  if (!fs.existsSync(historyPath)) {
    fs.mkdirSync(path.dirname(historyPath), { recursive: true });
    fs.writeFileSync(historyPath, "[]", "utf8");
  }

  return JSON.parse(fs.readFileSync(historyPath, "utf8"));
}

// 1. API health check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Storage Monitoring API is running",
    timestamp: new Date().toISOString()
  });
});

// 2. Get benchmark results
app.get("/api/benchmarks", (req, res) => {
  try {
    const data = readBenchmarkResults();

    res.json({
      success: true,
      data
    });
  } catch (error) {
    console.error("Benchmark API error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to read benchmark results",
      error: error.message
    });
  }
});

// 3. Get Kubernetes node information
app.get("/api/nodes", (req, res) => {
  execFile(
    "kubectl",
    ["get", "nodes", "-o", "json"],
    (error, stdout, stderr) => {
      if (error) {
        return res.status(500).json({
          success: false,
          message: "Unable to fetch Kubernetes nodes",
          error: stderr || error.message
        });
      }

      try {
        const nodes = JSON.parse(stdout);

        const data = nodes.items.map(node => {
          const labels = node.metadata.labels || {};

          const isControlPlane =
            "node-role.kubernetes.io/control-plane" in labels;

          const readyCondition = node.status.conditions?.find(
            condition => condition.type === "Ready"
          );

          return {
            name: node.metadata.name,
            status:
              readyCondition?.status === "True"
                ? "Ready"
                : "NotReady",
            role: isControlPlane ? "Control Plane" : "Worker",
            schedulingDisabled: Boolean(node.spec.unschedulable)
          };
        });

        res.json({
          success: true,
          data
        });
      } catch (parseError) {
        res.status(500).json({
          success: false,
          message: "Unable to process Kubernetes node information",
          error: parseError.message
        });
      }
    }
  );
});

// 4. Get saved experiment history
app.get("/api/experiments", (req, res) => {
  try {
    const data = readExperimentHistory();

    res.json({
      success: true,
      data: data.sort(
        (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
      )
    });
  } catch (error) {
    console.error("Experiment history error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to read experiment history",
      error: error.message
    });
  }
});

// 5. Save current benchmark snapshot
app.post("/api/experiments", (req, res) => {
  try {
    const { name, notes } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Experiment name is required"
      });
    }

    const benchmarks = readBenchmarkResults();

    if (benchmarks.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No benchmark results available to save"
      });
    }

    const history = readExperimentHistory();

    const experiment = {
      id: Date.now().toString(),
      name: name.trim(),
      notes: typeof notes === "string" ? notes.trim() : "",
      timestamp: new Date().toISOString(),
      benchmarks
    };

    history.push(experiment);

    fs.writeFileSync(
      historyPath,
      JSON.stringify(history, null, 2),
      "utf8"
    );

    res.status(201).json({
      success: true,
      message: "Benchmark snapshot saved successfully",
      data: experiment
    });
  } catch (error) {
    console.error("Save experiment error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to save experiment snapshot",
      error: error.message
    });
  }
});

// Start server
app.listen(PORT, "0.0.0.0", () => {
  console.log(
    `Storage Monitoring API running at http://localhost:${PORT}`
  );
});
