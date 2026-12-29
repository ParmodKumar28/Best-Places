import { Icon } from "#/components/Icon.jsx";
import { weekTable } from "#/lib/hours.js";

const Hours = ({ text, today }) => {
  const week = weekTable(text);
  if (!week) return <p>{text || "Nobody has listed the hours yet. Best to call or check before you go."}</p>;
  return (
    <table>
      <tbody>
        {week.map(({ day, hours }, i) => (
          <tr key={day} className={i === today ? "today" : ""}>
            <th scope="row">{day}</th>
            <td>{hours}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

const firstNumber = (phone) => phone.split(/[;,]/)[0].replace(/[^+\d]/g, "");
const shortUrl = (url) => url.replace(/^https?:\/\/(www\.)?|\/$/g, "");

export const PlaceInfo = ({ place, today }) => (
  <>
    {place.description && <p className="about">{place.description}</p>}
    <h2>Hours</h2>
    <Hours text={place.openingHours} today={today} />
    <ul className="contact">
      {place.phone && (
        <li>
          <Icon name="phone" /> <a href={`tel:${firstNumber(place.phone)}`}>{place.phone}</a>
        </li>
      )}
      {place.website && (
        <li>
          <Icon name="link" />{" "}
          <a href={place.website} target="_blank" rel="noreferrer nofollow">
            {shortUrl(place.website)}
          </a>
        </li>
      )}
    </ul>
    {place.osmId && (
      <p className="small">
        These details come from OpenStreetMap. Something wrong?{" "}
        <a href={`https://www.openstreetmap.org/${place.osmId}`} target="_blank" rel="noreferrer">
          Fix it on the map
        </a>
        .
      </p>
    )}
  </>
);
