// Zonas candidatas, en px de la escena (1182×665).
// [x, y, ancho, alto]. Son valores de partida: los ajustas a ojo.
export const SNOW_ZONES: [number, number, number, number][] = [
  [230, -20, 520, 190],   // A: ventana izquierda, Cuadro  Izquierda 
  [320, 8, 430, 190],   // A: ventana izquierda, Cuadro Centro 
  [750, 170, 70, 150],   // A: ventana izquierda, Cuadro Derecha

  [908, 10, 270, 150],    // B: Ventana Derecha, Cuadro Izquierda 
  [985, 10, 195, 270],  // C: ventana derecha, Cuadro Centro 
];

export default function SnowZones() {
  return (
    <>
      {SNOW_ZONES.map(([x, y, w, h], i) => (
        <div
          key={i}
          className="pointer-events-none absolute"
          style={{
            left: x, top: y, width: w, height: h,
            background: 'rgba(255,0,0,.3)',
            outline: '1px solid red',
          }}
        >
          <span className="text-xs text-white">{'ABC'[i]}</span>
        </div>
      ))}
    </>
  );
}