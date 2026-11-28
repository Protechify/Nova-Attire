export const fonts = {
  display: 'Marcellus_400Regular',
  ui: 'Outfit_400Regular',
  uiSemi: 'Outfit_600SemiBold',
  uiBold: 'Outfit_700Bold',
  tamil: 'MuktaMalar_400Regular',
  tamilSemi: 'MuktaMalar_600SemiBold',
  tamilBold: 'MuktaMalar_700Bold',
};

export const typeScale = {
  title: 28,
  heading: 22,
  subheading: 18,
  body: 15,
  caption: 13,
  small: 11,
};

export function fontFor(language, weight = 'regular') {
  if (language === 'ta') {
    if (weight === 'bold') return fonts.tamilBold;
    if (weight === 'semi') return fonts.tamilSemi;
    return fonts.tamil;
  }
  if (weight === 'bold') return fonts.uiBold;
  if (weight === 'semi') return fonts.uiSemi;
  return fonts.ui;
}
