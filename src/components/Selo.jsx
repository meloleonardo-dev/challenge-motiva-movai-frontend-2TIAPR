// Etiqueta da gravidade com uma cor para cada valor.
// O mapa escolhe a classe (mesmo padrão do classePorTipo do CardInteracao):
// a classe nunca é montada direto do valor, o que daria "selo-média".
// O texto sempre aparece, então a cor nunca é a única pista.
const classePorGravidade = {
  baixa: 'selo-baixa',
  'média': 'selo-media',
  alta: 'selo-alta',
}

// Props: gravidade ('baixa' | 'média' | 'alta').
export default function Selo({ gravidade }) {
  return (
    <span className={`selo ${classePorGravidade[gravidade] ?? ''}`}>
      {gravidade || 'sem gravidade'}
    </span>
  )
}
