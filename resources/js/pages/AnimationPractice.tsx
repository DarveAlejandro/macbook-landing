// Página para capturar y usar como segunda imagen del carrusel.
// Todo se mide en vmin: escala igual a 1920x1380, 1400x1000 o cualquier ventana.
// Captura con la ventana en proporción 7:5.

const INK = '#1A1033';
const CREAM = '#FFF4E6';
const ROSE = '#E11D48';

export default function PaginaGusta() {
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&display=swap');
        .pg-root, .pg-root * { box-sizing: border-box; margin: 0; }
      `}</style>

      <div
        className="pg-root"
        style={{
          width: '100vw',
          height: '100vh',
          background: CREAM,
          color: INK,
          fontFamily: "'Fredoka', 'Baloo 2', system-ui, sans-serif",
          fontWeight: 700,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Barra de navegador: sugiere "esto es una web" sin estorbar */}
        <div
          style={{
            height: '9vmin',
            background: INK,
            display: 'flex',
            alignItems: 'center',
            gap: '1.6vmin',
            padding: '0 4vmin',
            flexShrink: 0,
          }}
        >
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              style={{
                width: '3vmin',
                height: '3vmin',
                borderRadius: '50%',
                background: i === 0 ? ROSE : 'rgba(255,244,230,.28)',
              }}
            />
          ))}
          <span
            style={{
              marginLeft: '3vmin',
              flex: 1,
              maxWidth: '52vmin',
              height: '5vmin',
              borderRadius: '2.5vmin',
              background: 'rgba(255,255,255,.14)',
              color: CREAM,
              fontSize: '3vmin',
              lineHeight: '5vmin',
              paddingLeft: '2.4vmin',
              fontWeight: 600,
            }}
          >
            darve.dev
          </span>
        </div>

        {/* Contenido */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            textAlign: 'center',
            padding: '4vmin 8vmin',
          }}
        >
          <h1 style={{ fontSize: '17vmin', lineHeight: 0.98, fontWeight: 700, letterSpacing: '-0.02em' }}>
            ¿Te gusta
            <br />
            <span style={{ color: ROSE }}>mi página?</span>
          </h1>

          <p
            style={{
              marginTop: '5vmin',
              fontSize: '6.4vmin',
              lineHeight: 1.15,
              fontWeight: 600,
              maxWidth: '80vmin',
            }}
          >
            Yo puedo hacer una para ti
          </p>

          <button
            type="button"
            style={{
              font: 'inherit',
              fontSize: '5.6vmin',
              marginTop: '7vmin',
              padding: '2.6vmin 7vmin',
              borderRadius: '10vmin',
              border: 'none',
              background: ROSE,
              color: CREAM,
              boxShadow: '0 1.2vmin 0 #9F1239',
              cursor: 'pointer',
            }}
          >
           ¡ Obtén la Tuya !
          </button>
        </div>
      </div>
    </>
  );
}
