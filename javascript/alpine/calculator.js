const currencyFormat = new Intl.NumberFormat('de-DE', {
	minimumFractionDigits: 2,
	maximumFractionDigits: 2,
});

const BASE_PRICE = 45000;
const HOURLY_RATE = 46; // 1.3 * 60,000 / 1,700h ≈ 46 €/h

export const initCalculator = (config = {}) => {
	return {
		active: 0,
		modes: config.modes ?? [],

		// Slider position between min and max as 0–1, drives the fill and thumb.
		progress(slider) {
			const range = slider.max - slider.min;
			return range > 0 ? (slider.value - slider.min) / range : 0;
		},

		get results() {
			const mode = this.modes[this.active];
			const sliders = mode?.sliders ?? [];

			if (sliders.length < 2) {
				return { comparison: 0, savings: -BASE_PRICE };
			}

			const first = Number(sliders[0]?.value) || 0;
			const second = Number(sliders[1]?.value) || 0;

			// Determine if internal (multiply by 46 €/h) or external
			const unit = (sliders[1]?.unit ?? '').trim().toLowerCase();
			const key = (sliders[1]?.key ?? '').trim().toLowerCase();
			const isInternal =
				mode?.type === 'internal' ||
				['h', 'std', 'std.', 'stunden'].includes(unit) ||
				['hours', 'aufwand', 'stunden'].includes(key);

			const comparison = isInternal
				? first * second * HOURLY_RATE
				: first * second;

			const savings = comparison - BASE_PRICE;

			return { comparison, savings };
		},

		formatCurrency(value) {
			return `€ ${currencyFormat.format(value)}`;
		},
	};
};