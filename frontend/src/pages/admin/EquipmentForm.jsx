import { useParams } from 'react-router-dom';

// TODO (B) : création et modification d'un matériel
function EquipmentForm() {
  const { id } = useParams();

  return (
    <div>
      <h1>{id ? 'Modifier le matériel' : 'Nouveau matériel'}</h1>
      <p>Page à venir.</p>
    </div>
  );
}

export default EquipmentForm;
