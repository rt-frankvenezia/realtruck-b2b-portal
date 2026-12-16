export const WARRANTY_BRANDS: Record<string, string[]> = {
  BAK: ['BAKFlip MX4', 'BAKFlip F1', 'Revolver X4s', 'BAKFlip G2', 'BAKFlip CS/F'],
  Extang: ['Solid Fold ALX', 'Solid Fold 2.0', 'Trifecta 2.0', 'Xceed', 'Trifecta e-Series'],
  Lund: ['Genesis Elite Tri-Fold', 'Latitude', 'Genesis Elite Roll Up'],
  RealTruck: ['Soft Tri-Fold', 'Hard Tri-Fold'],
  Retrax: ['RetraxPRO MX', 'RetraxONE MX', 'RetraxPRO XR', 'RetraxONE XR'],
  'Roll-N-Lock': ['M-Series', 'A-Series', 'E-Series'],
  'Tonno Pro': ['Tonno Fold', 'Flip HD', 'Lo Roll', 'Hard Fold'],
  TruXedo: ['Sentry CT', 'TruXport', 'Lo Pro', 'Pro X15', 'Deuce'],
  UnderCover: ['Elite', 'Elite LX', 'AX4', 'Flex', 'Ultra Flex'],
}

export const WARRANTY_BRAND_OPTIONS = Object.keys(WARRANTY_BRANDS).sort()

export const VEHICLE_MAKES_MODELS: Record<string, string[]> = {
  Chevrolet: ['Colorado', 'Silverado 1500', 'Silverado 2500 HD', 'Silverado 3500 HD'],
  Ford: ['F-150', 'F-250 Super Duty', 'F-350 Super Duty', 'Maverick', 'Ranger'],
  GMC: ['Canyon', 'Sierra 1500', 'Sierra 2500 HD', 'Sierra 3500 HD'],
  Honda: ['Ridgeline'],
  Jeep: ['Gladiator'],
  Nissan: ['Frontier', 'Titan'],
  Ram: ['1500', '2500', '3500'],
  Toyota: ['Tacoma', 'Tundra'],
}

export const VEHICLE_MAKE_OPTIONS = Object.keys(VEHICLE_MAKES_MODELS).sort()

export const VEHICLE_YEARS: number[] = Array.from({ length: 2027 - 1980 + 1 }, (_, i) => 2027 - i)
