const map = new maplibregl.Map({
    container: 'map', // container id
    style: `https://maps.geoapify.com/v1/styles/osm-bright/style.json?&apiKey=${geoApiKey}`, // style URL
    center: coordinates, // starting position [lng, lat]
    zoom: 10, // starting zoom
    maplibreLogo: false
});

let marker = new maplibregl.Marker({
    color: "red",
  }).setLngLat(coordinates) // Listing's coords
  .setPopup(new maplibregl.Popup({offset: 25}).setHTML("<p>Exact location provided after booking.</p>"))
  .addTo(map);