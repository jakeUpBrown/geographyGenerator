export type Coordinates = {
  lat: number;
  lon: number;
};

export type County = {
  fips: string;
  coordinates: Coordinates;
  name: string;
  state: string;
};

export type CountyMap = {
  [fips: string]: County;
};

export type StateInfo = {
  name: string;
  abbrev: string;
  fips: string;
};

export type StateInfoMap = {
  [fips: string]: StateInfo;
};
