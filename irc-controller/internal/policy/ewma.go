package policy

// EWMA represents an Exponentially Weighted Moving Average.
type EWMA struct {
	Alpha float64
	Value float64
}

// NewEWMA creates a new EWMA calculator.
func NewEWMA(alpha float64, initialValue float64) *EWMA {
	return &EWMA{
		Alpha: alpha,
		Value: initialValue,
	}
}

// Update calculates the new weighted average.
func (e *EWMA) Update(newValue float64) float64 {
	e.Value = (e.Alpha * newValue) +
		((1 - e.Alpha) * e.Value)

	return e.Value
}
