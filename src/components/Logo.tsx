/* Contenido del logotipo (imagen + texto). Los contenedores (<a>, <span>, <p>) los pone cada sitio. */
export function LogoMark() {
  return (
    <>
      <img className="logo-img" src="/img/logo.png" alt="" width={25} height={42} />
      <span>MODA BIOLET</span>
    </>
  );
}
