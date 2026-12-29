import { PAINTINGS } from '../data/paintings';
import { Painting } from './Painting';

export function PaintingsGroup() {
  return (
    <group name="gallery-paintings">
      {PAINTINGS.map((painting) => (
        <Painting key={painting.id} painting={painting} />
      ))}
    </group>
  );
}
