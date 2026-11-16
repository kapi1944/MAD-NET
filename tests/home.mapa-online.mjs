import assert from 'node:assert/strict';

const dostawcy = [
  {
    nazwa:'ArcGIS World Imagery',
    adres:'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/11/655/1110',
    typObrazu:'image/jpeg',
    sygnatura:[0xff, 0xd8, 0xff],
  },
  {
    nazwa:'CARTO dark_all',
    adres:'https://a.basemaps.cartocdn.com/dark_all/11/1110/655.png',
    typObrazu:'image/png',
    sygnatura:[0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
  },
];

for (const dostawca of dostawcy) {
  try {
    const odpowiedz = await fetch(dostawca.adres, {signal:AbortSignal.timeout(15000)});
    assert.equal(odpowiedz.status, 200, `${dostawca.nazwa}: HTTP ${odpowiedz.status}`);
    assert.match(odpowiedz.headers.get('content-type') || '', new RegExp(`^${dostawca.typObrazu}`), `${dostawca.nazwa}: typ zawartości`);
    const bajty = new Uint8Array(await odpowiedz.arrayBuffer());
    assert.ok(bajty.length > 1024, `${dostawca.nazwa}: kafelek jest zbyt mały`);
    assert.deepEqual([...bajty.slice(0, dostawca.sygnatura.length)], dostawca.sygnatura, `${dostawca.nazwa}: niepoprawna sygnatura obrazu`);
    console.log(`PASS ${dostawca.nazwa}: HTTP 200, ${bajty.length} B, ${dostawca.typObrazu}`);
  } catch (blad) {
    console.error(`FAIL ${dostawca.nazwa}: ${blad.message}`);
    process.exitCode = 1;
  }
}
