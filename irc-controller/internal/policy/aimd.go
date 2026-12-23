package policy

type AIMD struct {
	CurrentRate float64
	MinRate     float64
	MaxRate     float64
	Additive    float64
	Decrease    float64
}

func NewAIMD(initial, min, max, additive, decrease float64) *AIMD {
	return &AIMD{
		CurrentRate: initial,
		MinRate:     min,
		MaxRate:     max,
		Additive:    additive,
		Decrease:    decrease,
	}
}

func (a *AIMD) Increase() float64 {
	a.CurrentRate += a.Additive

	if a.CurrentRate > a.MaxRate {
		a.CurrentRate = a.MaxRate
	}

	return a.CurrentRate
}

func (a *AIMD) DecreaseRate() float64 {
	a.CurrentRate *= a.Decrease

	if a.CurrentRate < a.MinRate {
		a.CurrentRate = a.MinRate
	}

	return a.CurrentRate
}
