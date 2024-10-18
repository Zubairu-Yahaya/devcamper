const NodeGeocoder = require('node-geocoder');

const options = {
  provider: 'mapquest',
  apiKey: 'kQMVjDrcvopv4Zx3buRVPAvhJ2bRFn0x',
  formatter: null,
};

const geocoder = NodeGeocoder(options);

const res = async () => {
  const r = await geocoder.geocode('29 champs elysée paris');
  console.log(r);
};
res();
