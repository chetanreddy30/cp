package monitor

import "time"

// WorkloadMetrics represents storage workload information.
type WorkloadMetrics struct {
	IOPS          float64   `json:"iops"`
	ThroughputMB  float64   `json:"throughput_mb"`
	LatencyMS     float64   `json:"latency_ms"`
	CPUUsage      float64   `json:"cpu_usage"`
	MemoryUsage   float64   `json:"memory_usage"`
	Timestamp     time.Time `json:"timestamp"`
}

// CollectMetrics creates a workload metrics snapshot.
func CollectMetrics(
	iops float64,
	throughput float64,
	latency float64,
	cpu float64,
	memory float64,
) WorkloadMetrics {

	return WorkloadMetrics{
		IOPS:         iops,
		ThroughputMB: throughput,
		LatencyMS:    latency,
		CPUUsage:     cpu,
		MemoryUsage:  memory,
		Timestamp:    time.Now(),
	}
}
