package policy

import "testing"

func TestAIMDIncrease(t *testing.T) {
	aimd := NewAIMD(100, 20, 200, 10, 0.5)

	result := aimd.Increase()

	if result != 110 {
		t.Errorf("Expected 110, got %f", result)
	}
}

func TestAIMDDecrease(t *testing.T) {
	aimd := NewAIMD(100, 20, 200, 10, 0.5)

	result := aimd.DecreaseRate()

	if result != 50 {
		t.Errorf("Expected 50, got %f", result)
	}
}

func TestAIMDMaximumLimit(t *testing.T) {
	aimd := NewAIMD(195, 20, 200, 10, 0.5)

	result := aimd.Increase()

	if result != 200 {
		t.Errorf("Expected maximum 200, got %f", result)
	}
}
