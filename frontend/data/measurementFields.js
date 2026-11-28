export const measurementFields = {
  shirt: ['chest', 'shoulder', 'sleeve', 'length'],
  pant: ['waist', 'hip', 'inseam', 'length'],
  blouse: ['chest', 'waist', 'shoulder', 'sleeve', 'length'],
  chudidhar: ['chest', 'waist', 'hip', 'shoulder', 'sleeve', 'length'],
  uniform: ['chest', 'waist', 'hip', 'shoulder', 'sleeve', 'length'],
};

export function measurementKey(service = '') {
  const value = service.toLowerCase();
  if (value.includes('pant')) return 'pant';
  if (value.includes('blouse')) return 'blouse';
  if (/chudi|salwar|kurti|gown/.test(value)) return 'chudidhar';
  if (value.includes('uniform')) return 'uniform';
  return 'shirt';
}
