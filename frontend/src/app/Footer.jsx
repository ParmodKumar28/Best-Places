import { Logo } from "#/components/Logo.jsx";

export const Footer = () => (
  <footer className="footer band">
    <Logo />
    <p>
      Places come from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a> and
      from people who add their own. City names from <a href="https://www.geonames.org/">GeoNames</a>.{" "}
      <a href="https://open-meteo.com/">Weather data by Open-Meteo.com</a>. Check hours with the shop before a
      long trip.
    </p>
  </footer>
);
