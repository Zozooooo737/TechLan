import { useParams } from 'react-router-dom';

// TODO (C) : création et modification d'un event
function EventForm() {
  const { id } = useParams();

  return (
    <div>
      <h1>{id ? "Modifier l'event" : 'Nouvel event'}</h1>
      <p>Page à venir.</p>
    </div>
  );
}

export default EventForm;
