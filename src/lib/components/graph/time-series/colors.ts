export const colors = [
  // PCB
  '#00501F',
  // Power button
  '#00EF83',
  // Solar
  '#FFD400',
  // Mars rover
  '#FF7D80',
  // Raspberry
  '#9F0049',
  // Hologram
  '#00E8E8',
  // Yoshimi
  '#FF79FF',
  // Cyberpunk
  '#A51AFF',
  // Hyperlink
  '#0000EA',
] as const;

export const getColor = (index: number): string => {
  return colors[index % colors.length] ?? colors[0];
};
