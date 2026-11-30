import { useState } from 'react'

// Cadastro de trecho com formulário CONTROLADO: cada campo mostra o valor
// do estado (value) e atualiza o estado a cada tecla (onChange).
// Quem cria o trecho (id, data) é o App; aqui só validamos e avisamos.
export default function FormTrecho({ onAdicionar }) {
  const [rodovia, setRodovia] = useState('')
  const [nome, setNome] = useState('')
  const [kmInicial, setKmInicial] = useState('')
  const [kmFinal, setKmFinal] = useState('')
  const [erro, setErro] = useState('')

  function enviar(evento) {
    evento.preventDefault()

    // 1. Campos vazios primeiro: Number('') vale 0 e passaria pela regra 2.
    const campos = [rodovia, nome, kmInicial, kmFinal]
    if (campos.some((campo) => campo.trim() === '')) {
      setErro('Preencha rodovia, nome da rodovia, km inicial e km final.')
      return
    }

    // 2. Os quilômetros precisam ser números iguais ou maiores que zero.
    const inicio = Number(kmInicial)
    const fim = Number(kmFinal)
    const kmValido = (valor) => Number.isFinite(valor) && valor >= 0
    if (!kmValido(inicio) || !kmValido(fim)) {
      setErro('Os quilômetros precisam ser números iguais ou maiores que zero.')
      return
    }

    // 3. O trecho não pode terminar antes de começar.
    if (fim < inicio) {
      setErro('O km final precisa ser igual ou maior que o km inicial.')
      return
    }

    onAdicionar({ rodovia: rodovia.trim(), nome: nome.trim(), kmInicial: inicio, kmFinal: fim })

    setRodovia('')
    setNome('')
    setKmInicial('')
    setKmFinal('')
    setErro('')
  }

  return (
    <form className="form cartao-form" onSubmit={enviar} noValidate aria-labelledby="titulo-novo-trecho">
      <h3 id="titulo-novo-trecho">Novo trecho</h3>

      <div className="form-campo">
        <label htmlFor="trecho-rodovia">Rodovia</label>
        <input
          id="trecho-rodovia"
          type="text"
          placeholder="Ex.: SP-330"
          value={rodovia}
          onChange={(evento) => setRodovia(evento.target.value)}
        />
      </div>

      <div className="form-campo">
        <label htmlFor="trecho-nome">Nome da rodovia</label>
        <input
          id="trecho-nome"
          type="text"
          placeholder="Ex.: Rodovia Anhanguera"
          value={nome}
          onChange={(evento) => setNome(evento.target.value)}
        />
      </div>

      <div className="form-linha">
        <div className="form-campo">
          <label htmlFor="trecho-km-inicial">Km inicial</label>
          <input
            id="trecho-km-inicial"
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={kmInicial}
            onChange={(evento) => setKmInicial(evento.target.value)}
          />
        </div>
        <div className="form-campo">
          <label htmlFor="trecho-km-final">Km final</label>
          <input
            id="trecho-km-final"
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={kmFinal}
            onChange={(evento) => setKmFinal(evento.target.value)}
          />
        </div>
      </div>

      {erro && (
        <p className="form-erro" role="alert">
          {erro}
        </p>
      )}

      <button type="submit" className="botao">
        Cadastrar trecho
      </button>
    </form>
  )
}
