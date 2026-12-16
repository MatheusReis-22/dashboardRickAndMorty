import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [tela, setTela] = useState('personagens')

  const [personagens, setPersonagens] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [busca, setBusca] = useState('')
  const [pagina, setPagina] = useState(1)
  const [totalPaginas, setTotalPaginas] = useState(1)

  const [episodios, setEpisodios] = useState([])
  const [carregandoEpisodios, setCarregandoEpisodios] = useState(false)
  const [erroEpisodios, setErroEpisodios] = useState('')
  const [buscaEpisodios, setBuscaEpisodios] = useState('')
  const [paginaEpisodios, setPaginaEpisodios] = useState(1)
  const [totalPaginasEpisodios, setTotalPaginasEpisodios] = useState(1)

  // Buscar personagens com espera para evitar muitas requisições
  useEffect(() => {
    let controlador
    let cancelado = false

    const temporizador = setTimeout(async () => {
      controlador = new AbortController()

      try {
        setCarregando(true)
        setErro('')

        const resposta = await fetch(
          `https://rickandmortyapi.com/api/character?name=${encodeURIComponent(busca)}&page=${pagina}`,
          { signal: controlador.signal }
        )

        if (resposta.status === 404) {
          setPersonagens([])
          setTotalPaginas(1)
          return
        }

        if (resposta.status === 429) {
          throw new Error('Muitas consultas em pouco tempo. Aguarde alguns segundos e tente novamente.')
        }

        if (!resposta.ok) {
          throw new Error('Não foi possível buscar os personagens.')
        }

        const dados = await resposta.json()

        setPersonagens(dados.results)
        setTotalPaginas(dados.info.pages)

      } catch (error) {
        if (error.name === 'AbortError' || cancelado) return

        setErro(error.message)
        setPersonagens([])

      } finally {
        if (!cancelado) {
          setCarregando(false)
        }
      }
    }, 600)

    return () => {
      cancelado = true
      clearTimeout(temporizador)
      controlador?.abort()
    }
  }, [busca, pagina])

  // Buscar episódios com espera para evitar muitas requisições
  useEffect(() => {
    let controlador
    let cancelado = false

    const temporizador = setTimeout(async () => {
      controlador = new AbortController()

      try {
        setCarregandoEpisodios(true)
        setErroEpisodios('')

        const resposta = await fetch(
          `https://rickandmortyapi.com/api/episode?name=${encodeURIComponent(buscaEpisodios)}&page=${paginaEpisodios}`,
          { signal: controlador.signal }
        )

        if (resposta.status === 404) {
          setEpisodios([])
          setTotalPaginasEpisodios(1)
          return
        }

        if (resposta.status === 429) {
          throw new Error('Muitas consultas em pouco tempo. Aguarde alguns segundos e tente novamente.')
        }

        if (!resposta.ok) {
          throw new Error('Não foi possível buscar os episódios.')
        }

        const dados = await resposta.json()

        setEpisodios(dados.results)
        setTotalPaginasEpisodios(dados.info.pages)

      } catch (error) {
        if (error.name === 'AbortError' || cancelado) return

        setErroEpisodios(error.message)
        setEpisodios([])

      } finally {
        if (!cancelado) {
          setCarregandoEpisodios(false)
        }
      }
    }, 600)

    return () => {
      cancelado = true
      clearTimeout(temporizador)
      controlador?.abort()
    }
  }, [buscaEpisodios, paginaEpisodios])

  return (
    <main>
      <h1>Rick and Morty Dashboard</h1>

      <div className="navegacao">
        <button
          className={tela === 'personagens' ? 'ativo' : ''}
          onClick={() => setTela('personagens')}
        >
          Personagens
        </button>

        <button
          className={tela === 'episodios' ? 'ativo' : ''}
          onClick={() => setTela('episodios')}
        >
          Episódios
        </button>
      </div>

      {tela === 'personagens' && (
        <section>
          <h2>Personagens</h2>

          <input
            type="text"
            placeholder="Buscar personagem..."
            value={busca}
            onChange={(e) => {
              setBusca(e.target.value)
              setPagina(1)
            }}
          />

          {carregando && <p>Carregando personagens...</p>}

          {erro && <p className="mensagem-erro">{erro}</p>}

          {!carregando && !erro && personagens.length === 0 && (
            <p className="mensagem-vazia">
              Nenhum personagem encontrado.
            </p>
          )}

          {!carregando && !erro && personagens.length > 0 && (
            <div className="grade">
              {personagens.map((personagem) => (
                <div className="card" key={personagem.id}>
                  <img src={personagem.image} alt={personagem.name} />

                  <h3>{personagem.name}</h3>

                  <p>
                    Status: {
                      personagem.status === 'Alive'
                        ? 'Vivo'
                        : personagem.status === 'Dead'
                          ? 'Morto'
                          : 'Desconhecido'
                    }
                  </p>

                  <p>
                    Espécie: {
                      personagem.species === 'Human'
                        ? 'Humano'
                        : personagem.species === 'Alien'
                          ? 'Alienígena'
                          : personagem.species
                    }
                  </p>

                  <p>
                    Gênero: {
                      personagem.gender === 'Male'
                        ? 'Masculino'
                        : personagem.gender === 'Female'
                          ? 'Feminino'
                          : 'Desconhecido'
                    }
                  </p>

                  <p>
                    Origem: {
                      personagem.origin.name === 'unknown'
                        ? 'Desconhecida'
                        : personagem.origin.name === 'Earth (C-137)'
                          ? 'Terra (C-137)'
                          : personagem.origin.name
                    }
                  </p>

                  <p>
                    Localização: {
                      personagem.location.name === 'unknown'
                        ? 'Desconhecida'
                        : personagem.location.name === 'Earth (Replacement Dimension)'
                          ? 'Terra (Dimensão Substituta)'
                          : personagem.location.name
                    }
                  </p>
                </div>
              ))}
            </div>
          )}

          {!carregando && !erro && personagens.length > 0 && (
            <div className="paginacao">
              <button
                onClick={() => setPagina(pagina - 1)}
                disabled={pagina === 1}
              >
                Anterior
              </button>

              <span>
                Página {pagina} de {totalPaginas}
              </span>

              <button
                onClick={() => setPagina(pagina + 1)}
                disabled={pagina === totalPaginas}
              >
                Próxima
              </button>
            </div>
          )}
        </section>
      )}

      {tela === 'episodios' && (
        <section>
          <h2>Episódios</h2>

          <input
            type="text"
            placeholder="Buscar episódio..."
            value={buscaEpisodios}
            onChange={(e) => {
              setBuscaEpisodios(e.target.value)
              setPaginaEpisodios(1)
            }}
          />

          {carregandoEpisodios && <p>Carregando episódios...</p>}

          {erroEpisodios && (
            <p className="mensagem-erro">{erroEpisodios}</p>
          )}

          {!carregandoEpisodios && !erroEpisodios && episodios.length === 0 && (
            <p className="mensagem-vazia">
              Nenhum episódio encontrado.
            </p>
          )}

          {!carregandoEpisodios && !erroEpisodios && episodios.length > 0 && (
            <div className="grade">
              {episodios.map((episodio) => (
                <div className="card episodio-card" key={episodio.id}>
                  <h3>{episodio.name}</h3>

                  <p>Código: {episodio.episode}</p>

                  <p>
                    Temporada: {Number(episodio.episode.slice(1, 3))}
                  </p>

                  <p>Data de exibição: {episodio.air_date}</p>
                </div>
              ))}
            </div>
          )}

          {!carregandoEpisodios && !erroEpisodios && episodios.length > 0 && (
            <div className="paginacao">
              <button
                onClick={() => setPaginaEpisodios(paginaEpisodios - 1)}
                disabled={paginaEpisodios === 1}
              >
                Anterior
              </button>

              <span>
                Página {paginaEpisodios} de {totalPaginasEpisodios}
              </span>

              <button
                onClick={() => setPaginaEpisodios(paginaEpisodios + 1)}
                disabled={paginaEpisodios === totalPaginasEpisodios}
              >
                Próxima
              </button>
            </div>
          )}
        </section>
      )}
    </main>
  )
}

export default App