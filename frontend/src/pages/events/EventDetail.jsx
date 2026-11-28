import { useParams } from 'react-router-dom';

// TODO (C) : détail d'un event et ses réservations
function EventDetail() {
  const { id } = useParams();

  return (
    <div>
      <h1>Event n°{id}</h1>
      <p>Page à venir.</p>
    </div>
  );
}

export default EventDetail;
