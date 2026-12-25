export interface DieselModelDef {
  name: string;
  minYear: number;
  maxYear: number;
}

export const DIESEL_BRAND_CATALOG: Record<string, DieselModelDef[]> = {
  Ford: [
    { name: 'Transit', minYear: 1990, maxYear: 2026 },
    { name: 'Transit Custom', minYear: 2012, maxYear: 2026 },
    { name: 'Tourneo Connect', minYear: 2002, maxYear: 2026 },
    { name: 'Tourneo Courier', minYear: 2014, maxYear: 2026 },
    { name: 'Ranger', minYear: 1999, maxYear: 2026 },
    { name: 'Focus TDCi', minYear: 2001, maxYear: 2024 },
    { name: 'Mondeo TDCi', minYear: 2000, maxYear: 2022 },
    { name: 'F-Max / Cargo', minYear: 2003, maxYear: 2026 },
  ],
  Fiat: [
    { name: 'Ducato', minYear: 1994, maxYear: 2026 },
    { name: 'Doblo', minYear: 2000, maxYear: 2026 },
    { name: 'Fiorino', minYear: 2007, maxYear: 2026 },
    { name: 'Scudo', minYear: 1995, maxYear: 2026 },
    { name: 'Egea MultiJet', minYear: 2015, maxYear: 2026 },
    { name: 'Linea MultiJet', minYear: 2007, maxYear: 2018 },
  ],
  Renault: [
    { name: 'Master', minYear: 1998, maxYear: 2026 },
    { name: 'Trafic', minYear: 2001, maxYear: 2026 },
    { name: 'Kangoo', minYear: 1997, maxYear: 2026 },
    { name: 'Megane dCi', minYear: 1999, maxYear: 2024 },
    { name: 'Clio dCi', minYear: 2001, maxYear: 2023 },
    { name: 'Fluence dCi', minYear: 2009, maxYear: 2016 },
    { name: 'Talisman dCi', minYear: 2015, maxYear: 2022 },
  ],
  'Mercedes-Benz': [
    { name: 'Sprinter', minYear: 1995, maxYear: 2026 },
    { name: 'Vito', minYear: 1996, maxYear: 2026 },
    { name: 'Citan', minYear: 2012, maxYear: 2026 },
    { name: 'Actros', minYear: 1996, maxYear: 2026 },
    { name: 'Atego', minYear: 1998, maxYear: 2026 },
    { name: 'Axor', minYear: 2001, maxYear: 2014 },
    { name: 'C200d / E220d', minYear: 2000, maxYear: 2026 },
  ],
  Volkswagen: [
    { name: 'Crafter', minYear: 2006, maxYear: 2026 },
    { name: 'Transporter', minYear: 1990, maxYear: 2026 },
    { name: 'Caddy', minYear: 1996, maxYear: 2026 },
    { name: 'Amarok', minYear: 2010, maxYear: 2026 },
    { name: 'Passat TDI', minYear: 1994, maxYear: 2026 },
    { name: 'Golf TDI', minYear: 1994, maxYear: 2026 },
    { name: 'Jetta TDI', minYear: 2005, maxYear: 2018 },
  ],
  Peugeot: [
    { name: 'Boxer', minYear: 1994, maxYear: 2026 },
    { name: 'Expert', minYear: 1995, maxYear: 2026 },
    { name: 'Partner', minYear: 1996, maxYear: 2024 },
    { name: 'Rifter', minYear: 2018, maxYear: 2026 },
    { name: '301 / 308 / 3008 HDi', minYear: 2007, maxYear: 2025 },
  ],
  Citroën: [
    { name: 'Jumper', minYear: 1994, maxYear: 2026 },
    { name: 'Jumpy', minYear: 1995, maxYear: 2026 },
    { name: 'Berlingo', minYear: 1996, maxYear: 2026 },
    { name: 'C-Elysée / C4 HDi', minYear: 2004, maxYear: 2024 },
  ],
  Opel: [
    { name: 'Movano', minYear: 1998, maxYear: 2026 },
    { name: 'Vivaro', minYear: 2001, maxYear: 2026 },
    { name: 'Combo', minYear: 2001, maxYear: 2026 },
    { name: 'Astra / Insignia CDTi', minYear: 2004, maxYear: 2023 },
  ],
  Iveco: [
    { name: 'Daily', minYear: 1990, maxYear: 2026 },
    { name: 'Eurocargo', minYear: 1991, maxYear: 2026 },
    { name: 'Stralis', minYear: 2002, maxYear: 2020 },
    { name: 'S-Way', minYear: 2019, maxYear: 2026 },
  ],
  Isuzu: [
    { name: 'NPR / NQR', minYear: 1994, maxYear: 2026 },
    { name: 'D-Max', minYear: 2002, maxYear: 2026 },
    { name: 'N-Wide', minYear: 2012, maxYear: 2026 },
  ],
  Hyundai: [
    { name: 'H-100', minYear: 1993, maxYear: 2022 },
    { name: 'H350', minYear: 2014, maxYear: 2026 },
    { name: 'Accent Blue CRDi', minYear: 2011, maxYear: 2018 },
    { name: 'i20 / i30 CRDi', minYear: 2007, maxYear: 2021 },
    { name: 'Tucson CRDi', minYear: 2004, maxYear: 2026 },
  ],
  Kia: [
    { name: 'Bongo', minYear: 2004, maxYear: 2026 },
    { name: 'Sportage CRDi', minYear: 2004, maxYear: 2026 },
    { name: 'Ceed CRDi', minYear: 2007, maxYear: 2022 },
  ],
  Dacia: [
    { name: 'Dokker dCi', minYear: 2012, maxYear: 2021 },
    { name: 'Duster dCi', minYear: 2010, maxYear: 2024 },
    { name: 'Lodgy dCi', minYear: 2012, maxYear: 2022 },
    { name: 'Sandero / Logan dCi', minYear: 2005, maxYear: 2020 },
  ],
  Toyota: [
    { name: 'Hilux', minYear: 1995, maxYear: 2026 },
    { name: 'Proace', minYear: 2013, maxYear: 2026 },
    { name: 'Corolla D-4D', minYear: 2002, maxYear: 2018 },
    { name: 'Land Cruiser D-4D', minYear: 2000, maxYear: 2026 },
  ],
  Nissan: [
    { name: 'Navara', minYear: 1998, maxYear: 2023 },
    { name: 'Qashqai dCi', minYear: 2007, maxYear: 2021 },
    { name: 'NV200 / NV400', minYear: 2009, maxYear: 2024 },
  ],
  Mitsubishi: [
    { name: 'L200', minYear: 1996, maxYear: 2026 },
    { name: 'Canter (Fuso)', minYear: 1994, maxYear: 2026 },
  ],
  MAN: [
    { name: 'TGL', minYear: 2005, maxYear: 2026 },
    { name: 'TGM', minYear: 2005, maxYear: 2026 },
    { name: 'TGS', minYear: 2007, maxYear: 2026 },
    { name: 'TGX', minYear: 2007, maxYear: 2026 },
  ],
  Scania: [
    { name: 'R Serisi', minYear: 2004, maxYear: 2026 },
    { name: 'S Serisi', minYear: 2016, maxYear: 2026 },
    { name: 'G Serisi', minYear: 2007, maxYear: 2026 },
    { name: 'P Serisi', minYear: 2004, maxYear: 2026 },
  ],
  Volvo: [
    { name: 'FH', minYear: 1993, maxYear: 2026 },
    { name: 'FM', minYear: 1998, maxYear: 2026 },
    { name: 'FMX', minYear: 2010, maxYear: 2026 },
  ],
  BMC: [
    { name: 'Pro', minYear: 1996, maxYear: 2014 },
    { name: 'Tuğra', minYear: 2018, maxYear: 2026 },
    { name: 'Megastar / Levend', minYear: 1994, maxYear: 2013 },
  ],
  Diğer: [],
};

export const DIESEL_BRANDS = Object.keys(DIESEL_BRAND_CATALOG);

export const DIESEL_YEARS: string[] = [
  ...Array.from({ length: 2026 - 1995 + 1 }, (_, i) => String(2026 - i)),
  '1994 ve öncesi',
];

export function getDieselModelsForBrandAndYear(brand: string, yearStr: string): string[] {
  const catalog = DIESEL_BRAND_CATALOG[brand] || [];
  const numericYear = yearStr === '1994 ve öncesi' ? 1994 : Number(yearStr) || 2021;
  const filtered = catalog
    .filter((m) => numericYear >= m.minYear && numericYear <= m.maxYear)
    .map((m) => m.name);
  return [...filtered, 'Diğer'];
}

export const DIESEL_ENGINES: string[] = [
  '1.3 MultiJet / CDTi',
  '1.4 HDi / TDCi / D-4D',
  '1.5 dCi / BlueHDi / TDCi',
  '1.6 HDi / MultiJet / TDI / CRDi / dCi',
  '1.9 TDI / JTD',
  '2.0 TDCi / EcoBlue / TDI / dCi / BlueHDi / CDI',
  '2.2 TDCi / CDI / HDi / D-4D',
  '2.3 MultiJet / dCi / HPI',
  '2.5 TDI / dCi / CRDi',
  '2.8 JTD / CRD',
  '3.0 HPI / CDI / TDI / D-4D',
  '3.2 TDCi / DI-D',
  '4.0+ Ağır Vasıta Dizel',
  'Diğer',
];
