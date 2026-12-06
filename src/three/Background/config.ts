export const neuralFieldConfig = {
  colors: { ink: "#101111", lime: "#d7ff3f", pink: "#ff5ea8", violet: "#7967ff" },
  particles: { desktop: 42000, lowPower: 18000, mobile: 12000 },
  mouseStrength: 0.34,
  scrollMorphSpeed: 0.055,
  bloomIntensity: 0.42,
  dpr: 1.5,
} as const;

export const liquidConfig = {
  trailLength: 14,
  trailFade: 0.12,
  brightness: 1.05,
  octaves: { desktop: 5, lowPower: 4, mobile: 3 },
  dpr: { desktop: 1.25, mobile: 1 },
} as const;
