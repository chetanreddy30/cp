package monitor

import (
	"testing"
	"time"
)

func TestCollectMetrics(t *testing.T) {

	before := time.Now()

	metrics := CollectMetrics(
		52482.45,
		205.01,
		0.304,
		45.0,
		60.0,
	)

	if metrics.IOPS != 52482.45 {
		t.Errorf("Expected IOPS 52482.45, got %f", metrics.IOPS)
	}

	if metrics.ThroughputMB != 205.01 {
		t.Errorf("Expected throughput 205.01, got %f", metrics.ThroughputMB)
	}

	if metrics.LatencyMS != 0.304 {
		t.Errorf("Expected latency 0.304, got %f", metrics.LatencyMS)
	}

	if metrics.CPUUsage != 45.0 {
		t.Errorf("Expected CPU 45, got %f", metrics.CPUUsage)
	}

	if metrics.MemoryUsage != 60.0 {
		t.Errorf("Expected memory 60, got %f", metrics.MemoryUsage)
	}

	if metrics.Timestamp.Before(before) {
		t.Error("Timestamp was not recorded correctly")
	}
}

