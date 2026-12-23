package policy

import (
	"math"
	"testing"
)

func TestEWMA(t *testing.T) {
	ewma := NewEWMA(0.5, 100)

	result := ewma.Update(200)

	expected := 150.0

	if math.Abs(result-expected) > 0.001 {
		t.Errorf("Expected %.2f, got %.2f", expected, result)
	}
}
