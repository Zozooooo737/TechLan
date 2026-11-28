import { useParams } from 'react-router-dom';

// TODO (B) : détail d'un matériel et sa disponibilité
function EquipmentDetail() {
  const { id } = useParams();

  return (
    <div>
      <h1>Matériel n°{id}</h1>
      <p>Page à venir.</p>
    </div>
  );
}

export default EquipmentDetail;
