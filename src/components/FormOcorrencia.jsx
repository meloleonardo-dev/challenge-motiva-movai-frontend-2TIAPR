import { useState } from 'react'
import { GRAVIDADES, TIPOS } from '../data/dominio.js'

// Registro de ocorrência no trecho atual, com formulário controlado.
// Props: trecho (objeto ou null), onRegistrar({ tipo, descricao, gravidade }).
// O App carimba trechoId, status "aberta", data e hora.
export default function FormOcorrencia({ trecho, onRegistrar }) {
  const [tipo, setTipo] = useState('')
  const [gravidade, setGravidade] = useState('')
  const [descricao, setDescricao] = useState('')
  const [erro, setErro] = useState('')

  const semTrecho = trecho === null

  function enviar(evento) {
    evento.preventDefault()
    if (semTrecho) return

    if (tipo === '' || gravidade === '' || descricao.trim() === '') {
      setErro('Escolha o tipo e a gravidade e descreva a ocorrência.')
      return
    }

    onRegistrar({ tipo, descricao: descricao.trim(), gravidade })

    setTipo('')
    setGravidade('')
    setDescricao('')
    setErro('')
  }

  return (
    <form className="form cartao-form" onSubmit={enviar} noValidate aria-labelledby="titulo-registrar">
      <h3 id="titulo-registrar">Registrar ocorrência</h3>

      {semTrecho ? (
        <p className="form-aviso">Selecione um trecho para registrar ocorrências.</p>
      ) : (
        <p className="form-aviso">
          Registrando em <strong>{trecho.rodovia}</strong>, {trecho.nome}, km {trecho.kmInicial} ao{' '}
          {trecho.kmFinal}
        </p>
      )}

      <fieldset className="form-grupo" disabled={semTrecho}>
        <legend className="visualmente-oculto">Dados da ocorrência</legend>

        <div className="form-linha">
          <div className="form-campo">
            <label htmlFor="ocorrencia-tipo">Tipo</label>
            <select
              id="ocorrencia-tipo"
              value={tipo}
              onChange={(evento) => setTipo(evento.target.value)}
            >
              <option value="" disabled>
                Escolha
              </option>
              {TIPOS.map((opcao) => (
                <option key={opcao} value={opcao}>
                  {opcao}
                </option>
              ))}
            </select>
          </div>

          <div className="form-campo">
            <label htmlFor="ocorrencia-gravidade">Gravidade</label>
            <select
              id="ocorrencia-gravidade"
              value={gravidade}
              onChange={(evento) => setGravidade(evento.target.value)}
            >
              <option value="" disabled>
                Escolha
              </option>
              {GRAVIDADES.map((opcao) => (
                <option key={opcao} value={opcao}>
                  {opcao}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-campo">
          <label htmlFor="ocorrencia-descricao">Descrição</label>
          <textarea
            id="ocorrencia-descricao"
            rows="3"
            placeholder="Ex.: buraco na faixa da direita, perto do km 141"
            value={descricao}
            onChange={(evento) => setDescricao(evento.target.value)}
          />
        </div>

        {erro && (
          <p className="form-erro" role="alert">
            {erro}
          </p>
        )}

        <button type="submit" className="botao">
          Registrar ocorrência
        </button>
      </fieldset>
    </form>
  )
}
